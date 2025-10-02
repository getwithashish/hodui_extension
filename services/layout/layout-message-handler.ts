import logger from "@/lib/loggers";
import {
  LayoutAction,
  LayoutContentScriptMessage,
  LayoutMountResult,
} from "@/types/layout";
import { LayoutManager } from "@/services/layout/layout-manager";
import { contentAnimator } from "@/lib/animator";

/**
 * Handles incoming messages related to layout management from content scripts.
 *
 * This class acts as a bridge between the content script and the layout manager,
 * processing messages to mount, unmount, toggle, switch, or retrieve the current layout.
 *
 * @class LayoutMessageHandler
 * @memberof module:services/layout
 */
export class LayoutMessageHandler {
  private readonly layoutManager: LayoutManager;

  constructor(layoutManager: LayoutManager) {
    this.layoutManager = layoutManager;

    logger.debug("LayoutMessageHandler initialized");
  }

  /**
   * Handles incoming layout messages from content scripts and processes them based on the action.
   *
   * @param request - The incoming message containing the layout action and related data
   * @param sender - The sender of the message (browser runtime message sender)
   * @param sendResponse - Callback function to send the response back to the content script
   * @returns Promise that resolves to true when the response is sent synchronously, false otherwise
   *
   * @throws Will send an error response if any unhandled exception occurs during processing
   */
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
            logger.warn(`Cannot mount layout without layoutId: `, request);

            sendResponse({ success: false, message: "layoutId is required" });
            return true;
          }

          logger.info(`Mounting layout: `, request.layoutId);

          // const mountResult = await this.layoutManager.mount(request.layoutId);

          // const layoutManager = (window as any).layoutManager;

          // const htmlExtractor = ExtractorFactory.getExtractor("html");
          // const orderedContent = htmlExtractor.extract();

          // layoutManager.prepareAIData(request.layoutId, orderedContent);
          
          await contentAnimator.animateElementsOut("scale");
          
          const mountResult = await this.layoutManager.mount(request.layoutId);

          logger.success(`Mount result for: `, request.layoutId, mountResult);

          sendResponse(mountResult);
          return true;
        }

        case LayoutAction.UNMOUNT: {
          if (!request.layoutId) {
            logger.warn(`Cannot unmount layout without layoutId: `, request);

            sendResponse({ success: false, message: "layoutId is required" });
            return true;
          }

          logger.info(`Unmounting layout: `, request.layoutId);

          const unmountResult = this.layoutManager.unmount(request.layoutId);

          logger.success(
            `Unmount result for: `,
            request.layoutId,
            unmountResult
          );

          sendResponse(unmountResult);
          return true;
        }

        case LayoutAction.TOGGLE: {
          if (!request.layoutId) {
            logger.warn(`Cannot toggle layout without layoutId: `, request);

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
            logger.warn(`Cannot switch layout without layoutId: `, request);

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
            logger.debug(`Unmounting current layout: `, currentLayout);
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
