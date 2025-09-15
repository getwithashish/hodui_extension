import { ElementExtractor, ExtractedAttributes } from "@/types/extractor";

export class InputExtractor implements ElementExtractor {
  canExtract(tag: string): boolean {
    return tag === "input";
  }

  extract = (element: HTMLElement): ExtractedAttributes => {
    const input = element as HTMLInputElement;
    return {
      type: input.type,
      name: input.name,
      value: input.value,
      placeholder: input.placeholder,
      required: input.required,
      disabled: input.disabled,
    };
  };
}
