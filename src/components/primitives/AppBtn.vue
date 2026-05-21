<script setup lang="ts">
defineProps<{
  variant?: 'default' | 'primary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  full?: boolean;
  disabled?: boolean;
  title?: string;
  type?: 'button' | 'submit' | 'reset';
}>();

defineEmits<{ click: [] }>();
</script>

<template>
  <button
    :type="type ?? 'button'"
    :disabled="disabled"
    :title="title"
    :class="[
      'bb-btn',
      `bb-btn--${variant ?? 'default'}`,
      size === 'sm' ? 'bb-btn--sm' : size === 'lg' ? 'bb-btn--lg' : '',
      full ? 'bb-btn--full' : '',
    ]"
    @click="$emit('click')"
  >
    <slot />
  </button>
</template>
