import { ElementExtractor, ExtractedAttributes } from "@/types/extractor";

export class ImageExtractor implements ElementExtractor {
  canExtract(tag: string): boolean {
    return tag === "img";
  }

  extract = (element: HTMLElement): ExtractedAttributes => {
    const img = element as HTMLImageElement;
    return {
      src: img.src,
      alt: img.alt,
      title: img.title,
      width: img.width || img.naturalWidth,
      height: img.height || img.naturalHeight,
    };
  };
}
