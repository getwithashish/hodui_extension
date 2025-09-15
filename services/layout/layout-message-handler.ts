import {
  LayoutAction,
  LayoutContentScriptMessage,
  LayoutMountResult,
} from "@/types/layout";
import { UniversalLayoutManager } from "./layout-manager";
import logger from "@/loggers";

export class LayoutMessageHandler {
  private readonly layoutManager: UniversalLayoutManager;

  constructor(layoutManager: UniversalLayoutManager) {
    this.layoutManager = layoutManager;

    logger.debug("LayoutMessageHandler initialized");
  }

  async handle(
    request: LayoutContentScriptMessage,
    sender: Browser.runtime.MessageSender,
    sendResponse: (response: LayoutMountResult) => void
  ): Promise<boolean> {
    logger.debug("Handling layout message:", { request: request, sender });

    try {
      switch (request.action) {
        case LayoutAction.MOUNT: {
          if (!request.layoutId) {
            logger.warn(`Cannot mount layout without layoutId: ${request}`);

            sendResponse({ success: false, message: "layoutId is required" });
            return true;
          }

          logger.info(`Mounting layout: ${request.layoutId}`);

          const mountResult = await this.layoutManager.mount(request.layoutId);

          logger.success(`Mount result for ${request.layoutId}:`, mountResult);

          sendResponse(mountResult);
          return true;
        }

        case LayoutAction.UNMOUNT: {
          if (!request.layoutId) {
            logger.warn(`Cannot unmount layout without layoutId: ${request}`);

            sendResponse({ success: false, message: "layoutId is required" });
            return true;
          }

          logger.info(`Unmounting layout: ${request.layoutId}`);

          const unmountResult = this.layoutManager.unmount(request.layoutId);

          logger.success(
            `Unmount result for ${request.layoutId}:`,
            unmountResult
          );

          sendResponse(unmountResult);
          return true;
        }

        case LayoutAction.TOGGLE: {
          if (!request.layoutId) {
            logger.warn(`Cannot toggle layout without layoutId: ${request}`);

            sendResponse({ success: false, message: "layoutId is required" });
            return true;
          }

          const isCurrentlyMounted = this.layoutManager.isMounted(
            request.layoutId
          );

          logger.info(
            `Toggling layout ${request.layoutId} (currently mounted: ${isCurrentlyMounted})`
          );

          if (isCurrentlyMounted) {
            const result = this.layoutManager.unmount(request.layoutId);

            logger.debug(`Layout ${request.layoutId} unmounted:`, result);

            sendResponse({ ...result });
          } else {
            const result = await this.layoutManager.mount(request.layoutId);

            logger.success(`Layout ${request.layoutId} mounted:`, result);

            sendResponse({ ...result });
          }

          return true;
        }

        case LayoutAction.SWITCH: {
          if (!request.layoutId) {
            logger.warn(`Cannot switch layout without layoutId: ${request}`);

            sendResponse({ success: false, message: "layoutId is required" });
            return true;
          }

          // Unmount current layout
          const currentLayout = this.layoutManager.getCurrentLayout();

          logger.info(
            `Switching layout from ${currentLayout || "none"} to ${
              request.layoutId
            }`
          );

          if (currentLayout) {
            logger.debug(`Unmounting current layout: ${currentLayout}`);
            this.layoutManager.unmount(currentLayout);
          }

          // Mount new layout
          logger.debug(`Mounting new layout: ${request.layoutId}`);

          const switchResult = await this.layoutManager.mount(request.layoutId);

          logger.success(`Successfully switched layout:`, switchResult);

          sendResponse({ ...switchResult });
          return true;
        }

        case LayoutAction.GET_CURRENT: {
          const currentLayout = this.layoutManager.getCurrentLayout();

          logger.debug("Getting current layout:", currentLayout);

          sendResponse({
            success: true,
            message: currentLayout,
          });

          return true;
        }

        default: {
          logger.warn("Unknown action received:", request);

          sendResponse({ success: false, message: "Unknown action" });

          return false;
        }
      }
    } catch (error) {
      logger.error("Error occurred while handling layout message:", error);

      sendResponse({
        success: false,
        message: error instanceof Error ? error.message : "Unknown error",
      });

      return false;
    }
  }
}
