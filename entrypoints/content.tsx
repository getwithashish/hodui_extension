import "@/assets/tailwind.css";
import { contentAnimator } from "@/lib/animator";
import logger from "@/lib/loggers";
import { ExtractorFactory } from "@/services/extractors/extractor-factory";
import { LayoutManager } from "@/services/layout/layout-manager";
import { LayoutMessageHandler } from "@/services/layout/layout-message-handler";
import { themeManager } from "@/services/layout/layout-theme-manager";
import { ShadowRootAIManager } from "@/services/layout/shadow-root-ai-manager";
import { AnimationMessageType } from "@/types/animation";
import { ContentScriptMessage } from "@/types/common";
import { LayoutMessageType } from "@/types/layout";
import TurndownService from "turndown";

export default defineContentScript({
  matches: ["<all_urls>"],
  runAt: "document_end",
  cssInjectionMode: "ui",

  async main(ctx) {
    logger.debug("Content script initialized");

    // Create shadow root with AI infrastructure immediately
    const shadowRootAIManager = new ShadowRootAIManager(ctx);
    await shadowRootAIManager.initialize();

    // Initialize layout manager with reference to shadow root AI
    const layoutManager = new LayoutManager(
      ctx,
      themeManager,
      undefined,
      shadowRootAIManager
    );
    const layoutMessageHandler = new LayoutMessageHandler(layoutManager);

    // Set up message listener
    browser.runtime.onMessage.addListener(
      async (request: ContentScriptMessage, sender, sendResponse) => {
        try {
          switch (request?.type) {
            case LayoutMessageType.LAYOUT: {
              const htmlExtractor = ExtractorFactory.getExtractor("html");
              const miniaturizedHtmlPageContent = htmlExtractor.extract();

              const turndownService = new TurndownService();
              const markdownPageContent = turndownService.turndown(miniaturizedHtmlPageContent);

              // Start AI generation immediately in shadow root
              shadowRootAIManager.startLayoutComponentAIGeneration(
                request.layoutId,
                markdownPageContent
              );

              layoutMessageHandler.handle(request, sender, sendResponse);
              return true;
            }

            case AnimationMessageType.ANIMATE_ELEMENTS: {
              await contentAnimator.animateElementsOut("scale");
              sendResponse({ success: true });
              return true;
            }

            case AnimationMessageType.ANIMATE_ELEMENTS_BACK: {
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
