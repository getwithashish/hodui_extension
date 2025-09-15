import { VisibilityChecker } from "@/types/extractor";

const IGNORED_TAGS = ["script", "style", "noscript", "meta", "link"];

/**
 * Extracts visible text content from HTML elements while filtering out
 * invisible or ignored elements based on tag type and visibility checks.
 */
export class TextExtractor {
  private visibilityChecker: VisibilityChecker;

  constructor(visibilityChecker: VisibilityChecker) {
    this.visibilityChecker = visibilityChecker;
  }

  getVisibleText = (element: HTMLElement): string => {
    let text = "";

    for (const node of element.childNodes) {
      if (node.nodeType === Node.TEXT_NODE) {
        const textContent = node.textContent?.trim() || "";
        if (textContent) {
          text += textContent + " ";
        }
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        const childElement = node as HTMLElement;
        const tagName = childElement.tagName.toLowerCase();

        if (!IGNORED_TAGS.includes(tagName)) {
          if (this.visibilityChecker.isVisible(childElement)) {
            text += this.getVisibleText(childElement);
          }
        }
      }
    }

    return text.trim();
  };
}
