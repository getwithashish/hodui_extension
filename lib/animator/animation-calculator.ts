import { AnimationClassProvider } from "@/lib/animator/animation-class-provider";
import logger from "@/lib/loggers";
import { AnimationTiming, ElementWithDepth } from "@/types/animation";
import { TimingStrategy } from "@/lib/animator/animation-timing-calculator";

export class AnimationCalculator {
  private readonly MIN_ANIMATION_DURATION = 3000;
  private readonly MAX_ANIMATION_DURATION = 5000;

  constructor(
    private animationClassProvider: AnimationClassProvider,
    private timingStrategy: TimingStrategy
  ) {
    logger.debug(
      "AnimationCalculator initialized with MIN_ANIMATION_DURATION:",
      this.MIN_ANIMATION_DURATION,
      "MAX_ANIMATION_DURATION:",
      this.MAX_ANIMATION_DURATION
    );
  }

  calculateLayeredTiming(
    layeredElements: ElementWithDepth[][]
  ): AnimationTiming {
    const layerCount = layeredElements.length;
    const timePerLayer = (this.MAX_ANIMATION_DURATION - 500) / layerCount;

    logger.debug(
      `Calculating timing for ${layerCount} layers with ${layeredElements.reduce(
        (sum, layer) => sum + layer.length,
        0
      )} total elements`
    );

    const layers = layeredElements.map((layer, layerIndex) => {
      const duration = this.timingStrategy.calculateDuration(
        layerIndex,
        layerCount
      );
      const startTime = layerIndex * (timePerLayer * 0.7);
      const elementDelay = this.timingStrategy.calculateElementDelay(
        layer.length,
        timePerLayer
      );

      const layerTiming = {
        startTime: Math.round(startTime),
        elementDelay: Math.round(elementDelay),
        animationDuration: duration,
        animationClass:
          this.animationClassProvider.getAnimationClassByDuration(duration),
        elementCount: layer.length,
      };

      logger.debug(
        `Layer ${layerIndex}: elements=${layer.length}, duration=${duration}ms, startTime=${layerTiming.startTime}ms, elementDelay=${layerTiming.elementDelay}ms`
      );

      return layerTiming;
    });

    const lastLayer = layers[layers.length - 1];
    const totalDuration = Math.min(
      lastLayer.startTime +
        (lastLayer.elementCount - 1) * lastLayer.elementDelay +
        lastLayer.animationDuration,
      this.MAX_ANIMATION_DURATION
    );

    const finalDuration = Math.max(totalDuration, this.MIN_ANIMATION_DURATION);

    logger.info(
      `Animation timing calculated: total layers=${layers.length}, total duration=${finalDuration}ms`
    );

    return {
      layers,
      totalDuration: finalDuration,
    };
  }
}
