<script setup lang="ts">
import { computed } from 'vue';
import { useAuthStore } from '../../stores/auth';
import { useThemeStore } from '../../stores/theme';
import type { ThemeValue } from '../../types';

interface Tab {
  id: string;
  icon: string;
  label: string;
}

interface Props {
  streak: number;
  total: number;
  active: string;
}

const props = defineProps<Props>();
const emit = defineEmits<{ switch: [tab: string] }>();

const authStore = useAuthStore();
const themeStore = useThemeStore();

const TABS: Tab[] = [
  { id: 'log',      icon: '📝', label: 'Log' },
  { id: 'history',  icon: '📋', label: 'History' },
  { id: 'insights', icon: '📊', label: 'Insights' },
  { id: 'data',     icon: '📁', label: 'Data' },
];

const THEME_ICONS: Record<ThemeValue, string> = {
  system: '⚙️',
  light:  '☀️',
  dark:   '🌙',
};

const THEME_ORDER: ThemeValue[] = ['system', 'light', 'dark'];

const nextTheme = computed(
  () => THEME_ORDER[(THEME_ORDER.indexOf(themeStore.theme) + 1) % THEME_ORDER.length]!,
);

const firstName = computed(() => {
  const name = authStore.user?.displayName ?? '';
  return name.split(' ')[0] ?? name;
});
</script>

<template>
  <div class="bb-header">
    <div class="bb-header-inner">
      <div class="bb-header-top">
        <div class="bb-header-logo">🥗</div>

        <div class="bb-header-titles">
          <div class="bb-header-title">BiteBook</div>
        </div>

        <div class="bb-header-right">
          <span v-if="props.streak > 0" class="bb-header-streak">
            🔥{{ props.streak }}
          </span>

          <button
            class="bb-header-icon-btn"
            :title="`Theme: ${themeStore.theme} → ${nextTheme}`"
            @click="themeStore.setTheme(nextTheme)"
          >
            {{ THEME_ICONS[themeStore.theme] }}
          </button>

          <button
            v-if="authStore.user"
            class="bb-header-icon-btn"
            title="Logout"
            @click="authStore.logout()"
          >
            👋
          </button>
          <button
            v-else
            class="bb-auth-btn"
            @click="authStore.login()"
          >
            Sign in
          </button>
        </div>
      </div>

      <div class="bb-tabs">
        <button
          v-for="tab in TABS"
          :key="tab.id"
          :class="['bb-tab', { 'bb-tab--active': tab.id === props.active }]"
          @click="emit('switch', tab.id)"
        >
          <span class="bb-tab-icon" aria-hidden="true">{{ tab.icon }}</span>
          <span class="bb-tab-label">{{ tab.label }}</span>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.bb-header-right {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  margin-left: auto;
}

.bb-header-streak {
  font-size: 0.875rem;
  font-weight: 700;
  color: #fff;
  background: rgba(255,255,255,0.18);
  border: 1px solid rgba(255,255,255,0.22);
  border-radius: var(--bb-r-full);
  padding: 0.18rem 0.55rem;
  white-space: nowrap;
}

.bb-header-icon-btn {
  background: rgba(255, 255, 255, 0.12);
  border: 1px solid rgba(255, 255, 255, 0.16);
  color: rgba(255, 255, 255, 0.95);
  font-size: 1rem;
  width: 2rem;
  height: 2rem;
  border-radius: var(--bb-r-sm);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.14s;
  flex-shrink: 0;
}
.bb-header-icon-btn:hover {
  background: rgba(255, 255, 255, 0.2);
}

.bb-auth-btn {
  background: rgba(255, 255, 255, 0.14);
  color: rgba(255, 255, 255, 0.95);
  border: 1px solid rgba(255, 255, 255, 0.18);
  padding: 0.3rem 0.75rem;
  border-radius: var(--bb-r-sm);
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.14s;
  white-space: nowrap;
}
.bb-auth-btn:hover {
  background: rgba(255, 255, 255, 0.22);
}
</style>
