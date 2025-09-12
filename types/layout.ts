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

export interface LayoutContentScriptMessage {
  action: string;
  layoutId: string;
}

export interface LayoutManager {
  mount(layoutId: string): Promise<{ success: boolean; message: string | null }>;
  unmount(layoutId: string): { success: boolean; message: string | null };
  isMounted(layoutId: string): boolean;
  getCurrentLayout(): string | null;
}
