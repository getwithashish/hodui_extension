import { UniversalLayoutManager } from "@/services/layout/layout-manager";
import { LayoutMessageHandler } from "@/services/layout/layout-message-handler";
import "@/assets/tailwind.css";
import logger from "@/loggers";
import { ContentScriptMessage, MessageType } from "@/types/common";
import extractContentWithHTMLTags from "@/services/extractors/html-extractor";

export default defineContentScript({
  matches: ["<all_urls>"],
  runAt: "document_end",
  cssInjectionMode: "ui",

  async main(ctx) {
    logger.log("Content script initialized");

    // Initialize services
    const layoutManager = new UniversalLayoutManager(ctx);
    const layoutMessageHandler = new LayoutMessageHandler(layoutManager);

    // Set up message listener
    browser.runtime.onMessage.addListener(
      (request: ContentScriptMessage, sender, sendResponse) => {
        try {
          switch (request?.type) {
            case MessageType.LAYOUT: {
              layoutMessageHandler.handle(request, sender, sendResponse);
              return true; // Required for async response
            }

            case MessageType.GEN_LAYOUT: {
              const bodyText = document.body.innerText;
              const html = document.documentElement.outerHTML;

              const orderedContent = extractContentWithHTMLTags();
              logger.debug("Extracted Data: ", orderedContent);

              logger.warn("Body Text", bodyText);
              logger.warn("HTML", html);
              return true;
            }

            default: {
              logger.warn("Unknown message type received:", request);

              return false;
            }
          }
        } catch (error) {
          logger.error(
            "Error occurred while listening for message type:",
            error
          );
        }
      }
    );
  },
});
