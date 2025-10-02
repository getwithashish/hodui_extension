import { AnimationClassProvider } from "@/lib/animator/animation-class-provider";
import { ElementDepthCalculator } from "@/lib/animator/element-depth-calculator";
import { ElementFilter } from "@/lib/animator/element-filter";
import logger from "@/lib/loggers";
import { AnimationType } from "@/types/animation";

export class ElementAnimator {
  private depthCalculator: ElementDepthCalculator;

  constructor(
    private elementFilter: ElementFilter,
    private animationClassProvider: AnimationClassProvider
  ) {
    this.injectStyles();
    this.depthCalculator = new ElementDepthCalculator();
  }

  private injectStyles() {
    const styleId = "hodui-animation-styles";
    if (document.getElementById(styleId)) return;

    const style = document.createElement("style");
    style.id = styleId;
    style.textContent = this.getAnimationStyles();
    document.head.appendChild(style);
  }

  private getAnimationStyles(): string {
    return `
      ${this.getTransitionClasses()}
      ${this.getExitAnimationClasses()}
      ${this.getEntranceAnimationClasses()}
    `;
  }

  private getTransitionClasses(): string {
    return `
      .hodui-animate-fast {
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        transform-origin: center;
      }
      
      .hodui-animate-normal {
        transition: all 0.5s cubic-bezier(0.4, 0, 0.2, 1);
        transform-origin: center;
      }
      
      .hodui-animate-slow {
        transition: all 0.8s cubic-bezier(0.4, 0, 0.2, 1);
        transform-origin: center;
      }
      
      .hodui-animate-very-slow {
        transition: all 1.2s cubic-bezier(0.4, 0, 0.2, 1);
        transform-origin: center;
      }
    `;
  }

  private getExitAnimationClasses(): string {
    return `
      .hodui-fade-out {
        opacity: 0 !important;
        pointer-events: none !important;
      }
      
      .hodui-slide-left {
        transform: translateX(-100%) !important;
        opacity: 0 !important;
      }
      
      .hodui-slide-right {
        transform: translateX(100%) !important;
        opacity: 0 !important;
      }
      
      .hodui-slide-up {
        transform: translateY(-100%) !important;
        opacity: 0 !important;
      }
      
      .hodui-slide-down {
        transform: translateY(100%) !important;
        opacity: 0 !important;
      }
      
      .hodui-scale-out {
        transform: scale(0) !important;
        opacity: 0 !important;
      }
      
      .hodui-rotate-out {
        transform: rotate(180deg) scale(0) !important;
        opacity: 0 !important;
      }
    `;
  }

  private getEntranceAnimationClasses(): string {
    return `
      .hodui-fade-in {
        opacity: 1 !important;
        pointer-events: auto !important;
      }
      
      .hodui-slide-in-from-left {
        transform: translateX(0) !important;
        opacity: 1 !important;
      }
      
      .hodui-slide-in-from-right {
        transform: translateX(0) !important;
        opacity: 1 !important;
      }
      
      .hodui-slide-in-from-up {
        transform: translateY(0) !important;
        opacity: 1 !important;
      }
      
      .hodui-slide-in-from-down {
        transform: translateY(0) !important;
        opacity: 1 !important;
      }
      
      .hodui-scale-in {
        transform: scale(1) !important;
        opacity: 1 !important;
      }
      
      .hodui-rotate-in {
        transform: rotate(0deg) scale(1) !important;
        opacity: 1 !important;
      }
    `;
  }

  async animateElement(
    element: Element,
    animationType: AnimationType,
    animationClass: string,
    depth: number
  ) {
    if (this.elementFilter.isAlreadyAnimated(element)) return;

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

  async resetAnimations(): Promise<void> {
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

    if (animatedElements.length === 0) {
      this.elementFilter.resetAnimatedElements();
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
        logger.info("Animations reset with reverse animation");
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

    return maxDuration + 100; // Add small buffer
  }
}
