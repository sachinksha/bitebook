<template>
  <div
    class="type-pills"
    :style="style"
  >
    <slot />
  </div>
</template>

<script setup lang="ts">
import type { CSSProperties } from 'vue';
import './TypePills.css';

interface Props {
  style?: CSSProperties;
}

withDefaults(defineProps<Props>(), {});
</script>
