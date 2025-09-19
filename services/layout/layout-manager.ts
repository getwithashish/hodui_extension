import React from "react";
import ReactDOM from "react-dom/client";
import { ContentScriptContext } from "#imports";
import { LayoutConfig, LayoutManager } from "@/types/layout";
import { layoutRegistry } from "@/registries/layout-registry";
import logger from "@/lib/loggers";

/**
 *
 * A layout manager class responsible for mounting, unmounting, and managing
 * layouts within a content script environment. It ensures only one layout
 * is active at a time, handles domain restrictions, and interfaces with
 * React to render layout components inside isolated shadow DOM roots.
 *
 * Responsibilities:
 * - Mount and unmount layouts by ID
 * - Enforce domain-based layout restrictions
 * - Render React components within a shadow DOM container
 * - Manage layout lifecycle and state
 */
export class UniversalLayoutManager implements LayoutManager {
  private layoutInstances: Map<
    string,
    ShadowRootContentScriptUi<ReactDOM.Root>
  > = new Map();
  private currentLayoutId: string | null = null;
  private readonly ctx: ContentScriptContext;

  constructor(ctx: ContentScriptContext) {
    this.ctx = ctx;

    logger.debug("UniversalLayoutManager Initialized");
  }

  async mount(
    layoutId: string
  ): Promise<{ success: boolean; message: string | null }> {
    const config = layoutRegistry[layoutId];
    if (!config) {
      logger.warn(`Mount failed: Layout '${layoutId}' not found in registry.`);

      return { success: false, message: "Layout not found" };
    }

    // Check domain restrictions if specified
    if (config.allowedDomains && !this.isDomainAllowed(config.allowedDomains)) {
      logger.warn(
        `Mount aborted: Layout '${layoutId}' not allowed on domain '${window.location.hostname}'.`
      );

      return { success: false, message: "Layout not allowed on this domain" };
    }

    if (this.layoutInstances.has(layoutId)) {
      logger.warn(`Mount skipped: Layout '${layoutId}' is already mounted.`);

      return { success: false, message: "Layout already mounted" };
    }

    // Unmount current layout if needed
    if (this.currentLayoutId) {
      logger.info(
        `Unmounting previous layout '${this.currentLayoutId}' before mounting '${layoutId}'.`
      );

      this.unmount(this.currentLayoutId);
    }

    try {
      logger.info(`Attempting to mount layout '${layoutId}'.`);

      const layout = await createShadowRootUi(this.ctx, {
        name: `kokonut-${layoutId}-layout`,
        position: "overlay",
        anchor: "body",
        isolateEvents: ["keydown", "keyup", "keypress", "wheel"],
        onMount: (container) => this.handleMount(container, config),
        onRemove: (root) => this.handleRemove(root, layoutId),
      });

      layout.mount();
      this.layoutInstances.set(layoutId, layout);
      this.currentLayoutId = layoutId;

      logger.success(`Successfully mounted layout '${layoutId}'.`);

      return { success: true, message: "Successfully mounted" };
    } catch (error) {
      logger.error(`Error mounting layout '${layoutId}':`, error);

      return {
        success: false,
        message: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  unmount(layoutId: string): { success: boolean; message: string | null } {
    const layout = this.layoutInstances.get(layoutId);
    if (!layout) {
      logger.warn(
        `Unmount failed: Layout '${layoutId}' is not currently mounted.`
      );

      return { success: false, message: "Layout not mounted" };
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

  private isDomainAllowed(allowedDomains: string[]): boolean {
    const currentDomain = window.location.hostname;
    const allowed = allowedDomains.some(
      (domain) =>
        domain === "*" ||
        currentDomain === domain ||
        (domain.startsWith("*") && currentDomain.endsWith(domain.substring(1)))
    );

    logger.debug(
      `Domain '${currentDomain}' allowed check against [${allowedDomains.join(
        ", "
      )}]: ${allowed}`
    );

    return allowed;
  }

  private handleMount = (container: HTMLElement, config: LayoutConfig) => {
    logger.info(`Starting to mount layout.`);

    const app = document.createElement("div");
    app.id = config.mountPoint;

    // Apply positioning and sizing
    const { position, size } = config;
    app.style.cssText = `
      position: fixed;
      ${position.top !== undefined ? `top: ${position.top}px;` : ""}
      ${position.right !== undefined ? `right: ${position.right}px;` : ""}
      ${position.bottom !== undefined ? `bottom: ${position.bottom}px;` : ""}
      ${position.left !== undefined ? `left: ${position.left}px;` : ""}
      z-index: 999999;
      ${size?.width ? `width: ${size.width}px;` : ""}
      ${size?.height ? `height: ${size.height}px;` : ""}
    `;

    container.appendChild(app);
    const root = ReactDOM.createRoot(app);
    // root.render(<config.component />);

    logger.debug(`Starting to render layout inside react DOM root: ${config}`);

    root.render(React.createElement(config.component));

    logger.info("Layout rendered inside react DOM root");

    return root;
  };

  private handleRemove = (
    root: ReactDOM.Root | undefined,
    layoutId: string
  ) => {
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
}
