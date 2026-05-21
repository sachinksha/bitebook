<script setup lang="ts">
import { onMounted } from 'vue';

const GLOBAL_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Ubuntu:ital,wght@0,300;0,400;0,500;0,700;1,300;1,400;1,500;1,700&display=swap');

html, body, #app {
  height: 100%;
}

body {
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  font-family: 'Ubuntu', var(--bb-font-body, sans-serif);
}

button { cursor: pointer; }
`;

onMounted(() => {
  if (document.getElementById('bb-styles') != null) return;
  const el = document.createElement('style');
  el.id = 'bb-styles';
  el.textContent = GLOBAL_CSS;
  document.head.appendChild(el);
});
</script>

<template>
  <div style="display: none" />
</template>
