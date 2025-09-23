export class ElementFilter {
  private animatedElements: Set<Element> = new Set();

  isValidElement(element: Element): boolean {
    // if (this.animatedElements.has(element)) return false;

    const skipTags = [
      "SCRIPT",
      "STYLE",
      "META",
      "LINK",
      "TITLE",
      "HEAD",
      "HTML",
      "BODY",
    ];
    if (skipTags.includes(element.tagName)) return false;

    const style = window.getComputedStyle(element);
    if (style.display === "none" || style.visibility === "hidden") return false;

    const rect = element.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return false;

    return true;
  }

  isAlreadyAnimated(element: Element): boolean {
    return this.animatedElements.has(element);
  }

  markAsAnimated(element: Element): void {
    this.animatedElements.add(element);
  }

  resetAnimatedElements(): void {
    this.animatedElements.clear();
  }
}
