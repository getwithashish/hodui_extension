import { ElementExtractor, ExtractedAttributes } from "@/types/extractor";

export class VideoExtractor implements ElementExtractor {
  canExtract(tag: string): boolean {
    return tag === "video";
  }

  extract = (element: HTMLElement): ExtractedAttributes => {
    const video = element as HTMLVideoElement;
    return {
      src: video.src || video.currentSrc,
      autoplay: video.autoplay,
      width: video.width,
      height: video.height,
    };
  };
}
