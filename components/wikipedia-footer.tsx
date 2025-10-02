import type React from "react";
import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { Separator } from "./ui/separator";
import { Badge } from "./ui/badge";
import { Globe, Shield, Users, BookOpen } from "lucide-react";

interface FooterLink {
  label: string;
  href?: string;
}

interface WikipediaFooterProps {
  siteName?: string;
  siteDescription?: string;
  license?: {
    name: string;
    badge: string;
    description: string;
  };
  contributors?: {
    count: number;
    showEditHistory?: boolean;
  };
  lastUpdated?: {
    date: string;
    showRecentChanges?: boolean;
  };
  navigationLinks?: FooterLink[];
  communityLinks?: FooterLink[];
  supportLinks?: FooterLink[];
  copyright?: {
    year: number;
    organization: string;
    badge?: string;
  };
  poweredBy?: Array<{
    name: string;
    url?: string;
  }>;
}

export function WikipediaFooter({
  siteName = "Wikipedia",
  siteDescription = "The free encyclopedia that anyone can edit",
  license = {
    name: "Creative Commons Attribution-ShareAlike License",
    badge: "CC BY-SA 3.0",
    description:
      "This article is available under the Creative Commons Attribution-ShareAlike License",
  },
  contributors = {
    count: 1247,
    showEditHistory: true,
  },
  lastUpdated = {
    date: "15 December 2024, at 14:32 (UTC)",
    showRecentChanges: true,
  },
  navigationLinks = [
    { label: "Main Page", href: "#" },
    { label: "Random Article", href: "#" },
    { label: "Featured Articles", href: "#" },
    { label: "Categories", href: "#" },
  ],
  communityLinks = [
    { label: "Help Center", href: "#" },
    { label: "Community Portal", href: "#" },
    { label: "Recent Changes", href: "#" },
    { label: "Contact Us", href: "#" },
  ],
  supportLinks = [
    { label: "Donate", href: "#" },
    { label: "Privacy Policy", href: "#" },
    { label: "Terms of Use", href: "#" },
    { label: "Disclaimers", href: "#" },
  ],
  copyright = {
    year: 2024,
    organization: "Wikipedia Foundation",
    badge: "Non-profit",
  },
  poweredBy = [{ name: "MediaWiki", url: "#" }],
}: WikipediaFooterProps) {
  return (
    <footer className="bg-muted/30 border-t mt-16">
      <div className="container mx-auto px-4 py-12">
        {/* Article Footer Info */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="grid md:grid-cols-3 gap-6">
              <div>
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <Shield className="h-4 w-4" />
                  Content License
                </h4>
                <p className="text-sm text-muted-foreground mb-2">
                  {license.description}
                </p>
                <Badge variant="outline" className="text-xs">
                  {license.badge}
                </Badge>
              </div>

              <div>
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Contributors
                </h4>
                <p className="text-sm text-muted-foreground mb-2">
                  This page has been edited by{" "}
                  {contributors?.count?.toLocaleString()} contributors
                </p>
                {contributors?.showEditHistory && (
                  <Button variant="outline" size="sm">
                    View Edit History
                  </Button>
                )}
              </div>

              <div>
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <BookOpen className="h-4 w-4" />
                  Last Updated
                </h4>
                <p className="text-sm text-muted-foreground mb-2">
                  This page was last edited on {lastUpdated.date}
                </p>
                {lastUpdated.showRecentChanges && (
                  <Button variant="outline" size="sm">
                    Recent Changes
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Separator className="mb-8" />

        {/* Main Footer */}
        <div className="grid md:grid-cols-4 gap-8 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Globe className="h-6 w-6 text-primary" />
              <span className="font-bold text-lg">{siteName}</span>
            </div>
            <p className="text-sm text-muted-foreground mb-4">
              {siteDescription}
            </p>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Navigation</h4>
            <div className="space-y-2 space-x-2">
              {navigationLinks.map((link, index) => (
                <a
                  key={index}
                  href={link.href || ""}
                  className="justify-start p-0 h-auto text-sm text-slate-900 dark:text-slate-100 hover:text-slate-900 dark:hover:text-slate-100"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Community</h4>
            <div className="space-y-2 space-x-2">
              {communityLinks.map((link, index) => (
                <a
                  key={index}
                  href={link.href || ""}
                  className="justify-start p-0 h-auto text-sm text-slate-900 dark:text-slate-100 hover:text-slate-900 dark:hover:text-slate-100"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Support</h4>
            <div className="space-y-2 space-x-2">
              {supportLinks.map((link, index) => (
                <a
                  key={index}
                  href={link.href || ""}
                  className="justify-start p-0 h-auto text-sm text-slate-900 dark:text-slate-100 hover:text-slate-900 dark:hover:text-slate-100"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </div>
        </div>

        <Separator className="mb-6" />

        {/* Bottom Footer */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-4">
            <span>
              © {copyright.year} {copyright.organization}
            </span>
            {copyright.badge && (
              <Badge variant="outline" className="text-xs">
                {copyright.badge}
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-4">
            {poweredBy.map((item, index) => (
              <span key={index}>
                {index > 0 && <span className="mr-4">•</span>}
                Powered by {item.name}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
