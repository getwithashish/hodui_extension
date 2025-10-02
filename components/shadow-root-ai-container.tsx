import React, { useEffect } from "react";
import { useBackgroundAI } from "@/hooks/use-ai";
import { ShadowRootAIContainerProps } from "@/types/layout";

export const ShadowRootAIContainer: React.FC<ShadowRootAIContainerProps> = ({
  onAIReady,
}) => {
  const aiInterface = useBackgroundAI();

  useEffect(() => {
    // Pass the AI interface up to the manager
    onAIReady(aiInterface);
  }, [aiInterface, onAIReady]);

  // This component is invisible but keeps the AI provider alive
  return <div style={{ display: "none" }} />;
};
