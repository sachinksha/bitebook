<script setup lang="ts">
defineProps<{
  modelValue?: string;
  style?: string;
  disabled?: boolean;
}>();

defineEmits<{ 'update:modelValue': [value: string] }>();
</script>

<template>
  <select
    :value="modelValue"
    :style="style"
    :disabled="disabled"
    class="bb-select"
    @change="$emit('update:modelValue', ($event.target as HTMLSelectElement).value)"
  >
    <slot />
  </select>
</template>
