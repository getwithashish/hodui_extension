import React from "react";

import { ShadowRootAIManager } from "@/services/layout/shadow-root-ai-manager";
import { BackgroundAIContextType } from "@/types/ai";
import { HoduiDeepPartial } from "@/types/ai/common";
import { ZodType } from "zod";

export type ComponentType<T = HoduiDeepPartial<unknown>> = React.ComponentType<{
  componentData: T;
  isComponentDataLoading: boolean;
}>;

export interface LayoutConfig<T = HoduiDeepPartial<unknown>> {
  id: string;
  component: ComponentType<T>;
  layoutSchema: ZodType;
  mountPoint: string;
  position: {
    top?: number;
    right?: number;
    bottom?: number;
    left?: number;
  };
  size?: {
    width?: number;
    height?: number;
  };
  allowedDomains?: string[];
}

export interface LayoutComponentWrapperProps<T = HoduiDeepPartial<unknown>> {
  layoutId: string;
  layoutComponent: ComponentType<T>;
  layoutSchema: ZodType;
  shadowRootAIManager: ShadowRootAIManager;
}

export interface ShadowRootAIContainerProps {
  onAIReady: (aiInterface: BackgroundAIContextType) => void;
}

export interface LayoutMountResult {
  success: boolean;
  message: string | null;
  layoutId?: string;
}

export enum LayoutAction {
  MOUNT = "MOUNT_LAYOUT",
  UNMOUNT = "UNMOUNT_LAYOUT",
  TOGGLE = "TOGGLE_LAYOUT",
  SWITCH = "SWITCH_LAYOUT",
  GET_CURRENT = "GET_CURRENT_LAYOUT",
}

export enum LayoutMessageType {
  LAYOUT = "LAYOUT_MESSAGE",
  GEN_LAYOUT = "GENERATIVE_LAYOUT_MESSAGE",
}

export interface LayoutContentScriptMessage {
  type: LayoutMessageType;
  action: LayoutAction;
  layoutId: string;
}

export interface LayoutManagerInterface {
  mount(
    layoutId: string
  ): Promise<{ success: boolean; message: string | null }>;
  unmount(layoutId: string): { success: boolean; message: string | null };
  isMounted(layoutId: string): boolean;
  getCurrentLayout(): string | null;
}

export enum HtmlElementIDs {
  WEBPAGE_SHADOW_AI_MANAGER_ID = "hodui-ai-manager",
  WEBPAGE_SHADOW_AI_ROOT_ID = "hodui-ai-root",
}
