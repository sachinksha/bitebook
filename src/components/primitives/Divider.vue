<template>
  <hr
    class="divider"
    :style="style"
  >
</template>

<script setup lang="ts">
import type { CSSProperties } from 'vue';
import './Divider.css';

interface Props {
  style?: CSSProperties;
}

withDefaults(defineProps<Props>(), {});
</script>
