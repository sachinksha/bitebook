<script setup lang="ts">
defineProps<{ title: string }>();
defineEmits<{ close: [] }>();
</script>

<template>
  <Teleport to="body">
    <div class="bb-modal-backdrop" @click.self="$emit('close')">
      <div class="bb-modal-panel">
        <div class="bb-modal-head">
          <span class="bb-modal-title">{{ title }}</span>
          <button class="bb-modal-close" @click="$emit('close')">✕</button>
        </div>
        <slot />
      </div>
    </div>
  </Teleport>
</template>
