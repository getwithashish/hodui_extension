export interface ContentExtractor {
  extract(): string;
  getType(): string;
}

export interface ExtractedAttributes {
  // Only user-visible attributes
  href?: string;
  target?: string;
  src?: string;
  alt?: string;
  width?: number;
  height?: number;
  placeholder?: string;
  value?: string;
  required?: boolean;
  disabled?: boolean;
  type?: string;
  name?: string;
  action?: string;
  method?: string;
  title?: string;
  autoplay?: boolean;
}

export interface ElementExtractor {
  canExtract(tag: string): boolean;
  extract(element: HTMLElement): ExtractedAttributes;
}

export interface VisibilityChecker {
  isVisible(element: HTMLElement): boolean;
}
