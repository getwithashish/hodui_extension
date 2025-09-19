import logger from "@/lib/loggers";
import { TextExtractor } from "@/services/extractors/html/text-extractor";
import { ElementExtractor, VisibilityChecker } from "@/types/extractor";

class HTMLUtils {
  /**
   * Escapes HTML special characters in a string.
   *
   * This method converts characters like `<`, `>`, `&`, `"` and `'` into their
   * corresponding HTML entities to prevent them from being interpreted as HTML
   * tags or entities.
   *
   * @param text - The string to escape.
   * @returns The escaped string.
   */
  static escapeHtml(text: string): string {
    const div = document.createElement("div");
    div.textContent = text;

    return div.innerHTML;
  }
}

const SELF_CLOSING_TAGS = ["img", "input"];
const WRAPPER_TAGS = [
  "div",
  "span",
  "p",
  "section",
  "article",
  "main",
  "nav",
  "aside",
];

/**
 * The `ElementProcessor` class is responsible for traversing an HTML document,
 * extracting relevant information from each element, and constructing a simplified
 * HTML representation based on a set of predefined extraction rules and visibility checks.
 *
 * It distinguishes between "meaningful" elements (those with dedicated extractors)
 * and "non-meaningful" elements (those that serve primarily as structural wrappers).
 * For meaningful elements, it utilizes `ElementExtractor` instances to extract specific
 * attributes and content. For non-meaningful elements, it recursively processes their
 * children and wraps the results in a tag if necessary.
 *
 * The class uses a `VisibilityChecker` to determine if an element should be included
 * in the output, and a `TextExtractor` to extract visible text content from elements.
 */
export class ElementProcessor {
  private elementExtractors: ElementExtractor[];
  private visibilityChecker: VisibilityChecker;
  private textExtractor: TextExtractor;

  constructor(
    elementExtractors: ElementExtractor[],
    visibilityChecker: VisibilityChecker,
    textExtractor: TextExtractor
  ) {
    logger.debug("Initializing Element Processor");

    this.elementExtractors = elementExtractors;
    this.visibilityChecker = visibilityChecker;
    this.textExtractor = textExtractor;

    logger.debug("Initialized Element Processor");
  }

  processNode = (node: Node): string => {
    logger.debug("Starting to process element: ", node);

    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent?.trim() || "";
      return text.length > 0 ? text : "";
    }

    if (node.nodeType === Node.ELEMENT_NODE) {
      const element = node as HTMLElement;
      const tag = element.tagName.toLowerCase();

      if (!this.visibilityChecker.isVisible(element)) {
        return "";
      }

      const extractor = this.elementExtractors.find((e) => e.canExtract(tag));
      if (extractor) {
        return this.processMeaningfulElement(element, tag, extractor);
      }

      return this.processNonMeaningfulElement(element);
    }

    return "";
  };

  private processMeaningfulElement = (
    element: HTMLElement,
    tag: string,
    extractor: ElementExtractor
  ): string => {
    logger.debug("Processing tag:", tag);

    const extractedData = extractor.extract(element);
    const cleanedData = Object.fromEntries(
      Object.entries(extractedData).filter(([, value]) => value !== undefined)
    );

    const attributes = Object.entries(cleanedData)
      .map(([key, value]) => `${key}="${HTMLUtils.escapeHtml(String(value))}"`)
      .join(" ");

    const textContent = this.textExtractor.getVisibleText(element);

    if (SELF_CLOSING_TAGS.includes(tag)) {
      const result = `<${tag}${attributes ? " " + attributes : ""}>`;

      logger.debug("Generated self-closing tag:", result);

      return result;
    } else {
      const result = textContent
        ? `<${tag}${attributes ? " " + attributes : ""}>${textContent}</${tag}>`
        : `<${tag}${attributes ? " " + attributes : ""}></${tag}>`;

      logger.debug("Generated tag with content:", result);

      return result;
    }
  };

  private processNonMeaningfulElement(element: HTMLElement): string {
    const tag = element.tagName.toLowerCase();
    const childResults: string[] = [];

    for (const child of element.childNodes) {
      const childResult = this.processNode(child);
      if (childResult) {
        childResults.push(childResult);
      }
    }

    if (childResults.length > 0) {
      const childContent = childResults.join("");
      let result = ``;

      if (WRAPPER_TAGS.includes(tag)) {
        result = `<${tag}>${childContent}</${tag}>`;
      } else {
        result = childContent;
      }

      logger.debug(
        "Generated wrapper tag:",
        tag,
        "with",
        childResults.length,
        "children"
      );

      return result;
    }

    logger.debug("Skipping empty tag:", tag);

    return "";
  }
}
