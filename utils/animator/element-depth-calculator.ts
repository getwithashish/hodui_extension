export class ElementDepthCalculator {
  getElementDepth(element: Element): number {
    let depth = 0;
    let current = element.parentElement;

    while (current && current !== document.body) {
      depth++;
      current = current.parentElement;
    }

    return depth;
  }
}
