<template>
  <Teleport to="body">
    <div
      class="modal-overlay"
      @click="handleOverlayClick"
    >
      <div class="modal-content">
        <div class="modal-header">
          <span class="modal-title">{{ title }}</span>
          <button
            class="modal-close"
            @click="$emit('close')"
          >
            ✕
          </button>
        </div>
        <slot />
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
const handleOverlayClick = (e: Event): void => {
  if (e.target === e.currentTarget) {
    defineEmits<{
      close: [];
    }>().close?.();
  }
};

defineProps<{
  title: string;
}>();

defineEmits<{
  close: [];
}>();
</script>

<style scoped src="./Modal.css"></style>
