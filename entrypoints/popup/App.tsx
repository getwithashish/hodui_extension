import React from "react";

import ParticleButton from "@/components/kokonutui/particle-button";
import {
  ThemeToggleButton,
  useThemeTransition,
} from "@/components/ui/theme-toggle-button";
import { useExtensionTheme } from "@/hooks/use-theme";
import { useActiveTabMessenger } from "@/hooks/use-active-tab-messenger";
import { useState } from "react";
import logger from "@/lib/loggers";
import { LayoutAction } from "@/types/layout";
import { MessageType } from "@/types/common";
import "./App.css";

function App() {
  const { theme, toggleTheme } = useExtensionTheme();
  const { startTransition } = useThemeTransition();
  const [isMounted, setIsMounted] = useState(false);
  const { sendMessage } = useActiveTabMessenger();

  const handleThemeToggle = () => {
    startTransition(() => {
      toggleTheme();
    });
  };

  const handleComponentButtonClick = async () => {
    try {
      const success = await sendMessage({
        type: MessageType.LAYOUT,
        action: LayoutAction.MOUNT,
        layoutId: "kokonut",
      });

      if (success) {
        setIsMounted(true);
      }
    } catch (error) {
      logger.error("Failed to mount component:", error);
    }
  };

  const handleGenerationButtonClick = async () => {
    try {
      const success = await sendMessage({
        type: MessageType.GEN_LAYOUT,
        action: LayoutAction.MOUNT,
        layoutId: "kokonut",
      });

      if (success) {
        setIsMounted(true);
      }
    } catch (error) {
      logger.error("Failed to mount component:", error);
    }
  };

  const handleAnimationButtonClick = async () => {
    try {
      const success = await sendMessage({
        type: MessageType.ANIMATE_ELEMENTS,
        action: LayoutAction.MOUNT,
        layoutId: "kokonut",
      });

      if (success) {
        setIsMounted(true);
      }
    } catch (error) {
      logger.error("Failed to mount component:", error);
    }
  };

  const handleAnimationResetButtonClick = async () => {
    try {
      const success = await sendMessage({
        type: MessageType.ANIMATE_ELEMENTS_BACK,
        action: LayoutAction.MOUNT,
        layoutId: "kokonut",
      });

      if (success) {
        setIsMounted(true);
      }
    } catch (error) {
      logger.error("Failed to mount component:", error);
    }
  };

  return (
    <>
      <div>
        <ThemeToggleButton
          theme={theme}
          onClick={handleThemeToggle}
          variant="polygon"
        />
      </div>

      <ParticleButton onClick={handleComponentButtonClick}>
        {isMounted ? "Component Mounted" : "Mount Component"}
      </ParticleButton>

      <ParticleButton onClick={handleGenerationButtonClick}>
        {isMounted ? "Generated" : "Generate"}
      </ParticleButton>

      <ParticleButton onClick={handleAnimationButtonClick}>
        Animate
      </ParticleButton>

      <ParticleButton onClick={handleAnimationResetButtonClick}>
        Animate Back
      </ParticleButton>

      <p className="read-the-docs">&copy; 2025 YAHodu. All rights reserved.</p>
    </>
  );
}

export default App;
