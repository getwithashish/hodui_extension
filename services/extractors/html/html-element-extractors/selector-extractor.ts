import { ElementExtractor, ExtractedAttributes } from "@/types/extractor";

export class SelectExtractor implements ElementExtractor {
  canExtract(tag: string): boolean {
    return tag === "select";
  }

  extract = (element: HTMLElement): ExtractedAttributes => {
    const select = element as HTMLSelectElement;
    return {
      name: select.name,
      value: select.value,
      disabled: select.disabled,
    };
  };
}
