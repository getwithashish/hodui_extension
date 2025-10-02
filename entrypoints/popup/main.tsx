import React from "react";

import { ThemeProvider } from "#imports";
import "@/assets/tailwind.css";
import App from "@/entrypoints/popup/App.tsx";
import "@/entrypoints/popup/style.css";
import { StorageKey } from "@/types/common";
import ReactDOM from "react-dom/client";
import { ExtensionStorage } from "@/lib/extension-storage";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ThemeProvider
      defaultTheme={await ExtensionStorage.getWithDefault(
        StorageKey.THEME,
        "dark"
      )}
    >
      <App />
    </ThemeProvider>
  </React.StrictMode>
);
