"use client";

import type React from "react";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Separator } from "./ui/separator";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "./ui/accordion";
import { Alert, AlertDescription } from "./ui/alert";
import { Progress } from "./ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import {
  BookOpen,
  Calendar,
  MapPin,
  Users,
  ExternalLink,
  ChevronRight,
  Info,
} from "lucide-react";

interface TableOfContentsItem {
  id: string;
  title: string;
  level: number;
}

interface InfoBoxItem {
  icon?: React.ReactNode;
  label: string;
  value: string | React.ReactNode;
}

interface Reference {
  id: number;
  title: string;
  author: string;
  year: string;
  url?: string;
}

interface ContentSection {
  id: string;
  title: string;
  content?: React.ReactNode;
  type?: "default" | "accordion" | "tabs";
  accordionItems?: Array<{
    value: string;
    title: string;
    content: React.ReactNode;
  }>;
  tabItems?: Array<{
    value: string;
    label: string;
    content: React.ReactNode;
  }>;
}

interface WikipediaContentProps {
  title?: string;
  subtitle?: string;
  badges?: (string | undefined)[];
  disambiguation?: {
    show: boolean;
    text: string;
    link?: string;
  };
  tableOfContents?: TableOfContentsItem[];
  sections?: ContentSection[];
  infoBox?: {
    title: string;
    image?: {
      src?: string;
      alt?: string;
      placeholder?: React.ReactNode;
    };
    items: InfoBoxItem[];
    relatedTopics?: string[];
  };
  references?: Reference[];
}

export function WikipediaContent({
  title = "Through the Looking-Glass, and What Alice Found There",
  subtitle = "From Wikipedia, the free encyclopedia",
  badges = ["Literature", "Children's Fiction", "Lewis Carroll"],
  disambiguation = {
    show: true,
    text: "For other uses, see Through the Looking Glass (disambiguation).",
    link: "#",
  },
  tableOfContents = [
    { id: "background", title: "Background and first publication", level: 1 },
    { id: "illustrations", title: "Illustrations", level: 2 },
    { id: "wasp-wig", title: "The Wasp in a Wig", level: 2 },
    { id: "publication", title: "Publication", level: 2 },
    { id: "characters", title: "Characters", level: 1 },
    { id: "plot", title: "Plot", level: 1 },
    { id: "themes", title: "Themes and analysis", level: 1 },
    { id: "adaptations", title: "Adaptations", level: 1 },
    { id: "legacy", title: "Legacy and influence", level: 1 },
    { id: "references", title: "References", level: 1 },
  ],
  sections = [
    {
      id: "background",
      title: "Background and first publication",
      content: (
        <div className="prose prose-gray max-w-none">
          <p className="text-lg leading-relaxed">
            <strong>
              Through the Looking-Glass, and What Alice Found There
            </strong>{" "}
            is a novel published in December 1871 by Lewis Carroll, the pen name
            of Charles Lutwidge Dodgson, a mathematics lecturer at Christ
            Church, Oxford. It is the sequel to his Alice&#39;s Adventures in
            Wonderland (1865), in which many of the characters were
            anthropomorphic playing cards.
          </p>
          <p className="leading-relaxed">
            In this second novel the theme is chess. As in the earlier book, the
            central figure, Alice, enters a fantastical world, this time by
            climbing through a large looking-glass (a mirror) into a world that
            she can see beyond it. There she finds that, just as in a
            reflection, things are reversed, including logic (for example,
            running helps one remain stationary, walking away from something
            brings one towards it, chessmen are alive and nursery-rhyme
            characters are real).
          </p>
          <p className="leading-relaxed">
            Among the characters Alice meets are the severe Red Queen, the
            gentle and flustered White Queen, the quarrelsome twins Tweedledum
            and Tweedledee, the rude and opinionated Humpty Dumpty, and the
            kindly but impractical White Knight. Eventually, as in the earlier
            book, after a succession of strange adventures, Alice wakes and
            realises she has been dreaming.
          </p>
        </div>
      ),
    },
    {
      id: "characters",
      title: "Characters",
      type: "accordion",
      accordionItems: [
        {
          value: "white-pieces",
          title: "White Pieces",
          content: (
            <div className="prose prose-gray max-w-none">
              <p>
                The White pieces in the chess game include the White Queen,
                White King, White Knight, and various pawns representing
                different characters Alice encounters.
              </p>
            </div>
          ),
        },
        {
          value: "red-pieces",
          title: "Red Pieces",
          content: (
            <div className="prose prose-gray max-w-none">
              <p>
                The Red pieces include the formidable Red Queen, Red King, and
                their associated characters who challenge Alice throughout her
                journey.
              </p>
            </div>
          ),
        },
        {
          value: "other-characters",
          title: "Other Characters",
          content: (
            <div className="prose prose-gray max-w-none">
              <p>
                Various nursery rhyme characters and fantastical beings populate
                the Looking-Glass world, including Humpty Dumpty, Tweedledum and
                Tweedledee, and the Jabberwocky.
              </p>
            </div>
          ),
        },
      ],
    },
    {
      id: "themes",
      title: "Themes and Analysis",
      type: "tabs",
      tabItems: [
        {
          value: "chess",
          label: "Chess Symbolism",
          content: (
            <div className="space-y-4">
              <p className="leading-relaxed">
                The entire narrative is structured as a chess game, with Alice
                beginning as a pawn and eventually becoming a queen. This
                progression represents her journey from childhood to maturity.
              </p>
              <div className="p-4 border rounded-lg">
                <h4 className="font-semibold mb-2">Chess Progress</h4>
                <Progress value={75} className="mb-2" />
                <p className="text-sm text-muted-foreground">
                  Alice&#39;s advancement through the chess board
                </p>
              </div>
            </div>
          ),
        },
        {
          value: "mirrors",
          label: "Mirror Logic",
          content: (
            <div className="space-y-4">
              <p className="leading-relaxed">
                The looking-glass world operates on reversed logic, where
                everything is backwards or inverted, reflecting Carroll&#39;s
                interest in mathematical and logical paradoxes.
              </p>
            </div>
          ),
        },
        {
          value: "language",
          label: "Language Play",
          content: (
            <div className="space-y-4">
              <p className="leading-relaxed">
                Carroll introduces concepts like &ldquo;portmanteau words&rdquo;
                and nonsense poetry, most famously in &ldquo;Jabberwocky,&rdquo;
                demonstrating his fascination with language and meaning.
              </p>
            </div>
          ),
        },
      ],
    },
  ],
  infoBox = {
    title: "Through the Looking-Glass, and What Alice Found There",
    image: {
      alt: "Alice passes through the looking-glass",
      placeholder: (
        <div className="w-full h-48 bg-gradient-to-br from-secondary/20 to-accent/20 rounded-lg flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center mx-auto mb-2">
              <BookOpen className="h-8 w-8 text-secondary-foreground" />
            </div>
            <p className="text-sm text-muted-foreground">
              Alice entering the looking-glass
            </p>
          </div>
        </div>
      ),
    },
    items: [
      {
        icon: <Users className="h-4 w-4 mt-1 text-muted-foreground" />,
        label: "Author",
        value: "Lewis Carroll",
      },
      {
        icon: <Users className="h-4 w-4 mt-1 text-muted-foreground" />,
        label: "Illustrator",
        value: "John Tenniel",
      },
      {
        icon: <BookOpen className="h-4 w-4 mt-1 text-muted-foreground" />,
        label: "Genre",
        value: "Children's fiction",
      },
      {
        icon: <Calendar className="h-4 w-4 mt-1 text-muted-foreground" />,
        label: "Publication date",
        value: "December 1871",
      },
      {
        icon: <MapPin className="h-4 w-4 mt-1 text-muted-foreground" />,
        label: "Publication place",
        value: "London",
      },
      {
        icon: <BookOpen className="h-4 w-4 mt-1 text-muted-foreground" />,
        label: "Publisher",
        value: "Macmillan & Co",
      },
      {
        icon: <BookOpen className="h-4 w-4 mt-1 text-muted-foreground" />,
        label: "Preceded by",
        value: "Alice's Adventures in Wonderland",
      },
    ],
    relatedTopics: [
      "Lewis Carroll",
      "Alice in Wonderland",
      "Victorian Literature",
      "Children's Books",
      "Chess",
      "Nonsense Literature",
    ],
  },
  references = [
    {
      id: 1,
      title: "The Annotated Alice: The Definitive Edition",
      author: "Gardner, Martin",
      year: "2000",
      url: "#",
    },
    {
      id: 2,
      title: "Lewis Carroll: A Biography",
      author: "Cohen, Morton N.",
      year: "1995",
      url: "#",
    },
    {
      id: 3,
      title: "Alice's Adventures in Wonderland and Through the Looking-Glass",
      author: "Carroll, Lewis",
      year: "1871",
      url: "#",
    },
    {
      id: 4,
      title: "The Philosophy of Lewis Carroll",
      author: "Holquist, Michael",
      year: "2009",
      url: "#",
    },
  ],
}: WikipediaContentProps) {
  const [activeSection, setActiveSection] = useState(
    tableOfContents[0]?.id || ""
  );

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Table of Contents Sidebar */}
        <div className="lg:col-span-1">
          <Card className="sticky top-24">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <BookOpen className="h-5 w-5" />
                Contents
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {tableOfContents.map((item, index) => (
                <Button
                  key={index}
                  variant={activeSection === item.id ? "secondary" : "ghost"}
                  className={`w-full justify-start text-sm ${
                    item.level === 2 ? "ml-4" : ""
                  } ${
                    activeSection === item.id
                      ? ""
                      : "!text-gray-900 dark:!text-gray-100 hover:!text-gray-900 dark:hover:!text-gray-100 hover:bg-accent/50"
                  }`}
                  style={
                    activeSection === item.id
                      ? {}
                      : { color: "var(--foreground)" }
                  }
                  onClick={() => setActiveSection(item.id)}
                >
                  {item.level === 2 && (
                    <ChevronRight className="h-3 w-3 mr-1" />
                  )}
                  {item.title}
                </Button>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          {/* Article Header */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>{subtitle}</span>
            </div>
            <h1 className="text-4xl font-bold text-balance">{title}</h1>
            <div className="flex flex-wrap gap-2">
              {badges.map((badge, index) => (
                <Badge key={index} variant="outline">
                  {badge}
                </Badge>
              ))}
            </div>
          </div>

          {disambiguation.show && (
            <Alert>
              <Info className="h-4 w-4" />
              <AlertDescription>{disambiguation.text}</AlertDescription>
            </Alert>
          )}

          {/* Dynamic Sections */}
          {sections.map((section, index) => (
            <Card key={index} id={section.id}>
              <CardHeader>
                <CardTitle>{section.title}</CardTitle>
              </CardHeader>
              <CardContent>
                {section.type === "accordion" && section.accordionItems ? (
                  <Accordion type="single" collapsible className="w-full">
                    {section.accordionItems.map((item, index) => (
                      <AccordionItem key={index} value={item.value}>
                        <AccordionTrigger>{item.title}</AccordionTrigger>
                        <AccordionContent>{item.content}</AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                ) : section.type === "tabs" && section.tabItems ? (
                  <Tabs
                    defaultValue={section.tabItems[0]?.value}
                    className="w-full"
                  >
                    <TabsList className="grid w-full grid-cols-3">
                      {section.tabItems.map((tab, index) => (
                        <TabsTrigger key={index} value={tab.value}>
                          {tab.label}
                        </TabsTrigger>
                      ))}
                    </TabsList>
                    {section.tabItems.map((tab, index) => (
                      <TabsContent key={index} value={tab.value}>
                        {tab.content}
                      </TabsContent>
                    ))}
                  </Tabs>
                ) : (
                  section.content
                )}
              </CardContent>
            </Card>
          ))}

          {/* References Table */}
          {references && references.length > 0 && (
            <Card id="references">
              <CardHeader>
                <CardTitle>References</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12">#</TableHead>
                      <TableHead>Source</TableHead>
                      <TableHead>Author</TableHead>
                      <TableHead>Year</TableHead>
                      <TableHead className="w-12"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {references.map((ref, index) => (
                      <TableRow key={index}>
                        <TableCell>{ref.id}</TableCell>
                        <TableCell>{ref.title}</TableCell>
                        <TableCell>{ref.author}</TableCell>
                        <TableCell>{ref.year}</TableCell>
                        <TableCell>
                          {ref.url && (
                            <Button variant="ghost" size="icon">
                              <ExternalLink className="h-4 w-4" />
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Info Box Sidebar */}
        <div className="lg:col-span-1">
          <Card className="sticky top-24">
            <CardHeader className="pb-4">
              {infoBox.image?.placeholder}
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-semibold mb-3">{infoBox.title}</h3>
                <Separator className="mb-3" />
              </div>

              <div className="space-y-3">
                {infoBox?.items?.map((item, index) => (
                  <div key={index} className="flex items-start gap-3">
                    {item.icon}
                    <div>
                      <p className="text-sm font-medium">{item.label}</p>
                      <div className="text-sm text-muted-foreground">
                        {typeof item.value === "object"
                          ? JSON.stringify(item.value)
                          : item.value}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {infoBox.relatedTopics && infoBox.relatedTopics.length > 0 && (
                <>
                  <Separator />
                  <div>
                    <h4 className="font-medium mb-2">Related Topics</h4>
                    <div className="flex flex-wrap gap-1">
                      {infoBox.relatedTopics.map((topic, index) => (
                        <Badge
                          key={index}
                          variant="outline"
                          className="text-xs"
                        >
                          {topic}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
