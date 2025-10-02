import { ContentScriptContext } from "#imports";
import { ShadowRootAIContainer } from "@/components/shadow-root-ai-container";
import logger from "@/lib/loggers";
import { layoutRegistry } from "@/registries/layout-registry";
import { BackgroundAIProvider } from "@/services/layout/background-ai-provider";
import { BackgroundAIContextType } from "@/types/ai";
import { HtmlElementIDs } from "@/types/layout";
import React from "react";
import ReactDOM from "react-dom/client";

export class ShadowRootAIManager {
  private shadowRootUi: ShadowRootContentScriptUi<ReactDOM.Root> | null = null;
  private aiInterface: BackgroundAIContextType | null = null;
  private readonly ctx: ContentScriptContext;

  constructor(ctx: ContentScriptContext) {
    this.ctx = ctx;
  }

  async initialize(): Promise<void> {
    logger.info("Initializing Shadow Root AI Manager");

    // Create persistent shadow root container
    const container = this.createPersistentLayoutContainer();

    // Create shadow root UI
    this.shadowRootUi = await createShadowRootUi(this.ctx, {
      name: "hodui-ai-shadow-ui",
      position: "overlay",
      anchor: container,
      isolateEvents: ["keydown", "keyup", "keypress", "wheel"],
      onMount: (container) => {
        return this.mountAIProvider(container);
      },
      onRemove: (root) => {
        if (root) {
          root.unmount();
        }
      },
    });

    this.shadowRootUi.mount();
    logger.info("Shadow Root AI Manager initialized successfully");
  }

  private createPersistentLayoutContainer(): HTMLElement {
    let container = document.getElementById(
      HtmlElementIDs.WEBPAGE_SHADOW_AI_MANAGER_ID
    );
    if (!container) {
      container = document.createElement("div");
      container.id = HtmlElementIDs.WEBPAGE_SHADOW_AI_MANAGER_ID;
      container.style.display = "none"; // Hidden container
      document.body.appendChild(container);
    }
    return container;
  }

  private mountAIProvider(container: HTMLElement): ReactDOM.Root {
    const app = document.createElement("div");
    app.id = HtmlElementIDs.WEBPAGE_SHADOW_AI_ROOT_ID;
    container.appendChild(app);

    const root = ReactDOM.createRoot(app);

    const component = React.createElement(
      BackgroundAIProvider,
      null,
      React.createElement(ShadowRootAIContainer, {
        onAIReady: (aiInterface) => {
          this.aiInterface = aiInterface;
          logger.info("AI interface ready in shadow root");
        },
      })
    );

    root.render(component);
    return root;
  }

  startLayoutComponentAIGeneration(layoutId: string, sourceData: string): void {
    const config = layoutRegistry[layoutId];
    if (!config?.layoutSchema) {
      logger.warn(`Cannot start AI generation for ${layoutId}: no schema`);
      return;
    }

    if (!this.aiInterface) {
      logger.warn("AI interface not ready yet");
      return;
    }

    this.aiInterface.startGeneration(layoutId, config.layoutSchema, sourceData);
    logger.info(`Started AI generation for ${layoutId} in shadow root`);
  }

  getAIInterface() {
    return this.aiInterface;
  }

  dispose(): void {
    if (this.shadowRootUi) {
      this.shadowRootUi.remove();
    }
  }
}
