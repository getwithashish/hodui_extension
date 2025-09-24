export interface LayoutConfig {
  id: string;
  component: React.ComponentType;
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

export interface LayoutManager {
  mount(
    layoutId: string
  ): Promise<{ success: boolean; message: string | null }>;
  unmount(layoutId: string): { success: boolean; message: string | null };
  isMounted(layoutId: string): boolean;
  getCurrentLayout(): string | null;
}
