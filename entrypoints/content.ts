import { UniversalLayoutManager } from '@/services/layout-manager';
import { LayoutMessageHandler } from '@/services/layout-message-handler';
import '@/assets/tailwind.css';
import logger from '@/loggers';

export default defineContentScript({
  matches: ['<all_urls>'],
  runAt: 'document_end',
  cssInjectionMode: 'ui',

  async main(ctx) {
    logger.log('Content script initialized');

    // Initialize services
    const layoutManager = new UniversalLayoutManager(ctx);
    const messageHandler = new LayoutMessageHandler(layoutManager);

    // Set up message listener
    browser.runtime.onMessage.addListener((request, sender, sendResponse) => {
      messageHandler.handle(request, sender, sendResponse);
      return true; // Required for async response
    });
  },
});