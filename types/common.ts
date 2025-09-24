import {
  AnimationContentScriptMessage,
  AnimationMessageType,
} from "@/types/animation";
import {
  LayoutContentScriptMessage,
  LayoutMessageType,
  LayoutMountResult,
} from "@/types/layout";

export type MountResult = LayoutMountResult | null;

export type MessageType = LayoutMessageType | AnimationMessageType;

export type ContentScriptMessage =
  | LayoutContentScriptMessage
  | AnimationContentScriptMessage;

export enum Environments {
  PROD = "production",
  STAGE = "stage",
  DEV = "development",
  TEST = "test",
}

export enum StorageKey {
  THEME = "hodui-theme",
}
