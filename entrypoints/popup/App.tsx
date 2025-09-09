import './App.css';
import ParticleButton from '@/components/kokonutui/particle-button';
import { ThemeToggleButton, useThemeTransition } from '@/components/ui/theme-toggle-button';

function App() {
  const { theme, setTheme } = useTheme()
  const { startTransition } = useThemeTransition()

  const handleThemeToggle = () => {
    const newTheme = theme === "dark" ? "light" : "dark"
    startTransition(() => {
      setTheme(newTheme)
    })
  }

  return (
    <>
      <div>
        <ThemeToggleButton
          theme={theme}
          onClick={handleThemeToggle}
          variant="polygon"
        />
      </div>

      <ParticleButton >Click Me </ParticleButton>
      <p className="read-the-docs">
        &copy; 2025 YAHodu. All rights reserved.
      </p>
    </>
  );
}

export default App;
