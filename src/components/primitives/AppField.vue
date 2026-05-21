<script setup lang="ts">
defineProps<{ label: string; style?: string }>();
</script>

<template>
  <div class="bb-field" :style="style">
    <label class="bb-field-label">{{ label }}</label>
    <slot />
  </div>
</template>
