<template>
  <label
    class="field-label"
    :style="style"
  >
    <slot />
  </label>
</template>

<script setup lang="ts">
import type { CSSProperties } from 'vue';
import './Label.css';

interface Props {
  style?: CSSProperties;
}

withDefaults(defineProps<Props>(), {});
</script>
