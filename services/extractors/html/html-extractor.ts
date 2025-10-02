import logger from "@/lib/loggers";
import { ElementProcessor } from "@/services/extractors/html/element-processor";
import { AnchorExtractor } from "@/services/extractors/html/html-element-extractors/anchor-extractor";
import { AudioExtractor } from "@/services/extractors/html/html-element-extractors/audio-extractor";
import { ButtonExtractor } from "@/services/extractors/html/html-element-extractors/button-extractor";
import { FormExtractor } from "@/services/extractors/html/html-element-extractors/form-extractor";
import { IframeExtractor } from "@/services/extractors/html/html-element-extractors/iframe-extractor";
import { ImageExtractor } from "@/services/extractors/html/html-element-extractors/image-extractor";
import { InputExtractor } from "@/services/extractors/html/html-element-extractors/input-extractor";
import { SelectExtractor } from "@/services/extractors/html/html-element-extractors/selector-extractor";
import { TextareaExtractor } from "@/services/extractors/html/html-element-extractors/textarea-extractor";
import { VideoExtractor } from "@/services/extractors/html/html-element-extractors/video-extractor";
import { TextExtractor } from "@/services/extractors/html/text-extractor";
import {
  ContentExtractor,
  ElementExtractor,
  VisibilityChecker,
} from "@/types/extractor";
import { DOMVisibilityChecker } from "@/services/extractors/html/dom-visibility-checker";

/**
 * HTMLExtractor is responsible for extracting structured content from HTML documents.
 * It processes the DOM tree starting from the body element, utilizing a set of element-specific
 * extractors to handle different HTML elements like anchors, images, inputs, etc.
 *
 * The extraction process involves:
 * 1. Checking element visibility through DOMVisibilityChecker
 * 2. Processing each node using ElementProcessor with specialized extractors
 * 3. Extracting text content while preserving semantic structure
 *
 * This class follows the singleton pattern via createHTMLExtractor factory function
 * to ensure consistent processing configuration across the application.
 *
 * @remarks
 * - Handles error logging and propagation during extraction process
 * - Supports various HTML element types through modular extractor architecture
 */
class HTMLExtractor implements ContentExtractor {
  private elementProcessor: ElementProcessor;
  private visibilityChecker: VisibilityChecker;

  constructor(
    elementProcessor: ElementProcessor,
    visibilityChecker: VisibilityChecker
  ) {
    this.elementProcessor = elementProcessor;
    this.visibilityChecker = visibilityChecker;
  }

  extract(): string {
    logger.info("Starting HTML content extraction process");

    try {
      const bodyContent = this.elementProcessor.processNode(document.body);

      logger.success("HTML content extraction completed successfully");

      return bodyContent;
    } catch (error) {
      logger.error("Error during HTML content extraction:", error);

      throw error;
    }
  }

  getType(): string {
    return "html";
  }
}

let htmlExtractorInstance: HTMLExtractor | null = null;

/**
 * @example
 * const extractor = createHTMLExtractor();
 * const content = extractor.extract();
 *
 */
export const createHTMLExtractor = (): HTMLExtractor => {
  if (htmlExtractorInstance) {
    return htmlExtractorInstance;
  }

  const visibilityChecker = new DOMVisibilityChecker();
  const textExtractor = new TextExtractor(visibilityChecker);

  const elementExtractors: ElementExtractor[] = [
    new AnchorExtractor(),
    new ImageExtractor(),
    new InputExtractor(),
    new ButtonExtractor(),
    new SelectExtractor(),
    new TextareaExtractor(),
    new IframeExtractor(),
    new VideoExtractor(),
    new AudioExtractor(),
    new FormExtractor(),
  ];

  const elementProcessor = new ElementProcessor(
    elementExtractors,
    visibilityChecker,
    textExtractor
  );

  htmlExtractorInstance = new HTMLExtractor(
    elementProcessor,
    visibilityChecker
  );
  return htmlExtractorInstance;
};
