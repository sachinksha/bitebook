<script setup lang="ts">
import { useToastStore } from '../../stores/toast';

const toastStore = useToastStore();
</script>

<template>
  <Transition name="toast">
    <div
      v-if="toastStore.toast"
      :key="toastStore.toast.id"
      :class="[
        'bb-toast',
        toastStore.toast.variant === 'error' ? 'bb-toast--err' : 'bb-toast--ok',
      ]"
    >
      {{ toastStore.toast.msg }}
    </div>
  </Transition>
</template>

<style>
.toast-enter-active { animation: bb-toast-in 0.3s ease; }
.toast-leave-active { transition: opacity 0.3s ease; }
.toast-leave-to { opacity: 0; }
</style>
