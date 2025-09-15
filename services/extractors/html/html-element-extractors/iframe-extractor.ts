import { ElementExtractor, ExtractedAttributes } from "@/types/extractor";

export class IframeExtractor implements ElementExtractor {
  canExtract(tag: string): boolean {
    return tag === "iframe";
  }

  extract = (element: HTMLElement): ExtractedAttributes => {
    const iframe = element as HTMLIFrameElement;
    return {
      src: iframe.src,
      title: iframe.title,
      width: parseInt(iframe.width, 10) || 0,
      height: parseInt(iframe.height, 10) || 0,
    };
  };
}
