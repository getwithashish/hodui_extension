import logger from "@/lib/loggers";
import { AISession, BackgroundAIContextType } from "@/types/ai";
import { experimental_useObject as useObject } from "@ai-sdk/react";
import React, { createContext, useCallback, useEffect, useRef } from "react";
import TurndownService from "turndown";
import { ZodType } from "zod";

export const BackgroundAIContext =
  createContext<BackgroundAIContextType | null>(null);

// Individual AI session component
const AISessionComponent: React.FC<{
  componentId: string;
  componentSchema: ZodType;
  // Source Data is in miniaturized html format
  sourceData: string;
  onComponentDataUpdate: (session: AISession) => void;
}> = ({ componentId, componentSchema, sourceData, onComponentDataUpdate }) => {
  const {
    object: componentData,
    submit: generateComponentData,
    isLoading: isComponentLoading,
    error: componentDataError,
  } = useObject({
    api: "http://localhost:4000/api/layout/generate",
    schema: componentSchema,
    onFinish: (result) => {
      logger.debug(`[${componentId}] useObject finished:`, result);
    },
    onError: (error) => {
      logger.error(`[${componentId}] useObject error:`, error);
    },
  });

  const hasSubmitted = useRef(false);

  // Submit data once
  useEffect(() => {
    if (!hasSubmitted.current) {
      const turndownService = new TurndownService();
      const markdownData = turndownService.turndown(sourceData);

      logger.info(`[${componentId}] Submitting to useObject`);

      generateComponentData(markdownData);

      hasSubmitted.current = true;
    }
  }, [generateComponentData, sourceData, componentId]);

  // Update session whenever useObject state changes
  useEffect(() => {
    const session: AISession = {
      componentId: componentId,
      componentData: componentData || {},
      isComponentLoading: isComponentLoading,
      componentDataError: componentDataError,
    };

    logger.debug(`[${componentId}] Session update`);

    // Call onComponentDataUpdate directly - no memoization needed here
    onComponentDataUpdate(session);
  }, [componentId, componentData, onComponentDataUpdate]);

  return null;
};

// Provider component
export const BackgroundAIProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [sessions, setSessions] = React.useState<Map<string, AISession>>(
    new Map()
  );
  const [activeGenerations, setActiveGenerations] = React.useState<
    Map<string, { componentSchema: ZodType; sourceData: string }>
  >(new Map());
  const subscribers = useRef<Map<string, Set<(session: AISession) => void>>>(
    new Map()
  );

  const startGeneration = useCallback(
    (componentId: string, componentSchema: ZodType, sourceData: string) => {
      setActiveGenerations((prev) => {
        if (prev.has(componentId)) {
          logger.debug(`AI generation already active for ${componentId}`);
          return prev;
        }

        logger.info(`Starting background AI generation for ${componentId}`);
        const newMap = new Map(prev);
        newMap.set(componentId, { componentSchema, sourceData });
        return newMap;
      });
    },
    []
  );

  const getSession = useCallback(
    (componentId: string): AISession | null => {
      const session = sessions.get(componentId) || null;

      logger.debug(`[${componentId}] getSession called:`, {
        session,
        allSessions: Array.from(sessions.entries()),
        sessionsSize: sessions.size,
      });

      return session;
    },
    [sessions]
  );

  const subscribeToSession = useCallback(
    (componentId: string, callback: (session: AISession) => void) => {
      logger.debug(`[${componentId}] Setting up subscription`);

      if (!subscribers.current.has(componentId)) {
        subscribers.current.set(componentId, new Set());
      }

      subscribers.current.get(componentId)!.add(callback);

      // Get the LATEST session data
      const currentSession = sessions.get(componentId);
      if (currentSession) {
        logger.debug(
          `[${componentId}] Calling callback immediately with:`,
          currentSession
        );
        callback(currentSession);
      } else {
        logger.debug(`[${componentId}] No current session found`);
      }

      return () => {
        subscribers.current.get(componentId)?.delete(callback);
      };
    },
    [sessions]
  );

  const clearSession = useCallback((componentId: string) => {
    setActiveGenerations((prev) => {
      const newMap = new Map(prev);
      newMap.delete(componentId);
      return newMap;
    });
    setSessions((prev) => {
      const newMap = new Map(prev);
      newMap.delete(componentId);
      return newMap;
    });
    subscribers.current.delete(componentId);
    logger.debug(`Cleared AI session for ${componentId}`);
  }, []);

  // Handle session updates from AI components
  const handleSessionUpdate = useCallback((session: AISession) => {
    logger.debug(`[${session.componentId}] Handling session update:`, session);

    setSessions((prev) => {
      const newMap = new Map(prev);
      newMap.set(session.componentId, session);

      logger.debug(`[${session.componentId}] Updated sessions map:`, {
        newMapSize: newMap.size,
        hasSession: newMap.has(session.componentId),
        sessionData: newMap.get(session.componentId),
      });

      return newMap;
    });

    // Notify all subscribers immediately
    const sessionSubscribers = subscribers.current.get(session.componentId);
    if (sessionSubscribers && sessionSubscribers.size > 0) {
      logger.debug(
        `[${session.componentId}] Notifying ${sessionSubscribers.size} subscribers`
      );
      sessionSubscribers.forEach((callback) => {
        try {
          callback(session);
        } catch (error) {
          logger.error(
            `[${session.componentId}] Error in subscriber callback:`,
            error
          );
        }
      });
    } else {
      logger.debug(`[${session.componentId}] No subscribers to notify`);
    }

    // Clear completed sessions after delay
    // if (!session.isLoading) {
    //   setTimeout(() => {
    //     setActiveGenerations((prev) => {
    //       const newMap = new Map(prev);
    //       newMap.delete(session.layoutId);
    //       return newMap;
    //     });
    //   }, 5000);
    // }
  }, []);

  const contextValue = {
    startGeneration,
    getSession,
    subscribeToSession,
    clearSession,
  };

  return (
    <BackgroundAIContext.Provider value={contextValue}>
      {children}
      {Array.from(activeGenerations.entries()).map(
        ([componentId, { componentSchema, sourceData }]) => (
          <AISessionComponent
            key={componentId}
            componentId={componentId}
            componentSchema={componentSchema}
            sourceData={sourceData}
            onComponentDataUpdate={handleSessionUpdate}
          />
        )
      )}
    </BackgroundAIContext.Provider>
  );
};
