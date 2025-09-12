import React from 'react';

import './App.css';
import ParticleButton from '@/components/kokonutui/particle-button';
import { ThemeToggleButton, useThemeTransition } from '@/components/ui/theme-toggle-button';
import { useExtensionTheme } from '@/hooks/use-theme';
import { useActiveTabMessenger } from '@/hooks/use-active-tab-messenger';
import { useState } from 'react';

function App() {
  const { theme, toggleTheme } = useExtensionTheme();
  const { startTransition } = useThemeTransition();
  const [isMounted, setIsMounted] = useState(false);
  const { sendMessage } = useActiveTabMessenger();

  const handleThemeToggle = () => {
    startTransition(() => {
      toggleTheme();
    });
  };

  const handleParticleButtonClick = async () => {
    try {
      const success = await sendMessage({ action: 'mountLayout', layoutId: 'kokonut' });

      if (success) {
        setIsMounted(true);
      }
    } catch (error) {
      console.error('Failed to mount component:', error);
    }
  };

  return (
    <>
      <div>
        <ThemeToggleButton
          theme={theme}
          onClick={handleThemeToggle}
          variant="polygon"
        />
      </div>

      <ParticleButton onClick={handleParticleButtonClick}>
        {isMounted ? 'Component Mounted' : 'Click Me'}
      </ParticleButton>

      <p className="read-the-docs">
        &copy; 2025 YAHodu. All rights reserved.
      </p>
    </>
  );
}

export default App;