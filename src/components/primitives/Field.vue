<template>
  <div
    class="field"
    :style="style"
  >
    <Label>{{ label }}</Label>
    <slot />
  </div>
</template>

<script setup lang="ts">
import type { CSSProperties } from 'vue';
import Label from './Label.vue';
import './Field.css';

interface Props {
  label: string;
  style?: CSSProperties;
}

withDefaults(defineProps<Props>(), {});
</script>
