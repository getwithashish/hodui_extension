import { AnimationTiming, ElementWithDepth } from "@/types/animation";
import { AnimationClassProvider } from "@/utils/animator/animation-class-provider";

export class AnimationCalculator {
  private readonly MIN_ANIMATION_DURATION = 3000;
  private readonly MAX_ANIMATION_DURATION = 5000;

  constructor(private animationClassProvider: AnimationClassProvider) {}

  calculateLayeredTiming(
    layeredElements: ElementWithDepth[][]
  ): AnimationTiming {
    const layerCount = layeredElements.length;

    const timePerLayer = (this.MAX_ANIMATION_DURATION - 500) / layerCount;

    const layers = layeredElements.map((layer, layerIndex) => {
      const animationConfig = this.getAnimationConfig(layerIndex, layerCount);
      const startTime = layerIndex * (timePerLayer * 0.7);
      const elementDelay = this.calculateElementDelay(
        layer.length,
        timePerLayer
      );

      return {
        startTime: Math.round(startTime),
        elementDelay: Math.round(elementDelay),
        animationDuration: animationConfig.duration,
        animationClass: animationConfig.className,
        elementCount: layer.length,
      };
    });

    const lastLayer = layers[layers.length - 1];
    const totalDuration = Math.min(
      lastLayer.startTime +
        (lastLayer.elementCount - 1) * lastLayer.elementDelay +
        lastLayer.animationDuration,
      this.MAX_ANIMATION_DURATION
    );

    return {
      layers,
      totalDuration: Math.max(totalDuration, this.MIN_ANIMATION_DURATION),
    };
  }

  private getAnimationConfig(
    layerIndex: number,
    layerCount: number
  ): { duration: number; className: string } {
    const duration = this.determineDuration(layerIndex, layerCount);
    return {
      duration,
      className:
        this.animationClassProvider.getAnimationClassByDuration(duration),
    };
  }

  private determineDuration(layerIndex: number, layerCount: number): number {
    if (layerIndex < layerCount / 2) return 300; // Inner layers
    if (layerIndex === layerCount - 1) return 1200; // Last layer
    return 600; // Middle layers
  }

  private calculateElementDelay(
    elementCount: number,
    timePerLayer: number
  ): number {
    return elementCount > 1
      ? Math.min(150, (timePerLayer * 0.3) / elementCount)
      : 0;
  }
}
