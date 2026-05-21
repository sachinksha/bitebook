<script setup lang="ts">
import type { EntryType } from '../../types';

const props = defineProps<{ type: EntryType }>();

const labels: Record<EntryType, string> = {
  Home: '🏠 Home',
  Ordered: '🛵 Ordered',
  Skipped: '⏭ Skipped',
};
</script>

<template>
  <span :class="['bb-badge', `bb-badge--${props.type.toLowerCase()}`]">
    {{ labels[props.type] }}
  </span>
</template>
