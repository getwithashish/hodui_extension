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
    const [activeTab] = await browser.tabs.query({
      active: true,
      currentWindow: true,
    });

    if (!activeTab?.id) {
      throw new Error("No active tab found");
    }

    const response: MountResult = await browser.tabs.sendMessage(
      activeTab.id,
      message
    );
    return response?.success ?? false;
  };

  return { sendMessage };
};
