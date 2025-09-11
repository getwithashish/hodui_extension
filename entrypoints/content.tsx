import React from 'react';

import ReactDOM from 'react-dom/client';
import SmoothTab from '@/components/kokonutui/smooth-tab';
import '@/assets/tailwind.css';


const SmoothTabWrapper = () => {
  return (
    <div className="shadow-lg rounded-lg border bg-background">
      <SmoothTab />
    </div>
  );
};

export default defineContentScript({
  matches: ['<all_urls>'],
  runAt: 'document_end',
  cssInjectionMode: 'ui',

  async main(ctx) {
    console.log('Content script initialized');

    let smoothTabUI: ShadowRootContentScriptUi<ReactDOM.Root> | null = null;

    browser.runtime.onMessage.addListener(async (request, sender, sendResponse) => {
      console.log("Received: ", request)
      try {
        if (request.action === 'mountSmoothTab') {
          if (smoothTabUI) {
            console.log('SmoothTab already mounted');
            sendResponse({ success: true, message: 'Already mounted' });
            return;
          }

          smoothTabUI = await createShadowRootUi(ctx, {
            name: 'kokonut-smooth-tab',
            position: 'overlay',
            anchor: 'body',
            isolateEvents: ['keydown', 'keyup', 'keypress', 'wheel'], // Isolate events
            onMount: (container) => {
              const app = document.createElement('div');
              app.id = 'kokonut-smooth-tab-root';
              app.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                z-index: 999999;
                width: 400px;
              `;

              container.appendChild(app);

              const root = ReactDOM.createRoot(app);
              root.render(<SmoothTabWrapper />);

              return root;
            },
            onRemove: (root) => {
              root?.unmount();
              smoothTabUI = null;
              console.log('SmoothTab unmounted from Shadow DOM');
            }
          });

          smoothTabUI.mount();
          sendResponse({ success: true });
        }

        if (request.action === 'unmountSmoothTab') {
          if (smoothTabUI) {
            smoothTabUI.remove();
            smoothTabUI = null;
            sendResponse({ success: true });
          } else {
            sendResponse({ success: false, message: 'Not mounted' });
          }
        }
      } catch (error) {
        console.error('Error handling message:', error);
        sendResponse({ success: false, error: error });
      }

      return true;
    });
  },
});