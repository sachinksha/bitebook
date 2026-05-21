<template>
  <h2
    class="section-heading"
    :style="style"
  >
    <slot />
  </h2>
</template>

<script setup lang="ts">
import type { CSSProperties } from 'vue';
import './SectionHeading.css';

interface Props {
  style?: CSSProperties;
}

withDefaults(defineProps<Props>(), {});
</script>
