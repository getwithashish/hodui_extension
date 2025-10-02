import { AnimationClassProvider } from "@/lib/animator/animation-class-provider";
import { ElementDepthCalculator } from "@/lib/animator/element-depth-calculator";
import { ElementFilter } from "@/lib/animator/element-filter";
import logger from "@/lib/loggers";
import { AnimationType } from "@/types/animation";
import { AnimationStyleManager } from "@/lib/animator/animation-style-manager";

export class ElementAnimator {
  private depthCalculator: ElementDepthCalculator;
  private styleManager: AnimationStyleManager;

  constructor(
    private elementFilter: ElementFilter,
    private animationClassProvider: AnimationClassProvider
  ) {
    this.styleManager = new AnimationStyleManager();
    this.styleManager.injectStyles();
    this.depthCalculator = new ElementDepthCalculator();
    logger.debug("ElementAnimator initialized");
  }

  async animateElementUnmounting(
    element: Element,
    animationType: AnimationType,
    animationClass: string,
    depth: number
  ) {
    if (this.elementFilter.isAlreadyAnimated(element)) {
      logger.debug("Element already animated, skipping:", element.tagName);
      return;
    }

    this.elementFilter.markAsAnimated(element);

    element.classList.add(animationClass);

    const animationTypeClass =
      this.animationClassProvider.getAnimationClass(animationType);

    requestAnimationFrame(() => {
      element.classList.add(animationTypeClass);
    });

    logger.debug(
      `Applied ${animationType} animation to element at depth ${depth}:`,
      element.tagName,
      element.className
    );
  }

  private getReverseAnimationClass(element: Element): string | null {
    if (element.classList.contains("hodui-fade-out")) return "hodui-fade-in";
    if (element.classList.contains("hodui-slide-left"))
      return "hodui-slide-in-from-left";
    if (element.classList.contains("hodui-slide-right"))
      return "hodui-slide-in-from-right";
    if (element.classList.contains("hodui-slide-up"))
      return "hodui-slide-in-from-up";
    if (element.classList.contains("hodui-slide-down"))
      return "hodui-slide-in-from-down";
    if (element.classList.contains("hodui-scale-out")) return "hodui-scale-in";
    if (element.classList.contains("hodui-rotate-out"))
      return "hodui-rotate-in";
    return null;
  }

  async animateElementMounting(): Promise<void> {
    const animatedElements = document.querySelectorAll(`
      .hodui-animate-fast,
      .hodui-animate-normal,
      .hodui-animate-slow,
      .hodui-animate-very-slow,
      .hodui-fade-out,
      .hodui-slide-left,
      .hodui-slide-right,
      .hodui-slide-up,
      .hodui-slide-down,
      .hodui-scale-out,
      .hodui-rotate-out
    `);

    logger.info(`Found ${animatedElements.length} animated elements to reset`);

    if (animatedElements.length === 0) {
      this.elementFilter.resetAnimatedElements();
      logger.debug("No animated elements found, reset completed");
      return;
    }

    // Group elements by depth (shallow depth = outer elements)
    const elementsWithDepth = Array.from(animatedElements)
      .map((element) => ({
        element,
        depth: this.depthCalculator.getElementDepth(element),
        reverseClass: this.getReverseAnimationClass(element),
      }))
      .filter((item) => item.reverseClass !== null);

    logger.debug(`Processing ${elementsWithDepth.length} elements with reverse animations`);

    // Group by depth and sort (shallow depths first)
    const depthGroups = new Map<
      number,
      { element: Element; reverseClass: string }[]
    >();
    elementsWithDepth.forEach(({ element, depth, reverseClass }) => {
      if (reverseClass === null) {
        reverseClass = ""; // or set to a default string value
      }
      if (!depthGroups.has(depth)) {
        depthGroups.set(depth, []);
      }
      depthGroups.get(depth)!.push({ element, reverseClass });
    });

    // Sort depths ascending (outer elements first)
    const sortedDepths = Array.from(depthGroups.keys()).sort((a, b) => a - b);

    // Apply animations with delay based on depth
    sortedDepths.forEach((depth, index) => {
      const group = depthGroups.get(depth)!;
      const delay = index * 100; // 100ms between layers

      logger.debug(`Scheduling reverse animation for depth ${depth} with ${group.length} elements`);

      setTimeout(() => {
        group.forEach(({ element, reverseClass }) => {
          // Remove the out animation class and add the in animation class
          element.classList.remove(
            "hodui-fade-out",
            "hodui-slide-left",
            "hodui-slide-right",
            "hodui-slide-up",
            "hodui-slide-down",
            "hodui-scale-out",
            "hodui-rotate-out"
          );

          requestAnimationFrame(() => {
            element.classList.add(reverseClass);
          });
        });
      }, delay);
    });

    // Wait for the longest transition to complete
    const maxDuration =
      this.getMaxTransitionDuration(animatedElements) +
      sortedDepths.length * 100;

    logger.debug(`Setting reset completion timeout for ${maxDuration}ms`);

    return new Promise<void>((resolve) => {
      setTimeout(() => {
        // Clean up all animation classes
        animatedElements.forEach((element) => {
          element.classList.remove(
            "hodui-animate-fast",
            "hodui-animate-normal",
            "hodui-animate-slow",
            "hodui-animate-very-slow",
            "hodui-fade-in",
            "hodui-slide-in-from-left",
            "hodui-slide-in-from-right",
            "hodui-slide-in-from-up",
            "hodui-slide-in-from-down",
            "hodui-scale-in",
            "hodui-rotate-in"
          );

          const el = element as HTMLElement;
          if (el.style) {
            el.style.removeProperty("opacity");
            el.style.removeProperty("transform");
            el.style.removeProperty("pointer-events");
          }
        });

        this.elementFilter.resetAnimatedElements();
        logger.info("Animations reset with reverse animation completed");
        resolve();
      }, maxDuration);
    });
  }

  private getMaxTransitionDuration(elements: NodeListOf<Element>): number {
    let maxDuration = 0;

    elements.forEach((element) => {
      if (element.classList.contains("hodui-animate-fast"))
        maxDuration = Math.max(maxDuration, 300);
      else if (element.classList.contains("hodui-animate-normal"))
        maxDuration = Math.max(maxDuration, 500);
      else if (element.classList.contains("hodui-animate-slow"))
        maxDuration = Math.max(maxDuration, 800);
      else if (element.classList.contains("hodui-animate-very-slow"))
        maxDuration = Math.max(maxDuration, 1200);
    });

    logger.debug(`Calculated max transition duration: ${maxDuration}ms`);
    return maxDuration + 100; // Add small buffer
  }
}