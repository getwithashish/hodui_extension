"use client";

import React from "react";

import { WikipediaContent } from "@/components/wikipedia-content";
import { WikipediaFooter } from "@/components/wikipedia-footer";
import { WikipediaHeader } from "@/components/wikipedia-header";
import wikipediaPageSchema from "@/components/wikipedia-schema";

import { ComponentType } from "@/types/layout";
import { HoduiDeepPartial } from "@/types/ai/common";

const WikipediaLayout: ComponentType<
  HoduiDeepPartial<typeof wikipediaPageSchema>
> = ({
  componentData: layoutData,
  // isComponentDataLoading: isLayoutDataLoading,
}: {
  componentData: HoduiDeepPartial<typeof wikipediaPageSchema>;
  // isComponentDataLoading: boolean;
}) => {
  return (
    <div className="min-h-screen bg-background">
      <WikipediaHeader />
      <WikipediaContent {...(layoutData?.content as object)} />
      <WikipediaFooter {...(layoutData?.footer as object)} />
    </div>
  );
};

export default WikipediaLayout;
