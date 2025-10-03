import {
  LayoutContentScriptMessage,
  LayoutMessageType,
  LayoutMountResult,
} from "@/types/layout";

export type MountResult = LayoutMountResult | null;

export type MessageType = LayoutMessageType;

export type ContentScriptMessage = LayoutContentScriptMessage;

export enum Environments {
  PROD = "production",
  STAGE = "stage",
  DEV = "development",
  TEST = "test",
}

export enum StorageKey {
  THEME = "hodui-theme",
}
