import logger from "@/lib/loggers";
import { ContentScriptMessage, MountResult } from "@/types/common";
import { browser } from "wxt/browser";

/**
 * A custom React hook for communicating with content scripts in the active browser tab.
 *
 * This hook provides a simplified interface for sending messages from extension contexts
 * (like popups or background scripts) to content scripts running in web pages. It abstracts
 * away the complexity of querying for active tabs and handling browser extension messaging.
 *
 * @returns An object containing the sendMessage function
 *
 * @example
 * ```tsx
 * const { sendMessage } = useActiveTabMessenger();
 *
 * const handleAction = async () => {
 *   try {
 *     const success = await sendMessage({ action: 'toggleFeature' });
 *     console.log('Message delivered:', success);
 *   } catch (error) {
 *     console.error('Communication failed:', error);
 *   }
 * };
 * ```
 *
 * @throws {Error} When no active tab is found
 * @throws {Error} When message sending fails
 */
export const useActiveTabMessenger = () => {
  const sendMessage = async (
    message: ContentScriptMessage
  ): Promise<boolean> => {
    logger.debug("Querying for active tab");

    const [activeTab] = await browser.tabs.query({
      active: true,
      currentWindow: true,
    });

    if (!activeTab?.id) {
      logger.error("No active tab found when attempting to send message");
      throw new Error("No active tab found");
    }

    try {
      logger.debug(`Sending message to tab ${activeTab.id}:`, message);

      const response: MountResult = await browser.tabs.sendMessage(
        activeTab.id,
        message
      );

      const success = response?.success ?? false;

      logger.debug(`Message sent to tab ${activeTab.id}: ${success}`);

      return success;
    } catch (error) {
      logger.error(`Failed to send message to tab ${activeTab.id}:`, error);
      throw error;
    }
  };

  return { sendMessage };
};
