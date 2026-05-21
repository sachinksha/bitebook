<template>
  <div
    class="empty-state"
    :style="style"
  >
    <div class="empty-state-content">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { CSSProperties } from 'vue';
import './EmptyState.css';

interface Props {
  style?: CSSProperties;
}

withDefaults(defineProps<Props>(), {});
</script>
