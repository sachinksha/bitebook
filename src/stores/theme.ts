import { defineStore } from 'pinia';
import { ref, watch } from 'vue';
import type { ThemeValue } from '../types';

const STORAGE_KEY = 'bb-theme';

export const useThemeStore = defineStore('theme', () => {
  const getInitialTheme = (): ThemeValue => {
    try {
      return (localStorage.getItem(STORAGE_KEY) as ThemeValue | null) ?? 'system';
    } catch {
      return 'system';
    }
  };

  const theme = ref<ThemeValue>(getInitialTheme());

  const applyTheme = (t: ThemeValue): void => {
    const root = document.documentElement;
    if (t === 'system') {
      const prefersDark =
        window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      root.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
    } else {
      root.setAttribute('data-theme', t);
    }
  };

  applyTheme(theme.value);

  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
  mediaQuery.addEventListener('change', (e) => {
    if (theme.value === 'system') {
      document.documentElement.setAttribute('data-theme', e.matches ? 'dark' : 'light');
    }
  });

  watch(theme, (t) => {
    applyTheme(t);
  });

  const setTheme = (t: ThemeValue): void => {
    try {
      localStorage.setItem(STORAGE_KEY, t);
    } catch {
      // ignore storage failures
    }
    theme.value = t;
  };

  return { theme, setTheme };
});
