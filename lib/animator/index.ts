import logger from "@/lib/loggers";
import { AnimationType } from "@/types/animation";
import { AnimationCalculator } from "@/lib/animator/animation-calculator";
import { AnimationClassProvider } from "@/lib/animator/animation-class-provider";
import { ElementAnimator } from "@/lib/animator/element-animator";
import { ElementDepthCalculator } from "@/lib/animator/element-depth-calculator";
import { ElementFilter } from "@/lib/animator/element-filter";
import { ElementGrouper } from "@/lib/animator/element-grouper";
import {
  LargeAreaElementSelector,
  SemanticElementSelector,
} from "@/lib/animator/element-selector";
import { LayeredTimingStrategy } from "@/lib/animator/animation-timing-calculator";

class ContentAnimator {
  constructor(
    private elementAnimator: ElementAnimator,
    private elementGrouper: ElementGrouper,
    private animationCalculator: AnimationCalculator
  ) {}

  static create(): ContentAnimator {
    const animationClassProvider = new AnimationClassProvider();
    const elementFilter = new ElementFilter();
    const elementDepthCalculator = new ElementDepthCalculator();

    const elementAnimator = new ElementAnimator(
      elementFilter,
      animationClassProvider
    );

    const selectors = [
      new LargeAreaElementSelector(elementFilter, elementDepthCalculator),
      new SemanticElementSelector(elementFilter, elementDepthCalculator),
    ];

    const elementGrouper = new ElementGrouper(
      elementDepthCalculator,
      elementFilter,
      selectors
    );

    const animationCalculator = new AnimationCalculator(
      animationClassProvider,
      new LayeredTimingStrategy()
    );

    return new ContentAnimator(
      elementAnimator,
      elementGrouper,
      animationCalculator
    );
  }

  async animateUnmounting(animationType: AnimationType = "scale") {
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
          this.elementAnimator.animateElementUnmounting(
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

  async animateMounting() {
    await this.elementAnimator.animateElementMounting();
  }

  /**
   * Debug function to inspect animation layers and timings
   */
  debugElements() {
    const elementsWithDepth =
      this.elementGrouper.getAnimatableElementsWithDepth();
    const layeredElements =
      this.elementGrouper.organizeElementsByDepth(elementsWithDepth);
    const timing =
      this.animationCalculator.calculateLayeredTiming(layeredElements);

    logger.log(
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

export const contentAnimator = ContentAnimator.create();
