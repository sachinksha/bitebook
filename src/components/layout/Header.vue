<template>
  <header class="header">
    <div class="header-content">
      <div class="header-top">
        <div class="header-logo">🥗</div>
        <div class="header-title-section">
          <div class="header-title">BiteBook</div>
          <div class="header-subtitle">Your daily food log</div>
        </div>

        <div class="header-stats">
          <span v-if="total > 0" class="header-stat">{{ total }} logged</span>
        </div>

        <button
          class="header-theme-btn"
          @click="themeStore.setTheme(themeStore.nextTheme)"
          :title="`Switch to ${themeStore.nextTheme} theme`"
        >
          {{ THEME_ICONS[themeStore.theme] }}
        </button>

        <div class="header-auth">
          <div v-if="authStore.user" class="user-info">
            <span>Welcome, {{ authStore.user.displayName }}</span>
            <button @click="authStore.logout()" class="auth-button">
              Logout
            </button>
          </div>
          <button v-else @click="authStore.login()" class="auth-button">
            Login with Google
          </button>
        </div>
      </div>

      <div class="header-tabs">
        <button
          v-for="tab in TABS"
          :key="tab.id"
          @click="$emit('switch', tab.id)"
          :class="['header-tab', { 'header-tab-active': tab.id === active }]"
        >
          <span style="margin-right: 5px">{{ tab.icon }}</span>
          {{ tab.label }}
        </button>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import type { ThemeValue } from '../../types';
import { useAuthStore } from '../../stores/authStore';
import { useThemeStore } from '../../stores/themeStore';
import './Header.css';

interface Tab {
  id: string;
  icon: string;
  label: string;
}

interface Props {
  streak?: number;
  total: number;
  active: string;
}

withDefaults(defineProps<Props>(), {
  streak: 0;
});

defineEmits<{
  switch: [tab: string];
}>();

const authStore = useAuthStore();
const themeStore = useThemeStore();

const TABS: Tab[] = [
  { id: 'log', icon: '📝', label: 'Log' },
  { id: 'history', icon: '📋', label: 'History' },
  { id: 'insights', icon: '📊', label: 'Insights' },
  { id: 'data', icon: '📁', label: 'Data' },
];

const THEME_ICONS: Record<ThemeValue, string> = {
  system: '⚙️',
  light: '☀️',
  dark: '🌙',
};
</script>
