<template>
  <div
    v-if="authStore.loading"
    class="loading-container"
  >
    <div>Loading…</div>
  </div>
  <div
    v-else-if="!authStore.user"
    class="login-container"
  >
    <h1>Welcome to BiteBook</h1>
    <p>Please log in with Google to access your meal data.</p>
    <button
      class="login-button"
      @click="authStore.login()"
    >
      Login with Google
    </button>
    <div
      v-if="authStore.authError"
      class="auth-error"
    >
      <strong>Authentication issue:</strong> {{ authStore.authError }}
    </div>
  </div>
  <template v-else>
    <GlobalStyles />
    <Datalists
      :dishes="foodStore.suggestions.dishes"
      :persons="foodStore.suggestions.persons"
    />

    <Header
      :streak="foodStore.streak"
      :total="foodStore.data.length"
      :active="activeTab"
      @switch="(tab) => activeTab = tab as ViewKey"
    />

    <main class="main-content">
      <Transition
        :key="activeTab"
        name="fadeUp"
        mode="out-in"
      >
        <LogView v-if="activeTab === 'log'" />
        <HistoryView v-else-if="activeTab === 'history'" />
        <InsightsView v-else-if="activeTab === 'insights'" />
        <DataView v-else-if="activeTab === 'data'" />
      </Transition>
    </main>

    <Toast :toast="toastStore.toast" />
  </template>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import { useAuthStore } from './stores/authStore';
import { useFoodStore } from './stores/foodStore';
import { useToastStore } from './stores/toastStore';
import { GlobalStyles, Datalists, Toast } from './components/primitives';
import { Header } from './components/layout';
import { LogView, HistoryView, InsightsView, DataView } from './components/views';

type ViewKey = 'log' | 'history' | 'insights' | 'data';

const authStore = useAuthStore();
const foodStore = useFoodStore();
const toastStore = useToastStore();

const activeTab = ref<ViewKey>('log');

onMounted(() => {
  authStore.initAuth();
});

watch(
  () => authStore.user,
  async (newUser) => {
    if (newUser) {
      await foodStore.fetchData();
    }
  }
);
</script>

<style scoped>
.loading-container {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  font-size: 18px;
}

.login-container {
  text-align: center;
  padding: 50px 20px;
  max-width: 600px;
  margin: 0 auto;
}

.login-container h1 {
  font-size: 28px;
  margin-bottom: 16px;
}

.login-container p {
  font-size: 16px;
  margin-bottom: 24px;
  color: var(--bb-text-secondary, #666);
}

.login-button {
  padding: 10px 20px;
  font-size: 16px;
  cursor: pointer;
  background-color: #4285f4;
  color: white;
  border: none;
  border-radius: 4px;
  margin-bottom: 24px;
  transition: background-color 0.2s;
}

.login-button:hover {
  background-color: #357ae8;
}

.auth-error {
  margin-top: 18px;
  color: #d33;
  padding: 12px;
  background-color: #fff3f3;
  border-radius: 4px;
  max-width: 520px;
  margin-left: auto;
  margin-right: auto;
}

.main-content {
  max-width: 960px;
  margin: 0 auto;
  padding: 12px 8px 48px;
}

.fadeUp-enter-active,
.fadeUp-leave-active {
  transition: all 0.25s ease;
}

.fadeUp-enter-from {
  opacity: 0;
  transform: translateY(10px);
}

.fadeUp-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>
