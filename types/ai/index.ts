import { ZodType } from "zod";
import { HoduiDeepPartial } from "@/types/ai/common";

export interface AISession {
  componentId: string;
  componentData: HoduiDeepPartial<unknown>;
  isComponentLoading: boolean;
  componentDataError?: Error;
}

export type AISessionComponentProps = {
  componentId: string;
  componentSchema: ZodType;
  sourceData: string;
  onComponentDataUpdate: (session: AISession) => void;
};

export interface BackgroundAIContextType {
  startGeneration: (
    layoutId: string,
    schema: ZodType,
    htmlData: string
  ) => void;
  getSession: (layoutId: string) => AISession | null;
  subscribeToSession: (
    layoutId: string,
    callback: (session: AISession) => void
  ) => () => void;
  clearSession: (layoutId: string) => void;
}
