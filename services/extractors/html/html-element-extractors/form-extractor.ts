import { ElementExtractor, ExtractedAttributes } from "@/types/extractor";

export class FormExtractor implements ElementExtractor {
  canExtract(tag: string): boolean {
    return tag === "form";
  }

  extract = (element: HTMLElement): ExtractedAttributes => {
    const form = element as HTMLFormElement;
    return {
      action: form.action,
      method: form.method,
      name: form.name,
    };
  };
}
