import "@/assets/tailwind.css";
import logger from "@/lib/loggers";
import { ExtractorFactory } from "@/services/extractors/extractor-factory";
import { UniversalLayoutManager } from "@/services/layout/layout-manager";
import { LayoutMessageHandler } from "@/services/layout/layout-message-handler";
import { themeManager } from "@/services/layout/theme-manager";
import { AnimationMessageType } from "@/types/animation";
import { ContentScriptMessage } from "@/types/common";
import { LayoutMessageType } from "@/types/layout";
import { contentAnimator } from "@/utils/animator";

export default defineContentScript({
  matches: ["<all_urls>"],
  runAt: "document_end",
  cssInjectionMode: "ui",

  async main(ctx) {
    logger.debug("Content script initialized");

    // Initialize services
    const layoutManager = new UniversalLayoutManager(ctx, themeManager);
    const layoutMessageHandler = new LayoutMessageHandler(layoutManager);

    // Set up message listener
    browser.runtime.onMessage.addListener(
      async (request: ContentScriptMessage, sender, sendResponse) => {
        try {
          switch (request?.type) {
            case LayoutMessageType.LAYOUT: {
              await contentAnimator.animateElementsOut("scale");
              layoutMessageHandler.handle(request, sender, sendResponse);
              return true; // Required for async response
            }

            case LayoutMessageType.GEN_LAYOUT: {
              const bodyText = document.body.innerText;
              const html = document.documentElement.outerHTML;

              // const orderedContent = extractContentWithHTMLTags();
              const htmlExtractor = ExtractorFactory.getExtractor("html");
              const orderedContent = htmlExtractor.extract();
              logger.debug("Extracted Data: ", orderedContent);

              logger.warn("Body Text", bodyText);
              logger.warn("HTML", html);

              return true;
            }

            case AnimationMessageType.ANIMATE_ELEMENTS: {
              // await elementAnimator.animateElementsOut("scale");
              await contentAnimator.animateElementsOut("scale");
              sendResponse({ success: true });
              return true;
            }

            case AnimationMessageType.ANIMATE_ELEMENTS_BACK: {
              // await elementAnimator.animateElementsOut("scale");
              await contentAnimator.resetAnimations();
              sendResponse({ success: true });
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
