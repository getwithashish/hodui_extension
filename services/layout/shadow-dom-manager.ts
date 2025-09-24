import logger from "@/lib/loggers";
import { Theme } from "@/types/theme";

/**
 * Manages shadow DOM operations and theme application
 * Shadow DOM and styling management
 */
export class ShadowDomManager {
  /**
   * Applies theme to a shadow DOM container
   */
  applyThemeToShadowContainer(
    containerSelector: string,
    theme: Theme
  ): boolean {
    const container = document.querySelector(containerSelector);
    const customElement = container?.querySelector("[data-wxt-shadow-root]");
    const shadowBody = customElement?.shadowRoot?.querySelector("body");

    if (shadowBody) {
      this.applyThemeToElement(shadowBody as HTMLElement, theme);
      logger.debug(`Applied theme '${theme}' to shadow DOM container`);
      return true;
    } else {
      logger.debug("Shadow DOM container not found or not ready");
      return false;
    }
  }

  /**
   * Applies theme classes to an HTML element
   */
  applyThemeToElement(element: HTMLElement, theme: Theme): void {
    element.classList.remove("dark", "light");
    element.classList.add(theme);
  }

  /**
   * Creates a container element with proper styling
   */
  createLayoutContainer(layoutId: string): HTMLElement {
    const container = document.createElement("div");
    container.id = `hodui-layout-${layoutId}`;
    container.className = "hodui-layout-container";
    return container;
  }

  /**
   * Waits for shadow DOM to be ready and then executes callback
   */
  whenShadowDomReady(
    containerSelector: string,
    callback: (shadowBody: HTMLElement) => void,
    maxAttempts: number = 10
  ): void {
    let attempts = 0;

    const checkAndExecute = () => {
      const container = document.querySelector(containerSelector);
      const customElement = container?.querySelector("[data-wxt-shadow-root]");
      const shadowBody = customElement?.shadowRoot?.querySelector("body");

      if (shadowBody) {
        callback(shadowBody as HTMLElement);
      } else if (attempts < maxAttempts) {
        attempts++;
        setTimeout(checkAndExecute, 50);
      } else {
        logger.warn("Shadow DOM not ready after maximum attempts");
      }
    };

    checkAndExecute();
  }
}
