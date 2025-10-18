import React, { createContext, useContext, useEffect, useState } from 'react';
import { ThemeSpec, defaultTheme, themeToCssVars } from './theme';
import browser from 'webextension-polyfill';
import { loadSettings, saveSettings } from './storage';

type ThemeContextType = {
  theme: ThemeSpec;
  setTheme: (patch: Partial<ThemeSpec>) => void;
};

const ThemeContext = createContext<ThemeContextType>({
  theme: defaultTheme,
  setTheme: () => {}
});

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeSpec>(defaultTheme);

  useEffect(() => {
    (async () => {
      try {
        const stored = await loadSettings<ThemeSpec>('theme');
        if (stored) setThemeState(stored);
      } catch (e) {
        console.warn('Failed to load theme', e);
      }
    })();
  }, []);

  useEffect(() => {
    const vars = themeToCssVars(theme);
    const root = document.documentElement;
    Object.entries(vars).forEach(([k, v]) => root.style.setProperty(k, v));
    // also persist to browser storage
    saveSettings({ theme }).catch((e) => console.warn('Failed to save theme', e));
  }, [theme]);

  function setTheme(patch: Partial<ThemeSpec>) {
    setThemeState((prev) => ({ ...prev, ...patch }));
  }

  return <ThemeContext.Provider value={{ theme, setTheme }}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => useContext(ThemeContext);
