import { ElementDepthCalculator } from "@/lib/animator/element-depth-calculator";
import { ElementFilter } from "@/lib/animator/element-filter";
import logger from "@/lib/loggers";
import { ElementWithDepth } from "@/types/animation";
import { ElementSelector } from "@/lib/animator/element-selector";

export class ElementGrouper {
  constructor(
    private depthCalculator: ElementDepthCalculator,
    private elementFilter: ElementFilter,
    private selectors: ElementSelector[] = []
  ) {
    logger.debug(
      "ElementGrouper initialized with",
      selectors.length,
      "selectors"
    );
  }

  getAnimatableElementsWithDepth(): ElementWithDepth[] {
    const elements: ElementWithDepth[] = [];
    const processedElements = new Set<Element>();

    logger.debug(
      "Starting element selection with",
      this.selectors.length,
      "selectors"
    );

    // Use injected selectors instead of hardcoded logic
    this.selectors.forEach((selector, index) => {
      logger.debug(`Running selector ${index + 1}/${this.selectors.length}`);
      const selected = selector.selectElements(processedElements);
      elements.push(...selected);
      logger.debug(`Selector ${index + 1} added ${selected.length} elements`);
    });

    logger.info(
      `Element selection completed. Total elements selected: ${elements.length}`
    );
    return elements;
  }

  organizeElementsByDepth(
    elementsWithDepth: ElementWithDepth[]
  ): ElementWithDepth[][] {
    logger.debug(`Organizing ${elementsWithDepth.length} elements by depth`);

    const depthGroups = new Map<number, ElementWithDepth[]>();

    elementsWithDepth.forEach((elementData) => {
      const depth = elementData.depth;
      if (!depthGroups.has(depth)) {
        depthGroups.set(depth, []);
      }
      depthGroups.get(depth)!.push(elementData);
    });

    logger.debug(`Grouped elements into ${depthGroups.size} depth groups`);

    const sortedDepths = Array.from(depthGroups.keys()).sort((a, b) => b - a);
    logger.debug(`Sorted depths (descending): ${sortedDepths.join(", ")}`);

    const layers: ElementWithDepth[][] = [];

    sortedDepths.forEach((depth) => {
      const elementsAtDepth = depthGroups.get(depth)!;

      elementsAtDepth.sort((a, b) => a.area - b.area);
      logger.debug(
        `Sorted ${elementsAtDepth.length} elements at depth ${depth} by area`
      );

      layers.push(elementsAtDepth);
    });

    logger.debug(`Created ${layers.length} layers before combination logic`);

    if (layers.length > 6) {
      const combinedLayers: ElementWithDepth[][] = [];
      const layersPerGroup = Math.ceil(layers.length / 6);

      logger.debug(
        `Combining ${layers.length} layers into groups of ${layersPerGroup} to stay under 6 layers`
      );

      for (let i = 0; i < layers.length; i += layersPerGroup) {
        const combinedLayer = layers.slice(i, i + layersPerGroup).flat();
        combinedLayers.push(combinedLayer);
        logger.debug(
          `Created combined layer ${combinedLayers.length} with ${combinedLayer.length} elements`
        );
      }

      logger.info(
        `Organized elements into ${combinedLayers.length} depth layers (combined from ${layers.length})`
      );
      return combinedLayers;
    }

    logger.info(`Organized elements into ${layers.length} depth layers`);
    return layers;
  }
}
