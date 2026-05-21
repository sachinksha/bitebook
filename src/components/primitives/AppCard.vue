<script setup lang="ts">
defineProps<{ style?: string }>();
</script>

<template>
  <div class="bb-card" :style="style">
    <slot />
  </div>
</template>
