import { ElementDepthCalculator } from "@/lib/animator/element-depth-calculator";
import { ElementFilter } from "@/lib/animator/element-filter";
import logger from "@/lib/loggers";
import { ElementWithDepth } from "@/types/animation";

export interface ElementSelector {
  selectElements(processedElements: Set<Element>): ElementWithDepth[];
}

export class LargeAreaElementSelector implements ElementSelector {
  constructor(
    private elementFilter: ElementFilter,
    private depthCalculator: ElementDepthCalculator
  ) {
    logger.debug("LargeAreaElementSelector initialized");
  }

  selectElements(processedElements: Set<Element>): ElementWithDepth[] {
    const elements: ElementWithDepth[] = [];
    const allElements = document.querySelectorAll("*");

    logger.debug(
      `LargeAreaElementSelector processing ${allElements.length} total elements`
    );

    allElements.forEach((element) => {
      if (
        !this.elementFilter.isValidElement(element) ||
        processedElements.has(element)
      )
        return;

      this.processLargeElement(element, elements, processedElements);
    });

    logger.info(
      `LargeAreaElementSelector selected ${elements.length} elements`
    );
    return elements;
  }

  private processLargeElement(
    element: Element,
    elements: ElementWithDepth[],
    processedElements: Set<Element>
  ): void {
    const rect = element.getBoundingClientRect();
    const area = rect.width * rect.height;
    const depth = this.depthCalculator.getElementDepth(element);

    if (area > 2000 && depth <= 10) {
      const hasSelectedChildren = elements.some(
        (existing) =>
          element.contains(existing.element) && existing.element !== element
      );

      if (!hasSelectedChildren || area < 50000) {
        elements.push({ element, depth, rect, area });
        processedElements.add(element);
        logger.debug(
          `Selected large element: ${element.tagName} with area ${area}px² at depth ${depth}`
        );
      } else {
        logger.debug(
          `Skipped element ${element.tagName} due to selected children and large area`
        );
      }
    } else {
      logger.debug(
        `Skipped element ${element.tagName} - area: ${area}px², depth: ${depth}`
      );
    }
  }
}

export class SemanticElementSelector implements ElementSelector {
  private readonly DEFAULT_SELECTORS = [
    "header",
    "nav",
    "main",
    "section",
    "article",
    "aside",
    "footer",
    ".header",
    ".navigation",
    ".nav",
    ".menu",
    ".sidebar",
    ".content",
    ".main",
    ".footer",
    ".hero",
    ".banner",
    ".card",
    ".button",
    "h1",
    "h2",
    "h3",
    "h4",
    "h5",
    "h6",
    "p",
    "img",
    "video",
  ];

  constructor(
    private elementFilter: ElementFilter,
    private depthCalculator: ElementDepthCalculator,
    private selectors: string[] = []
  ) {
    logger.debug(
      "SemanticElementSelector initialized with",
      selectors.length > 0
        ? `${selectors.length} custom selectors`
        : "default selectors"
    );
  }

  selectElements(processedElements: Set<Element>): ElementWithDepth[] {
    const elements: ElementWithDepth[] = [];
    const effectiveSelectors =
      this.selectors.length > 0 ? this.selectors : this.DEFAULT_SELECTORS;

    logger.debug(
      `SemanticElementSelector processing with ${effectiveSelectors.length} selectors`
    );

    effectiveSelectors.forEach((selector) => {
      try {
        const found = document.querySelectorAll(selector);
        logger.debug(`Selector "${selector}" found ${found.length} elements`);

        found.forEach((element) => {
          if (
            !processedElements.has(element) &&
            this.elementFilter.isValidElement(element)
          ) {
            const rect = element.getBoundingClientRect();
            const elementData = {
              element,
              depth: this.depthCalculator.getElementDepth(element),
              rect,
              area: rect.width * rect.height,
            };

            elements.push(elementData);
            processedElements.add(element);
            logger.debug(
              `Selected semantic element: ${element.tagName} with selector "${selector}"`
            );
          }
        });
      } catch (error) {
        logger.warn(`Error with selector ${selector}:`, error);
      }
    });

    logger.info(`SemanticElementSelector selected ${elements.length} elements`);
    return elements;
  }
}
