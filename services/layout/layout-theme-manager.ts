import { ExtensionStorage } from "@/lib/extension-storage";
import logger from "@/lib/loggers";
import { StorageKey } from "@/types/common";
import { Theme, ThemeChangeCallback } from "@/types/theme";

/**
 * Manages theme detection, storage, and change notifications
 */
export class LayoutThemeManager {
  private currentTheme: Theme = "dark";
  private callback: ThemeChangeCallback | null = null;
  private isListening = false;
  private storageCleanup: (() => void) | null = null;

  constructor() {
    this.initializeTheme();
  }

  private async initializeTheme(): Promise<void> {
    logger.debug("Inside initializeTheme()");
    // Try to get from extension storage first
    const storedTheme = await ExtensionStorage.get<Theme>(StorageKey.THEME);

    if (storedTheme) {
      this.currentTheme = storedTheme;
    } else {
      // Fallback to detection
      this.currentTheme = this.detectCurrentTheme();
      // Save the detected theme
      await ExtensionStorage.set(StorageKey.THEME, this.currentTheme);
    }

    // Listen for extension storage changes
    this.storageCleanup = ExtensionStorage.onChange<Theme>(
      StorageKey.THEME,
      (changes) => {
        if (changes[StorageKey.THEME]?.newValue) {
          const newTheme = changes[StorageKey.THEME].newValue;
          if (newTheme !== this.currentTheme) {
            logger.debug(
              `Theme change from storage: ${this.currentTheme} -> ${newTheme}`
            );
            if ("startViewTransition" in document) {
              // Inject polygon animation styles
              const styleId = `theme-transition-${Date.now()}`;
              const style = document.createElement("style");
              style.id = styleId;

              const isLightToDark =
                this.currentTheme === "light" && newTheme === "dark";

              const css = `
          @supports (view-transition-name: root) {
            ::view-transition-old(root) {
              animation: none;
            }
            ::view-transition-new(root) {
              animation: ${
                isLightToDark ? "wipe-in-dark" : "wipe-in-light"
              } 0.4s ease-out;
            }
            @keyframes wipe-in-dark {
              from {
                clip-path: polygon(0 0, 0 0, 0 100%, 0 100%);
              }
              to {
                clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%);
              }
            }
            @keyframes wipe-in-light {
              from {
                clip-path: polygon(100% 0, 100% 0, 100% 100%, 100% 100%);
              }
              to {
                clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%);
              }
            }
          }
        `;

              style.textContent = css;
              document.head.appendChild(style);
              document.startViewTransition(async () => {
                this.currentTheme = newTheme;
                await ExtensionStorage.set(StorageKey.THEME, newTheme);
                if (this.callback) {
                  this.callback(newTheme);
                }
              });
            } else {
              this.currentTheme = newTheme;
              (async () => {
                await ExtensionStorage.set(StorageKey.THEME, newTheme);
              })();

              if (this.callback) {
                this.callback(newTheme);
              }
            }
          }
        }
      }
    );
  }

  /**
   * Detects the current theme from multiple sources
   */
  detectCurrentTheme(): Theme {
    const htmlElement = document.documentElement;

    // 1. Check document classes (highest priority)
    if (htmlElement.classList.contains("dark")) {
      return "dark";
    } else if (htmlElement.classList.contains("light")) {
      return "light";
    }

    // 2. Fallback to system preference
    if (
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
    ) {
      return "dark";
    }

    return "light";
  }

  getCurrentTheme(): Theme {
    return this.currentTheme;
  }

  /**
   * Set a single callback for theme changes
   */
  onThemeChange(callback: ThemeChangeCallback): void {
    this.callback = callback;
    this.setupGlobalListeners();
  }

  /**
   * Remove the theme change callback
   */
  offThemeChange(): void {
    this.callback = null;
    if (this.storageCleanup) {
      this.storageCleanup();
      this.storageCleanup = null;
    }
  }

  private setupGlobalListeners(): void {
    if (this.isListening) return;
    this.isListening = true;

    // Listen for DOM class changes
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (
          mutation.type === "attributes" &&
          mutation.attributeName === "class"
        ) {
          this.checkAndNotifyThemeChange();
        }
      });
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
  }

  private checkAndNotifyThemeChange(): void {
    const newTheme = this.detectCurrentTheme();

    if (newTheme !== this.currentTheme) {
      logger.debug(
        `Theme change detected: ${this.currentTheme} -> ${newTheme}`
      );

      this.currentTheme = newTheme;

      // Update extension storage
      ExtensionStorage.set(StorageKey.THEME, newTheme);

      if (this.callback) {
        try {
          this.callback(newTheme);
        } catch (error) {
          logger.error("Error in theme change callback:", error);
        }
      }
    }
  }

  /**
   * Manual theme change method
   */
  async setTheme(theme: Theme): Promise<void> {
    if (theme !== this.currentTheme) {
      this.currentTheme = theme;
      await ExtensionStorage.set(StorageKey.THEME, theme);
      if (this.callback) {
        this.callback(theme);
      }
    }
  }

  /**
   * Cleanup method
   */
  destroy(): void {
    this.offThemeChange();
  }
}

export const themeManager = new LayoutThemeManager();
