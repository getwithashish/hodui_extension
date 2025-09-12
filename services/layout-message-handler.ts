import { LayoutContentScriptMessage, LayoutMountResult } from "@/types/layouts";
import { UniversalLayoutManager } from "./layout-manager";

export class LayoutMessageHandler {
  private readonly layoutManager: UniversalLayoutManager;

  constructor(layoutManager: UniversalLayoutManager) {
    this.layoutManager = layoutManager;
  }

  async handle(
    request: LayoutContentScriptMessage,
    sender: Browser.runtime.MessageSender,
    sendResponse: (response: LayoutMountResult) => void
  ): Promise<boolean> {
    try {
      switch (request.action) {
        case "mountLayout": {
          if (!request.layoutId) {
            sendResponse({ success: false, message: "layoutId is required" });
            return true;
          }

          const mountResult = await this.layoutManager.mount(request.layoutId);
          sendResponse(mountResult);
          return true;
        }

        case "unmountLayout": {
          if (!request.layoutId) {
            sendResponse({ success: false, message: "layoutId is required" });
            return true;
          }

          const unmountResult = this.layoutManager.unmount(request.layoutId);
          sendResponse(unmountResult);
          return true;
        }

        case "toggleLayout": {
          if (!request.layoutId) {
            sendResponse({ success: false, message: "layoutId is required" });
            return true;
          }

          if (this.layoutManager.isMounted(request.layoutId)) {
            const result = this.layoutManager.unmount(request.layoutId);
            sendResponse({ ...result });
          } else {
            const result = await this.layoutManager.mount(request.layoutId);
            sendResponse({ ...result });
          }
          return true;
        }

        case "switchLayout": {
          if (!request.layoutId) {
            sendResponse({ success: false, message: "layoutId is required" });
            return true;
          }

          // Unmount current layout
          const currentLayout = this.layoutManager.getCurrentLayout();
          if (currentLayout) {
            this.layoutManager.unmount(currentLayout);
          }

          // Mount new layout
          const switchResult = await this.layoutManager.mount(request.layoutId);
          sendResponse({ ...switchResult });
          return true;
        }

        case "getCurrentLayout": {
          sendResponse({
            success: true,
            message: this.layoutManager.getCurrentLayout(),
          });
          return true;
        }

        default: {
          sendResponse({ success: false, message: "Unknown action" });
          return false;
        }
      }
    } catch (error) {
      console.error("Error handling message:", error);
      sendResponse({
        success: false,
        message: error instanceof Error ? error.message : "Unknown error",
      });
      return false;
    }
  }
}
