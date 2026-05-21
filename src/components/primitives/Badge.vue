<template>
  <span
    class="badge"
    :style="style"
    :class="`badge-${variant}`"
  >
    <slot />
  </span>
</template>

<script setup lang="ts">
import type { CSSProperties } from 'vue';
import './Badge.css';

interface Props {
  variant?: string;
  style?: CSSProperties;
}

withDefaults(defineProps<Props>(), {
  variant: 'default',
});
</script>
