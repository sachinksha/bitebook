<template>
  <input
    v-bind="$attrs"
    :class="{ 'inp-focused': focused }"
    class="inp"
    :style="inputStyle"
    :list="list"
    @focus="focused = true"
    @blur="focused = false"
  >
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import type { CSSProperties } from 'vue';
import { THEME } from '../../styles/theme';
import './Input.css';

interface Props {
  list?: string;
  style?: CSSProperties;
}

const props = withDefaults(defineProps<Props>(), {});

const focused = ref(false);

const inputStyle = computed(() => ({
  borderColor: focused.value ? THEME.color.sage : THEME.color.border,
  background: 'var(--bb-surface-secondary)',
  boxShadow: focused.value ? `0 0 0 3px ${THEME.color.sageLight}55` : 'none',
  ...props.style,
}));
</script>
