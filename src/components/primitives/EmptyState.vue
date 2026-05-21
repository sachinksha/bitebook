<script setup lang="ts">
defineProps<{ icon: string; msg: string }>();
</script>

<template>
  <div class="bb-empty">
    <div class="bb-empty-icon">{{ icon }}</div>
    <div class="bb-empty-msg">{{ msg }}</div>
  </div>
</template>
