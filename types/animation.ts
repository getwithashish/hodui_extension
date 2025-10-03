// Animation regarding layout displaying and hiding

export type AnimationType =
  | "fade"
  | "slideLeft"
  | "slideRight"
  | "slideUp"
  | "slideDown"
  | "scale"
  | "rotate";

export interface ElementWithDepth {
  element: Element;
  depth: number;
  rect: DOMRect;
  area: number;
}

export interface LayerTiming {
  startTime: number;
  elementDelay: number;
  animationDuration: number;
  animationClass: string;
  elementCount: number;
}

export interface AnimationTiming {
  layers: LayerTiming[];
  totalDuration: number;
}
