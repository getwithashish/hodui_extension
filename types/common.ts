import { LayoutContentScriptMessage, LayoutMountResult } from "@/types/layout";

export type MountResult = LayoutMountResult | null;

export type ContentScriptMessage = LayoutContentScriptMessage | null;

export enum MessageType {
  LAYOUT = "LAYOUT_MESSAGE",
  GEN_LAYOUT = "GENERATIVE_LAYOUT_MESSAGE",
}
