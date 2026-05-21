<template>
  <div
    v-if="toast"
    :key="toastKey"
    class="toast"
    :style="toastStyle"
  >
    {{ toast.message }}
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import type { Toast } from '../../stores/toastStore';
import { THEME } from '../../styles/theme';
import './Toast.css';

interface Props {
  toast: Toast | null;
}

const props = defineProps<Props>();

const toastKey = ref(0);

const toastStyle = computed(() => {
  const isErr = props.toast?.variant === 'error';
  return {
    background: isErr ? THEME.color.terra : THEME.color.sage,
  };
});
</script>
