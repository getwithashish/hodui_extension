import { ElementExtractor, ExtractedAttributes } from "@/types/extractor";

export class AnchorExtractor implements ElementExtractor {
  canExtract(tag: string): boolean {
    return tag === "a";
  }

  extract = (element: HTMLElement): ExtractedAttributes => {
    const anchor = element as HTMLAnchorElement;
    return {
      href: anchor.href,
      target: anchor.target,
      title: anchor.title,
    };
  };
}
