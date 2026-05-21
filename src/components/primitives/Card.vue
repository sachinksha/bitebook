<template>
  <div
    class="card"
    :style="style"
  >
    <slot />
  </div>
</template>

<script setup lang="ts">
import type { CSSProperties } from 'vue';
import './Card.css';

interface Props {
  style?: CSSProperties;
}

withDefaults(defineProps<Props>(), {});
</script>
