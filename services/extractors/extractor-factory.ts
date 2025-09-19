import logger from "@/lib/loggers";
import { createHTMLExtractor } from "@/services/extractors/html/html-extractor";
import { ContentExtractor } from "@/types/extractor";

/**
 * Factory class responsible for creating and managing content extractors.
 * Provides a centralized way to register, retrieve, and manage different types of content extractors
 * with lazy initialization support.
 *
 * @class ExtractorFactory
 * @example
 * // Get an HTML extractor instance
 * const htmlExtractor = ExtractorFactory.getExtractor('html');
 *
 * // Get supported extractor types
 * const supportedTypes = ExtractorFactory.getSupportedTypes();
 */
export class ExtractorFactory {
  private static extractors: Map<string, () => ContentExtractor> = new Map();

  // Register extractors with lazy initialization
  static initialize() {
    if (this.extractors.size > 0) return; // Already initialized

    this.extractors.set("html", createHTMLExtractor);
    // Register other extractors here:
    // this.extractors.set("xml", createXMLExtractor);
    // this.extractors.set("json", createJSONExtractor);
  }

  static getExtractor(type: string = "html"): ContentExtractor {
    this.initialize();

    const creator = this.extractors.get(type.toLowerCase());
    if (!creator) {
      logger.error(`Extractor of type ${type} does not exist`);

      throw new Error(`Unsupported extractor type: ${type}`);
    }

    return creator();
  }

  static getSupportedTypes(): string[] {
    this.initialize();
    return Array.from(this.extractors.keys());
  }
}
