export type ThemeChangeCallback = (theme: Theme) => void;

export type Theme = "light" | "dark";

export interface ThemeContextValue {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}

export interface ThemeTransitionConfig {
  animationName: string;
  fromClipPath: string;
  toClipPath: string;
}
