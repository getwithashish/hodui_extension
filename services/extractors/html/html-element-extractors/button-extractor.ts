import { ElementExtractor, ExtractedAttributes } from "@/types/extractor";

export class ButtonExtractor implements ElementExtractor {
  canExtract(tag: string): boolean {
    return tag === "button";
  }

  extract = (element: HTMLElement): ExtractedAttributes => {
    const button = element as HTMLButtonElement;
    return {
      type: button.type,
      disabled: button.disabled,
    };
  };
}
