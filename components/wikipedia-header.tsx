"use client";

import type React from "react";

import { Globe } from "lucide-react";

interface WikipediaHeaderProps {
  siteName?: string;
  siteTagline?: string;
}

export function WikipediaHeader({
  siteName = "Wikipedia",
  siteTagline = "The Free Encyclopedia",
}: WikipediaHeaderProps) {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between px-4">
        {/* Logo and Navigation */}
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <Globe className="h-8 w-8 text-primary" />
            <div className="flex flex-col">
              <span className="text-xl font-bold">{siteName}</span>
              {siteTagline && (
                <span className="text-xs text-muted-foreground hidden sm:block">
                  {siteTagline}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
