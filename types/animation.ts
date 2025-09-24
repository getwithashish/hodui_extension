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

export enum AnimationMessageType {
  ANIMATE_ELEMENTS = "ANIMATE_ELEMENTS_MESSAGE",
  ANIMATE_ELEMENTS_BACK = "ANIMATE_ELEMENTS_BACK_MESSAGE",
}

export interface AnimationContentScriptMessage {
  type: AnimationMessageType;
}
