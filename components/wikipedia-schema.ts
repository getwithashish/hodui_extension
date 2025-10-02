import { z } from "zod";

const tableOfContentsItemSchema = z.object({
  id: z
    .string()
    .describe(
      "Unique identifier for the table of contents item, used for navigation anchoring"
    ),
  title: z.string().describe("Display title of the section or subsection"),
  level: z
    .number()
    .describe(
      "Hierarchical level of the heading (1 for main sections, 2 for subsections, etc.)"
    ),
});

const infoBoxItemSchema = z.object({
  icon: z
    .any()
    .optional()
    .describe("Optional React icon component to display next to the label"),
  label: z
    .string()
    .describe(
      "Display label for the information field (e.g., 'Author', 'Publication date')"
    ),
  value: z
    .union([z.string(), z.any()])
    .describe("The actual value or content for this information field"),
});

const referenceSchema = z.object({
  id: z.number().describe("Unique numerical identifier for the reference"),
  title: z.string().describe("Title of the referenced work, book, or article"),
  author: z.string().describe("Author(s) of the referenced work"),
  year: z.string().describe("Publication year of the referenced work"),
  url: z
    .string()
    .optional()
    .describe("Optional URL link to the referenced work"),
});

const contentSectionSchema = z.discriminatedUnion("type", [
  z.object({
    id: z
      .string()
      .describe(
        "Unique identifier for the content section, used for navigation and anchoring"
      ),
    title: z.string().describe("Display title for the content section"),
    type: z
      .literal("default")
      .describe(
        "Use this type if you want to show the content in regular section"
      ),
    content: z
      .string()
      .describe("Content for the corresponding section as text"),
  }),
  z.object({
    id: z
      .string()
      .describe(
        "Unique identifier for the content section, used for navigation and anchoring"
      ),
    title: z.string().describe("Display title for the content section"),
    type: z
      .literal("accordion")
      .describe(
        "Use this type if you want to show the content in accordion section"
      ),
    accordionItems: z
      .array(
        z.object({
          value: z
            .string()
            .describe("Unique identifier for the accordion item"),
          title: z
            .string()
            .describe("Display title for the accordion item header"),
          content: z
            .any()
            .describe("Content to display when accordion item is expanded"),
        })
      )
      .describe("Array of accordion items"),
  }),
  z.object({
    id: z
      .string()
      .describe(
        "Unique identifier for the content section, used for navigation and anchoring"
      ),
    title: z.string().describe("Display title for the content section"),
    type: z
      .literal("tabs")
      .describe(
        "Use this type if you want to show the content in tabbed interface section"
      ),
    tabItems: z
      .array(
        z.object({
          value: z.string().describe("Unique identifier for the tab"),
          label: z.string().describe("Display label for the tab button"),
          content: z.any().describe("Content to display when tab is active"),
        })
      )
      .describe("Array of tab items"),
  }),
]);

const footerLinkSchema = z.object({
  label: z.string().describe("Display text for the footer link"),
  href: z
    .string()
    .optional()
    .describe(
      "URL destination for the link (optional for non-clickable items)"
    ),
});

const wikipediaContentSchema = z.object({
  title: z.string().describe("Main title of the Wikipedia article"),
  subtitle: z
    .string()
    .optional()
    .describe(
      "Subtitle text, typically 'From Wikipedia, the free encyclopedia'"
    ),
  badges: z
    .array(z.string())
    .optional()
    .describe(
      "Array of category badges to display below the title (e.g., ['Literature', 'Fiction'])"
    ),
  disambiguation: z
    .object({
      show: z
        .boolean()
        .describe("Whether to display the disambiguation notice"),
      text: z.string().describe("Disambiguation text to display"),
      link: z
        .string()
        .optional()
        .describe("Optional link for the disambiguation notice"),
    })
    .optional()
    .describe(
      "Disambiguation notice configuration for articles with similar names"
    ),
  tableOfContents: z
    .array(tableOfContentsItemSchema)
    .describe("Array of table of contents items for navigation"),
  sections: z
    .array(contentSectionSchema)
    .describe(
      "Main content sections of the article. These are the contents which the user actually reads. Decide on the type in which the content should be shown."
    ),
  infoBox: z
    .object({
      title: z
        .string()
        .describe(
          "Title for the information box (usually same as article title)"
        ),
      image: z
        .object({
          src: z.string().optional().describe("Source URL for the main image"),
          alt: z.string().optional().describe("Alt text for the main image"),
          placeholder: z
            .any()
            .optional()
            .describe("React component to show when no image is available"),
        })
        .optional()
        .describe("Main image configuration for the info box"),
      items: z
        .array(infoBoxItemSchema)
        .describe(
          "Array of key-value information items (author, date, genre, etc.)"
        ),
      relatedTopics: z
        .array(z.string())
        .optional()
        .describe("Array of related topic links to display in the info box"),
    })
    .optional()
    .describe("Information box with key facts about the article subject"),
  references: z
    .array(referenceSchema)
    .optional()
    .describe("Array of references and citations used in the article"),
});

const wikipediaFooterSchema = z.object({
  siteName: z
    .string()
    .optional()
    .describe("Name of the site (e.g., 'Wikipedia')"),
  siteDescription: z
    .string()
    .optional()
    .describe("Brief description of the site's purpose"),
  license: z
    .object({
      name: z.string().describe("Full name of the content license"),
      badge: z
        .string()
        .describe("Short license identifier (e.g., 'CC BY-SA 3.0')"),
      description: z
        .string()
        .describe("Detailed description of the license terms"),
    })
    .optional()
    .describe("Content license information"),
  contributors: z
    .object({
      count: z
        .number()
        .describe("Number of contributors who have edited this article"),
      showEditHistory: z
        .boolean()
        .optional()
        .describe("Whether to show a link to edit history"),
    })
    .optional()
    .describe("Contributor information and edit history"),
  lastUpdated: z
    .object({
      date: z
        .string()
        .describe(
          "Date and time of last update (e.g., '15 December 2024, at 14:32 (UTC)')"
        ),
      showRecentChanges: z
        .boolean()
        .optional()
        .describe("Whether to show a link to recent changes"),
    })
    .optional()
    .describe("Last updated information"),
  navigationLinks: z
    .array(footerLinkSchema)
    .optional()
    .describe("Primary navigation links in footer"),
  communityLinks: z
    .array(footerLinkSchema)
    .optional()
    .describe("Community-related links in footer"),
  supportLinks: z
    .array(footerLinkSchema)
    .optional()
    .describe("Support and policy links in footer"),
  copyright: z
    .object({
      year: z.number().describe("Copyright year"),
      organization: z.string().describe("Organization holding the copyright"),
      badge: z
        .string()
        .optional()
        .describe("Optional badge text (e.g., 'Non-profit')"),
    })
    .optional()
    .describe("Copyright information"),
  poweredBy: z
    .array(
      z.object({
        name: z.string().describe("Name of the technology or platform"),
        url: z
          .string()
          .optional()
          .describe("Optional URL to the technology's website"),
      })
    )
    .optional()
    .describe("Array of technologies powering the site"),
});

const wikipediaPageSchema = z.object({
  content: wikipediaContentSchema.describe(
    "Main content of the Wikipedia article"
  ),
  footer: wikipediaFooterSchema.describe(
    "Footer information for the Wikipedia page"
  ),
});

// Export schemas
export {
  tableOfContentsItemSchema,
  infoBoxItemSchema,
  referenceSchema,
  contentSectionSchema,
  footerLinkSchema,
  wikipediaContentSchema,
  wikipediaFooterSchema,
  wikipediaPageSchema,
};

// Main schema for complete Wikipedia page structure
export default wikipediaPageSchema;
