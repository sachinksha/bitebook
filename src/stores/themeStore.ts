import { ref, computed } from 'vue';
import { defineStore } from 'pinia';
import type { ThemeValue } from '../types';

const STORAGE_KEY = 'bb-theme';
const THEME_ORDER: ThemeValue[] = ['system', 'light', 'dark'];

const loadTheme = (): ThemeValue => {
  try {
    return (localStorage.getItem(STORAGE_KEY) as ThemeValue | null) ?? 'system';
  } catch {
    return 'system';
  }
};

export const useThemeStore = defineStore('theme', () => {
  const theme = ref<ThemeValue>(loadTheme());

  const applyTheme = (t: ThemeValue): void => {
    const root = document.documentElement;
    if (t === 'system') {
      const prefersDark =
        window.matchMedia &&
        window.matchMedia('(prefers-color-scheme: dark)').matches;
      root.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
    } else {
      root.setAttribute('data-theme', t);
    }
  };

  const setTheme = (newTheme: ThemeValue): void => {
    theme.value = newTheme;
    try {
      localStorage.setItem(STORAGE_KEY, newTheme);
    } catch {
      // localStorage may not be available
    }
    applyTheme(newTheme);
  };

  const nextTheme = computed(
    () => THEME_ORDER[(THEME_ORDER.indexOf(theme.value) + 1) % THEME_ORDER.length]!,
  );

  // Apply theme on initialization
  applyTheme(theme.value);

  return {
    theme,
    nextTheme,
    setTheme,
  };
});
