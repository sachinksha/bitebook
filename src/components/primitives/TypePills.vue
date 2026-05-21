<script setup lang="ts">
import type { EntryType } from '../../types';

const props = defineProps<{ modelValue: EntryType }>();
const emit = defineEmits<{ 'update:modelValue': [type: EntryType] }>();

interface PillConfig {
  key: EntryType;
  label: string;
  cls: string;
}

const pills: PillConfig[] = [
  { key: 'Home', label: '🏠 Home', cls: 'bb-type-pill--home' },
  { key: 'Ordered', label: '🛵 Order', cls: 'bb-type-pill--ordered' },
  { key: 'Skipped', label: '⏭ Skip', cls: 'bb-type-pill--skipped' },
];
</script>

<template>
  <div class="bb-type-pills">
    <button
      v-for="p in pills"
      :key="p.key"
      :class="['bb-type-pill', p.cls, { 'bb-type-pill--on': modelValue === p.key }]"
      type="button"
      @click="emit('update:modelValue', p.key)"
    >
      {{ p.label }}
    </button>
  </div>
</template>
