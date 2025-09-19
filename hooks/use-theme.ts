import logger from "@/lib/loggers";

export const useExtensionTheme = () => {
  const { theme, setTheme } = useTheme();

  const toggleTheme = () => {
    logger.debug("Toggling Theme");

    setTheme(theme === "dark" ? "light" : "dark");
  };

  return { theme, setTheme, toggleTheme };
};
