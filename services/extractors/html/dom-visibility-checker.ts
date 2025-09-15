import { VisibilityChecker } from "@/types/extractor";

/**
 * `DOMVisibilityChecker` is a class that implements the `VisibilityChecker` interface
 * to determine the visibility of an HTML element in the DOM.
 * It checks the computed style of the element for `display`, `visibility`, and `opacity` properties,
 * as well as the `hidden` attribute and `aria-hidden` attribute to determine if the element is visible.
 */
export class DOMVisibilityChecker implements VisibilityChecker {
  isVisible = (element: HTMLElement): boolean => {
    const style = window.getComputedStyle(element);
    return !(
      style.display === "none" ||
      style.visibility === "hidden" ||
      style.opacity === "0" ||
      element.hidden ||
      element.getAttribute("aria-hidden") === "true"
    );
  };
}
