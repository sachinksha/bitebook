<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import { useAuthStore } from './stores/auth';
import { useFoodStore } from './stores/food';
import { useThemeStore } from './stores/theme';
import AppHeader from './components/layout/AppHeader.vue';
import LogView from './components/views/LogView.vue';
import HistoryView from './components/views/HistoryView.vue';
import InsightsView from './components/views/InsightsView.vue';
import DataView from './components/views/DataView.vue';
import AppToast from './components/primitives/AppToast.vue';
import AppDatalists from './components/primitives/AppDatalists.vue';

type ViewKey = 'log' | 'history' | 'insights' | 'data';

const authStore = useAuthStore();
const foodStore = useFoodStore();
useThemeStore();

const active = ref<ViewKey>('log');

watch(
  () => authStore.user,
  async (user) => {
    if (user) {
      await foodStore.fetchData();
    } else {
      foodStore.data = [];
    }
  },
  { immediate: true },
);

onMounted(() => {
  if (authStore.user) {
    void foodStore.fetchData();
  }
});
</script>

<template>
  <div v-if="authStore.loading" class="bb-loading">
    Loading…
  </div>

  <div v-else-if="!authStore.user" class="bb-login-screen">
    <h1>Welcome to BiteBook</h1>
    <p>Please log in with Google to access your meal data.</p>
    <button class="bb-btn bb-btn--primary" @click="authStore.login()">
      Login with Google
    </button>
    <div v-if="authStore.authError" class="bb-auth-error">
      <strong>Authentication issue:</strong> {{ authStore.authError }}
    </div>
  </div>

  <template v-else>
    <AppDatalists
      :dishes="foodStore.suggestions.dishes"
      :persons="foodStore.suggestions.persons"
    />

    <AppHeader
      :streak="foodStore.streak"
      :total="foodStore.data.length"
      :active="active"
      @switch="(tab) => (active = tab as ViewKey)"
    />

    <main class="bb-main">
      <Transition name="fade-up" mode="out-in">
        <KeepAlive>
          <LogView v-if="active === 'log'" />
          <HistoryView v-else-if="active === 'history'" />
          <InsightsView v-else-if="active === 'insights'" />
          <DataView v-else-if="active === 'data'" />
        </KeepAlive>
      </Transition>
    </main>

    <AppToast />
  </template>
</template>

<style>
.bb-loading {
  text-align: center;
  padding: 80px 20px;
  font-size: 1.1rem;
  color: var(--bb-ink-muted);
}

.bb-login-screen {
  text-align: center;
  padding: 80px 20px;
  max-width: 480px;
  margin: 0 auto;
}

.bb-login-screen h1 {
  font-family: var(--bb-font-display);
  font-size: 2rem;
  font-weight: 700;
  color: var(--bb-ink);
  margin-bottom: 0.75rem;
}

.bb-login-screen p {
  color: var(--bb-ink-muted);
  margin-bottom: 1.5rem;
  font-size: 1.05rem;
}

.bb-auth-error {
  margin-top: 1.25rem;
  color: var(--bb-terra);
  font-size: 0.95rem;
  max-width: 520px;
  margin-left: auto;
  margin-right: auto;
  background: var(--bb-terra-pale);
  border: 1px solid var(--bb-danger-border);
  border-radius: var(--bb-r-md);
  padding: 0.75rem 1rem;
}

.fade-up-enter-active,
.fade-up-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.fade-up-enter-from {
  opacity: 0;
  transform: translateY(10px);
}

.fade-up-leave-to {
  opacity: 0;
  transform: translateY(-5px);
}
</style>
