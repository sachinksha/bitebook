<script setup lang="ts">
defineProps<{ dishes: string[]; persons: string[] }>();
</script>

<template>
  <datalist id="bb-dishes">
    <option v-for="d in dishes" :key="d" :value="d" />
  </datalist>
  <datalist id="bb-persons">
    <option v-for="p in persons" :key="p" :value="p" />
  </datalist>
</template>
