import logger from "@/lib/loggers";

export class ElementDepthCalculator {
  getElementDepth(element: Element): number {
    let depth = 0;
    let current = element.parentElement;

    while (current && current !== document.body) {
      depth++;
      current = current.parentElement;
    }

    logger.debug(
      `Calculated depth for element ${element.tagName}.${
        element.className || "no-class"
      }: ${depth}`
    );
    return depth;
  }
}
