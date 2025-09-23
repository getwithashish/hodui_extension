import { LayoutContentScriptMessage, LayoutMountResult } from "@/types/layout";

export type MountResult = LayoutMountResult | null;

export type ContentScriptMessage = LayoutContentScriptMessage | null;

export enum MessageType {
  LAYOUT = "LAYOUT_MESSAGE",
  GEN_LAYOUT = "GENERATIVE_LAYOUT_MESSAGE",
  ANIMATE_ELEMENTS = "ANIMATE_ELEMENTS_MESSAGE",
  ANIMATE_ELEMENTS_BACK = "ANIMATE_ELEMENTS_BACK_MESSAGE",
}

export enum Environments {
  PROD = "production",
  STAGE = "stage",
  DEV = "development",
  TEST = "test",
}
