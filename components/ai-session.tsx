import logger from "@/lib/loggers";
import { AISession, AISessionComponentProps } from "@/types/ai";
import { experimental_useObject as useObject } from "@ai-sdk/react";

// Individual AI session component
const AISessionComponent: React.FC<AISessionComponentProps> = ({
  componentId,
  componentSchema,
  sourceData,
  onComponentDataUpdate,
}: AISessionComponentProps) => {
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
      logger.info(`[${componentId}] Submitting to useObject`);

      generateComponentData(sourceData);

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

export default AISessionComponent;
