import { BackgroundAIContext } from "@/services/layout/background-ai-provider";
import { useContext } from "react";

export const useBackgroundAI = () => {
  const context = useContext(BackgroundAIContext);
  if (!context) {
    throw new Error("useBackgroundAI must be used within BackgroundAIProvider");
  }
  return context;
};
