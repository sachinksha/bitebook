import {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';
import type { PropsWithChildren } from 'react';
import type { ThemeValue } from '../types';

const STORAGE_KEY = 'bb-theme';

interface ThemeContextType {
  theme: ThemeValue;
  setTheme: (theme: ThemeValue) => void;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: 'system',
  setTheme: () => undefined,
});

export function ThemeProvider({ children }: PropsWithChildren) {
  const [theme, setThemeState] = useState<ThemeValue>(() => {
    try {
      return (
        (localStorage.getItem(STORAGE_KEY) as ThemeValue | null) ??
        'system'
      );
    } catch {
      return 'system';
    }
  });

  useEffect(() => {
    const root = document.documentElement;

    const applyTheme = (t: ThemeValue): void => {
      if (t === 'system') {
        const prefersDark =
          window.matchMedia &&
          window.matchMedia('(prefers-color-scheme: dark)').matches;

        root.setAttribute(
          'data-theme',
          prefersDark ? 'dark' : 'light',
        );
      } else {
        root.setAttribute('data-theme', t);
      }

      console.log(
        'Applied theme:',
        t,
        root.getAttribute('data-theme'),
      );
    };

    applyTheme(theme);

    const mediaQuery = window.matchMedia(
      '(prefers-color-scheme: dark)',
    );

    const handleChange = (
      e: MediaQueryListEvent,
    ): void => {
      if (theme === 'system') {
        root.setAttribute(
          'data-theme',
          e.matches ? 'dark' : 'light',
        );
      }
    };

    mediaQuery.addEventListener('change', handleChange);

    return () => {
      mediaQuery.removeEventListener(
        'change',
        handleChange,
      );
    };
  }, [theme]);

  const setTheme = (t: ThemeValue): void => {
    try {
      localStorage.setItem(STORAGE_KEY, t);
    } catch {
      // ignore storage failures
    }

    setThemeState(t);
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        setTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextType {
  return useContext(ThemeContext);
}

export default ThemeProvider;