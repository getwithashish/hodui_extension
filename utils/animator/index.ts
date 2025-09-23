import logger from "@/lib/loggers";
import { AnimationType } from "@/types/animation";
import { AnimationCalculator } from "@/utils/animator/animation-calculator";
import { AnimationClassProvider } from "@/utils/animator/animation-class-provider";
import { ElementAnimator } from "@/utils/animator/element-animator";
import { ElementDepthCalculator } from "@/utils/animator/element-depth-calculator";
import { ElementFilter } from "@/utils/animator/element-filter";
import { ElementGrouper } from "@/utils/animator/element-grouper";

class ContentAnimator {
  private elementAnimator: ElementAnimator;
  private elementGrouper: ElementGrouper;
  private animationCalculator: AnimationCalculator;
  private elementFilter: ElementFilter;
  private animationClassProvider: AnimationClassProvider;
  private elementDepthCalculator: ElementDepthCalculator;

  constructor() {
    this.animationClassProvider = new AnimationClassProvider();
    this.elementFilter = new ElementFilter();
    this.elementDepthCalculator = new ElementDepthCalculator();
    this.elementAnimator = new ElementAnimator(
      this.elementFilter,
      this.animationClassProvider
    );
    this.elementGrouper = new ElementGrouper(
      this.elementDepthCalculator,
      this.elementFilter
    );
    this.animationCalculator = new AnimationCalculator(
      this.animationClassProvider
    );
  }

  async animateElementsOut(animationType: AnimationType = "scale") {
    const elementsWithDepth =
      this.elementGrouper.getAnimatableElementsWithDepth();
    const layeredElements =
      this.elementGrouper.organizeElementsByDepth(elementsWithDepth);

    logger.debug(
      `Starting ${animationType} animation for ${elementsWithDepth.length} elements in ${layeredElements.length} layers`
    );

    if (elementsWithDepth.length === 0) return;

    const timing =
      this.animationCalculator.calculateLayeredTiming(layeredElements);

    logger.debug("Layered animation timing:", timing);

    layeredElements.forEach((layer, layerIndex) => {
      const layerTiming = timing.layers[layerIndex];

      layer.forEach((elementData, elementIndex) => {
        const animationDelay =
          layerTiming.startTime + elementIndex * layerTiming.elementDelay;

        setTimeout(() => {
          this.elementAnimator.animateElement(
            elementData.element,
            animationType,
            layerTiming.animationClass,
            elementData.depth
          );
        }, animationDelay);
      });
    });

    return new Promise<void>((resolve) => {
      setTimeout(resolve, timing.totalDuration);
    });
  }

  async resetAnimations() {
    await this.elementAnimator.resetAnimations();
  }

  /**
   * Debug function to inspect animation layers and timings
   *
   */
  debugElements() {
    const elementsWithDepth =
      this.elementGrouper.getAnimatableElementsWithDepth();
    const layeredElements =
      this.elementGrouper.organizeElementsByDepth(elementsWithDepth);
    const timing =
      this.animationCalculator.calculateLayeredTiming(layeredElements);

    console.log(
      "Animation layers:",
      layeredElements.map((layer, index) => ({
        layerIndex: index,
        elementCount: layer.length,
        averageDepth:
          layer.reduce((sum, el) => sum + el.depth, 0) / layer.length,
        timing: timing.layers[index],
        elements: layer.map((el) => ({
          tag: el.element.tagName,
          class: el.element.className,
          depth: el.depth,
          area: el.area,
        })),
      }))
    );
  }
}

export const contentAnimator = new ContentAnimator();
