"use client";

import { useActiveTabMessenger } from "@/hooks/use-active-tab-messenger";
import { Theme, ThemeContextValue } from "@/types/theme";
import { StorageKey } from "@/types/common";
import React, { createContext, useEffect, useState } from "react";
import { ExtensionStorage } from "@/lib/extension-storage";

export const ThemeContext = createContext<ThemeContextValue | undefined>(
  undefined
);

export const ThemeProvider = ({
  children,
  defaultTheme = "dark",
}: {
  children: React.ReactNode;
  defaultTheme?: Theme;
}) => {
  const [theme, setThemeState] = useState<Theme>(defaultTheme);
  const { sendMessage } = useActiveTabMessenger();

  // Load from extension storage on first mount
  useEffect(() => {
    const loadTheme = async () => {
      const saved = await ExtensionStorage.getWithDefault(
        StorageKey.THEME,
        defaultTheme
      );
      setThemeState(saved);
    };

    loadTheme();

    // Listen for theme changes from other extension contexts
    const cleanup = ExtensionStorage.onChange<Theme>(
      StorageKey.THEME,
      (changes) => {
        if (changes[StorageKey.THEME]?.newValue) {
          setThemeState(changes[StorageKey.THEME].newValue);
        }
      }
    );

    return cleanup;
  }, [defaultTheme]);

  // Apply theme to <html> and send message to content script
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("light", "dark");
    root.classList.add(theme);
  }, [theme, sendMessage]);

  const setTheme = async (t: Theme) => {
    setThemeState(t);
    await ExtensionStorage.set(StorageKey.THEME, t);
  };

  const toggleTheme = async () => {
    const newTheme = theme === "dark" ? "light" : "dark";
    setThemeState(newTheme);
    await ExtensionStorage.set(StorageKey.THEME, newTheme);
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};
