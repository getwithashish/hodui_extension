import logger from "@/lib/loggers";
import { ElementWithDepth } from "@/types/animation";
import { ElementDepthCalculator } from "@/utils/animator/element-depth-calculator";
import { ElementFilter } from "@/utils/animator/element-filter";

export class ElementGrouper {
  constructor(
    private depthCalculator: ElementDepthCalculator,
    private elementFilter: ElementFilter
  ) {}

  getAnimatableElementsWithDepth(): ElementWithDepth[] {
    const elements: ElementWithDepth[] = [];
    const processedElements = new Set<Element>();

    this.addLargeAreaElements(elements, processedElements);
    this.addSemanticElementsWithDepth(elements, processedElements);

    return elements;
  }

  private addLargeAreaElements(
    elements: ElementWithDepth[],
    processedElements: Set<Element>
  ): void {
    const allElements = document.querySelectorAll("*");

    allElements.forEach((element) => {
      if (
        !this.elementFilter.isValidElement(element) ||
        processedElements.has(element)
      )
        return;

      const rect = element.getBoundingClientRect();
      const area = rect.width * rect.height;
      const depth = this.depthCalculator.getElementDepth(element);

      if (area > 2000 && depth <= 10) {
        this.addValidLargeElement(
          element,
          depth,
          rect,
          area,
          elements,
          processedElements
        );
      }
    });
  }

  private addValidLargeElement(
    element: Element,
    depth: number,
    rect: DOMRect,
    area: number,
    elements: ElementWithDepth[],
    processedElements: Set<Element>
  ): void {
    const hasSelectedChildren = elements.some(
      (existing) =>
        element.contains(existing.element) && existing.element !== element
    );

    if (!hasSelectedChildren || area < 50000) {
      elements.push({ element, depth, rect, area });
      processedElements.add(element);
    }
  }

  private addSemanticElementsWithDepth(
    elements: ElementWithDepth[],
    processedElements: Set<Element>
  ) {
    const semanticSelectors = [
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

    semanticSelectors.forEach((selector) => {
      try {
        const found = document.querySelectorAll(selector);
        found.forEach((element) => {
          if (
            !processedElements.has(element) &&
            this.elementFilter.isValidElement(element)
          ) {
            const rect = element.getBoundingClientRect();
            elements.push({
              element,
              depth: this.depthCalculator.getElementDepth(element),
              rect,
              area: rect.width * rect.height,
            });
            processedElements.add(element);
            // this.elementFilter.markAsAnimated(element);
          }
        });
      } catch (error) {
        logger.warn(`Error with selector ${selector}:`, error);
      }
    });
  }

  organizeElementsByDepth(
    elementsWithDepth: ElementWithDepth[]
  ): ElementWithDepth[][] {
    const depthGroups = new Map<number, ElementWithDepth[]>();

    elementsWithDepth.forEach((elementData) => {
      const depth = elementData.depth;
      if (!depthGroups.has(depth)) {
        depthGroups.set(depth, []);
      }
      depthGroups.get(depth)!.push(elementData);
    });

    const sortedDepths = Array.from(depthGroups.keys()).sort((a, b) => b - a);

    const layers: ElementWithDepth[][] = [];

    sortedDepths.forEach((depth) => {
      const elementsAtDepth = depthGroups.get(depth)!;

      elementsAtDepth.sort((a, b) => a.area - b.area);

      layers.push(elementsAtDepth);
    });

    if (layers.length > 6) {
      const combinedLayers: ElementWithDepth[][] = [];
      const layersPerGroup = Math.ceil(layers.length / 6);

      for (let i = 0; i < layers.length; i += layersPerGroup) {
        const combinedLayer = layers.slice(i, i + layersPerGroup).flat();
        combinedLayers.push(combinedLayer);
      }

      return combinedLayers;
    }

    return layers;
  }
}
