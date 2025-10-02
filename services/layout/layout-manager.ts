import { ContentScriptContext } from "#imports";
import { LayoutComponentWrapper } from "@/components/layout-component-wrapper";
import logger from "@/lib/loggers";
import { layoutRegistry } from "@/registries/layout-registry";
import { LayoutConfig, LayoutManagerInterface } from "@/types/layout";
import { Theme } from "@/types/theme";
import React from "react";
import ReactDOM from "react-dom/client";
import { LayoutThemeManager } from "@/services/layout/layout-theme-manager";
import { ShadowDomManager } from "@/services/layout/shadow-dom-manager";
import { ShadowRootAIManager } from "@/services/layout/shadow-root-ai-manager";
import { BackgroundAIProvider } from "@/services/layout/background-ai-provider";

export class LayoutManager implements LayoutManagerInterface {
  private layoutInstances: Map<
    string,
    ShadowRootContentScriptUi<ReactDOM.Root>
  > = new Map();
  private currentLayoutId: string | null = null;
  private readonly ctx: ContentScriptContext;

  // Dependency injection
  private readonly themeManager: LayoutThemeManager;
  private readonly shadowDomManager: ShadowDomManager;

  private readonly shadowRootAIManager: ShadowRootAIManager;

  constructor(
    ctx: ContentScriptContext,
    themeManager?: LayoutThemeManager,
    shadowDomManager?: ShadowDomManager,
    shadowRootAIManager?: ShadowRootAIManager
  ) {
    this.ctx = ctx;
    this.themeManager = themeManager ?? new LayoutThemeManager();
    this.shadowDomManager = shadowDomManager ?? new ShadowDomManager();
    this.shadowRootAIManager = shadowRootAIManager!;

    // Register for theme changes
    this.themeManager.onThemeChange((theme) => {
      this.handleThemeChange(theme);
    });

    logger.debug("UniversalLayoutManager Initialized");
  }

  /**
   * Handle theme changes
   */
  private handleThemeChange(theme: Theme): void {
    if (this.currentLayoutId) {
      this.shadowDomManager.applyThemeToShadowContainer(
        ".hodui-layout-container",
        theme
      );
      logger.debug(`Updated current layout theme to: ${theme}`);
    }
  }

  /**
   * Public method to handle theme changes from external sources
   */
  public setTheme(theme: Theme): void {
    this.themeManager.setTheme(theme);
  }

  async mount(
    layoutId: string
  ): Promise<{ success: boolean; message: string | null }> {
    try {
      const config = layoutRegistry[layoutId];
      if (!config) {
        const message = `Layout '${layoutId}' not found in registry.`;
        logger.warn(`Mount failed: ${message}`);
        return { success: false, message };
      }

      if (this.isLayoutAlreadyMounted(layoutId)) {
        const message = `Layout '${layoutId}' is already mounted.`;
        logger.warn(`Mount skipped: ${message}`);
        return { success: false, message };
      }

      await this.unmountCurrentLayoutIfExists(layoutId);
      await this.createAndMountLayout(layoutId, config);

      logger.success(`Successfully mounted layout '${layoutId}'.`);
      return { success: true, message: "Successfully mounted" };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      logger.error(`Error mounting layout '${layoutId}':`, error);
      return { success: false, message };
    }
  }

  unmount(layoutId: string): { success: boolean; message: string | null } {
    const layout = this.layoutInstances.get(layoutId);
    if (!layout) {
      const message = `Layout '${layoutId}' is not currently mounted.`;
      logger.warn(`Unmount failed: ${message}`);
      return { success: false, message };
    }

    layout.remove();
    this.layoutInstances.delete(layoutId);

    if (this.currentLayoutId === layoutId) {
      this.currentLayoutId = null;
    }

    logger.success(`Successfully unmounted layout '${layoutId}'.`);
    return { success: true, message: "Successfully unmounted" };
  }

  isMounted(layoutId: string): boolean {
    const mounted = this.layoutInstances.has(layoutId);
    logger.debug(`Layout '${layoutId}' isMounted: ${mounted}`);
    return mounted;
  }

  getCurrentLayout(): string | null {
    logger.debug(`Current layout ID requested: ${this.currentLayoutId}`);
    return this.currentLayoutId;
  }

  // Private helper methods

  private isLayoutAlreadyMounted(layoutId: string): boolean {
    return this.layoutInstances.has(layoutId);
  }

  private async unmountCurrentLayoutIfExists(
    newLayoutId: string
  ): Promise<void> {
    if (this.currentLayoutId) {
      logger.info(
        `Unmounting previous layout '${this.currentLayoutId}' before mounting '${newLayoutId}'.`
      );
      this.unmount(this.currentLayoutId);
    }
  }

  private async createAndMountLayout(
    layoutId: string,
    config: LayoutConfig
  ): Promise<void> {
    logger.debug(
      `Attempting to mount layout container: hodui-layout-${layoutId}`
    );

    const container = this.getOrCreateLayoutContainer(layoutId);
    const layout = await this.createShadowRootLayout(
      layoutId,
      config,
      container
    );

    layout.mount();
    this.layoutInstances.set(layoutId, layout);
    this.currentLayoutId = layoutId;
  }

  private getOrCreateLayoutContainer(layoutId: string): HTMLElement {
    let container = document.getElementById(`hodui-layout-${layoutId}`);
    if (!container) {
      container = this.shadowDomManager.createLayoutContainer(layoutId);
      document.body.appendChild(container);
    }
    return container;
  }

  private async createShadowRootLayout(
    layoutId: string,
    config: LayoutConfig,
    container: HTMLElement
  ) {
    logger.info(`Attempting to mount layout '${layoutId}'.`);

    return await createShadowRootUi(this.ctx, {
      name: `kokonut-${layoutId}-layout`,
      position: "overlay",
      anchor: container,
      isolateEvents: ["keydown", "keyup", "keypress", "wheel"],
      onMount: (container, shadowRoot) => {
        this.configureShadowRoot(shadowRoot);
        return this.handleMount(container, config, layoutId);
      },
      onRemove: (root) => this.handleRemove(root, layoutId),
    });
  }

  private configureShadowRoot(shadowRoot: ShadowRoot | undefined): void {
    const htmlElement = shadowRoot?.querySelector("html");
    if (htmlElement) {
      htmlElement.style.right = "0px";
      htmlElement.style.bottom = "0px";
    }
  }

  private handleMount = (
    container: HTMLElement,
    config: LayoutConfig,
    layoutId: string
  ): ReactDOM.Root => {
    logger.info(`Starting to mount layout.`);

    const app = this.createAppElement(config);
    container.appendChild(app);

    // Apply theme once shadow DOM is ready
    this.applyInitialTheme(layoutId);

    const root = ReactDOM.createRoot(app);

    // Create component with layout data
    // const component = this.createLayoutComponent(config, layoutId);

    const component = React.createElement(
      BackgroundAIProvider,
      null,
      this.createLayoutComponent(config, layoutId)
    );
    root.render(component);

    logger.info("Layout rendered inside react DOM root");
    return root;
  };

  private createAppElement(config: LayoutConfig): HTMLElement {
    const app = document.createElement("div");
    app.id = config.mountPoint;
    app.className = "w-full min-h-screen p-5 box-border";

    if (config.size?.width || config.size?.height) {
      this.applySizeConfiguration(app, config.size);
    }

    return app;
  }

  private applySizeConfiguration(
    app: HTMLElement,
    size: { width?: number; height?: number }
  ): void {
    const styles: string[] = [];

    if (size.width) {
      styles.push(`max-width: ${size.width}px`);
      app.className += " mx-auto";
    }

    if (size.height) {
      styles.push(`min-height: ${size.height}px`);
    }

    if (styles.length > 0) {
      app.style.cssText = styles.join("; ");
    }
  }

  private createLayoutComponent(config: LayoutConfig, layoutId: string) {
    return React.createElement(LayoutComponentWrapper, {
      layoutId: layoutId,
      layoutComponent: config.component,
      layoutSchema: config.layoutSchema,
      shadowRootAIManager: this.shadowRootAIManager,
    });
  }

  private applyInitialTheme(layoutId: string): void {
    const currentTheme = this.themeManager.getCurrentTheme();

    this.shadowDomManager.whenShadowDomReady(
      `#hodui-layout-${layoutId}`,
      (shadowBody) => {
        this.shadowDomManager.applyThemeToElement(shadowBody, currentTheme);
        logger.debug(
          `Applied initial theme '${currentTheme}' to layout '${layoutId}'`
        );
      }
    );
  }

  private handleRemove = (
    root: ReactDOM.Root | undefined,
    layoutId: string
  ): void => {
    if (root) {
      root.unmount();
      logger.info(`React root unmounted for layout '${layoutId}'.`);
    } else {
      logger.warn(
        `Could not unmount. Root was undefined for layout '${layoutId}'.`
      );
    }

    this.layoutInstances.delete(layoutId);
    logger.debug(`Layout '${layoutId}' removed from instances map.`);
  };

  /**
   * Cleanup method
   */
  dispose(): void {
    this.themeManager.offThemeChange();
    this.layoutInstances.forEach((_, layoutId) => {
      this.unmount(layoutId);
    });
  }
}
