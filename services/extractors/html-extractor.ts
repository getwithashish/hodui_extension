import logger from "@/loggers";

interface ExtractedAttributes {
  // Only user-visible attributes
  href?: string;
  target?: string;
  src?: string;
  alt?: string;
  width?: number;
  height?: number;
  placeholder?: string;
  value?: string;
  required?: boolean;
  disabled?: boolean;
  type?: string;
  name?: string;
  action?: string;
  method?: string;
  title?: string;
  autoplay?: boolean;
}

const meaningfulTagList = [
  "a",
  "img",
  "input",
  "button",
  "select",
  "textarea",
  "iframe",
  "video",
  "audio",
  "form",
] as const;

type MeaningfulTag = (typeof meaningfulTagList)[number];

type ExtractorFunction = (element: HTMLElement) => ExtractedAttributes;

const extractContentWithHTMLTags = (): string => {
  logger.info("Starting content extraction process");

  const meaningfulTags = new Set<MeaningfulTag>(meaningfulTagList);

  // Helper to check if an element is hidden from users
  const isElementVisible = (element: HTMLElement): boolean => {
    const style = window.getComputedStyle(element);
    return !(
      style.display === "none" ||
      style.visibility === "hidden" ||
      style.opacity === "0" ||
      element.hidden ||
      element.getAttribute("aria-hidden") === "true"
    );
  };

  // Helper to get visible text content (excluding script/style content)
  const getVisibleText = (element: HTMLElement): string => {
    let text = "";

    for (const node of element.childNodes) {
      if (node.nodeType === Node.TEXT_NODE) {
        const textContent = node.textContent?.trim() || "";
        if (textContent) {
          text += textContent + " ";
        }
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        const childElement = node as HTMLElement;
        const tagName = childElement.tagName.toLowerCase();

        // Skip script, style, and other non-visible elements
        if (
          !["script", "style", "noscript", "meta", "link"].includes(tagName)
        ) {
          if (isElementVisible(childElement)) {
            // Only recurse if this isn't a meaningful tag (which will be processed separately)
            if (!meaningfulTags.has(tagName as MeaningfulTag)) {
              text += getVisibleText(childElement);
            }
          }
        }
      }
    }

    return text.trim();
  };

  const processNode = (node: Node): string => {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent?.trim() || "";
      return text.length > 0 ? text : "";
    }

    if (node.nodeType === Node.ELEMENT_NODE) {
      const element = node as HTMLElement;
      const tag = element.tagName.toLowerCase();

      if (!isElementVisible(element)) {
        return "";
      }

      if (meaningfulTags.has(tag as MeaningfulTag)) {
        logger.debug("Processing tag:", tag);

        const extractors: Record<MeaningfulTag, ExtractorFunction> = {
          a: (el: HTMLElement) => {
            const anchor = el as HTMLAnchorElement;
            return {
              href: anchor.href,
              target: anchor.target,
              title: anchor.title,
            };
          },
          img: (el: HTMLElement) => {
            const img = el as HTMLImageElement;
            return {
              src: img.src,
              alt: img.alt,
              title: img.title,
              width: img.width || img.naturalWidth,
              height: img.height || img.naturalHeight,
            };
          },
          input: (el: HTMLElement) => {
            const input = el as HTMLInputElement;
            return {
              type: input.type,
              name: input.name,
              value: input.value,
              placeholder: input.placeholder,
              required: input.required,
              disabled: input.disabled,
            };
          },
          button: (el: HTMLElement) => {
            const button = el as HTMLButtonElement;
            return {
              type: button.type,
              disabled: button.disabled,
            };
          },
          select: (el: HTMLElement) => {
            const select = el as HTMLSelectElement;
            return {
              name: select.name,
              value: select.value,
              disabled: select.disabled,
            };
          },
          textarea: (el: HTMLElement) => {
            const textarea = el as HTMLTextAreaElement;
            return {
              name: textarea.name,
              placeholder: textarea.placeholder,
              disabled: textarea.disabled,
            };
          },
          iframe: (el: HTMLElement) => {
            const iframe = el as HTMLIFrameElement;
            return {
              src: iframe.src,
              title: iframe.title,
              width: parseInt(iframe.width, 10) || 0,
              height: parseInt(iframe.height, 10) || 0,
            };
          },
          video: (el: HTMLElement) => {
            const video = el as HTMLVideoElement;
            return {
              src: video.src || video.currentSrc,
              autoplay: video.autoplay,
              width: video.width,
              height: video.height,
            };
          },
          audio: (el: HTMLElement) => {
            const audio = el as HTMLAudioElement;
            return {
              src: audio.src || audio.currentSrc,
              autoplay: audio.autoplay,
            };
          },
          form: (el: HTMLElement) => {
            const form = el as HTMLFormElement;
            return {
              action: form.action,
              method: form.method,
              name: form.name,
            };
          },
        };

        // Get extracted properties, filtering out undefined values
        const extractedData = extractors[tag as MeaningfulTag](element);
        const cleanedData = Object.fromEntries(
          Object.entries(extractedData).filter(
            ([, value]) => value !== undefined
          )
        );

        // Build attributes string
        const attributes = Object.entries(cleanedData)
          .map(([key, value]) => `${key}="${escapeHtml(String(value))}"`)
          .join(" ");

        // Get visible text content
        const textContent = getVisibleText(element);

        // Return the reconstructed element
        if (tag === "img" || tag === "input") {
          // Self-closing tags
          const result = `<${tag}${attributes ? " " + attributes : ""}>`;

          logger.debug("Generated self-closing tag:", result);

          return result;
        } else {
          const result = textContent
            ? `<${tag}${
                attributes ? " " + attributes : ""
              }>${textContent}</${tag}>`
            : `<${tag}${attributes ? " " + attributes : ""}></${tag}>`;

          logger.debug("Generated tag with content:", result);

          return result;
        }
      }

      // For non-meaningful elements, process children and wrap in original tag if it has meaningful content
      const childResults: string[] = [];
      for (const child of element.childNodes) {
        const childResult = processNode(child);
        if (childResult) {
          childResults.push(childResult);
        }
      }

      if (childResults.length > 0) {
        const childContent = childResults.join("");

        let result = ``;

        // Only wrap in tag if it adds semantic value
        if (
          [
            "div",
            "span",
            "p",
            "section",
            "article",
            "main",
            "nav",
            "aside",
          ].includes(tag)
        ) {
          result = `<${tag}>${childContent}</${tag}>`;
        } else {
          // For other wrapper tags, just return the content
          result = childContent;
        }

        logger.debug(
          "Generated wrapper tag:",
          tag,
          "with",
          childResults.length,
          "children"
        );

        return result;
      }

      logger.debug("Skipping empty tag:", tag);

      return "";
    }
    return "";
  };

  const escapeHtml = (text: string): string => {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  };

  try {
    const bodyContent = processNode(document.body);

    logger.success("Content extraction completed successfully");

    return bodyContent;
  } catch (error) {
    logger.error("Error during content extraction:", error);
    throw error;
  }
};

export default extractContentWithHTMLTags;
