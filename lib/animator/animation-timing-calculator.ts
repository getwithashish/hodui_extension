import logger from "@/lib/loggers";

export interface TimingStrategy {
  calculateDuration(layerIndex: number, layerCount: number): number;
  calculateElementDelay(elementCount: number, timePerLayer: number): number;
}

export class LayeredTimingStrategy implements TimingStrategy {
  constructor(
    private minDuration: number = 300,
    private maxDuration: number = 1200
  ) {
    logger.debug(
      "LayeredTimingStrategy initialized with minDuration:",
      minDuration,
      "maxDuration:",
      maxDuration
    );
  }

  calculateDuration(layerIndex: number, layerCount: number): number {
    let duration: number;

    if (layerIndex < layerCount / 2) {
      duration = this.minDuration;
    } else if (layerIndex === layerCount - 1) {
      duration = this.maxDuration;
    } else {
      duration = (this.minDuration + this.maxDuration) / 2;
    }

    logger.debug(
      `Calculated duration for layer ${layerIndex}/${layerCount}: ${duration}ms`
    );
    return duration;
  }

  calculateElementDelay(elementCount: number, timePerLayer: number): number {
    const delay =
      elementCount > 1 ? Math.min(150, (timePerLayer * 0.3) / elementCount) : 0;

    logger.debug(
      `Calculated element delay for ${elementCount} elements with timePerLayer=${timePerLayer}: ${delay}ms`
    );
    return delay;
  }
}
