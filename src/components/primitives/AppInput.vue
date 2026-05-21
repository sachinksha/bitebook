<script setup lang="ts">
defineProps<{
  modelValue?: string;
  type?: string;
  list?: string;
  placeholder?: string;
  style?: string;
  disabled?: boolean;
}>();

defineEmits<{ 'update:modelValue': [value: string] }>();
</script>

<template>
  <input
    :value="modelValue"
    :type="type ?? 'text'"
    :list="list"
    :placeholder="placeholder"
    :style="style"
    :disabled="disabled"
    class="bb-input"
    @input="$emit('update:modelValue', ($event.target as HTMLInputElement).value)"
  />
</template>
