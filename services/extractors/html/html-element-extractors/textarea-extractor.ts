import { ElementExtractor, ExtractedAttributes } from "@/types/extractor";

export class TextareaExtractor implements ElementExtractor {
  canExtract(tag: string): boolean {
    return tag === "textarea";
  }

  extract = (element: HTMLElement): ExtractedAttributes => {
    const textarea = element as HTMLTextAreaElement;
    return {
      name: textarea.name,
      placeholder: textarea.placeholder,
      disabled: textarea.disabled,
    };
  };
}
