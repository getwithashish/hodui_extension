import { ElementExtractor, ExtractedAttributes } from "@/types/extractor";

export class AudioExtractor implements ElementExtractor {
  canExtract(tag: string): boolean {
    return tag === "audio";
  }

  extract = (element: HTMLElement): ExtractedAttributes => {
    const audio = element as HTMLAudioElement;
    return {
      src: audio.src || audio.currentSrc,
      autoplay: audio.autoplay,
    };
  };
}
