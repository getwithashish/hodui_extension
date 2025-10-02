import logger from "@/lib/loggers";
import { HoduiDeepPartial } from "@/types/ai/common";
import { LayoutComponentWrapperProps } from "@/types/layout";
import React, { useEffect, useState } from "react";

export const LayoutComponentWrapper: React.FC<LayoutComponentWrapperProps> = ({
  layoutId,
  layoutComponent: LayoutComponent,
  layoutSchema,
  shadowRootAIManager,
}) => {
  const [layoutData, setLayoutData] = useState<
    HoduiDeepPartial<typeof layoutSchema>
  >({});
  const [isLayoutDataLoading, setIsLayoutDataLoading] = useState(true);
  const [error, setError] = useState<Error | undefined>();

  useEffect(() => {
    logger.debug(
      `LayoutComponentWrapper mounting for ${layoutId} with schema: ${layoutSchema}`
    );

    const aiInterface = shadowRootAIManager.getAIInterface();

    if (!aiInterface) {
      logger.warn("AI interface not available yet");
      return;
    }

    // Get current session data
    const currentSession = aiInterface.getSession(layoutId);
    if (currentSession) {
      setLayoutData(currentSession.componentData);
      setIsLayoutDataLoading(currentSession.isComponentLoading);
      setError(currentSession.componentDataError);
    }

    // Subscribe to updates from shadow root AI
    const unsubscribe = aiInterface.subscribeToSession(layoutId, (session) => {
      logger.debug(`Session update for ${layoutId}`, session);
      setLayoutData(session.componentData);
      setIsLayoutDataLoading(session.isComponentLoading);
      setError(session.componentDataError);
    });

    return () => {
      unsubscribe();
    };
  }, [layoutId, shadowRootAIManager]);

  return (
    <div className="min-h-screen bg-background">
      {error && (
        <div className="fixed top-4 right-4 bg-red-100 border border-red-300 text-red-700 px-4 py-2 rounded-lg shadow-md z-50">
          <span className="text-sm">Error: {error.message}</span>
        </div>
      )}
      <LayoutComponent
        componentData={layoutData}
        isComponentDataLoading={isLayoutDataLoading}
      />
      {/* <WikipediaLayout
        componentData={layoutData}
        isComponentDataLoading={isLayoutDataLoading}
      /> */}
    </div>
  );
};
