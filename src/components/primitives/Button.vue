<template>
  <button
    :class="`btn btn-${variant} btn-${size}`"
    :style="buttonStyle"
    :disabled="disabled"
    :type="type"
    :title="title"
    @click="$emit('click')"
  >
    <slot />
  </button>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { CSSProperties } from 'vue';
import { THEME } from '../../styles/theme';
import './Button.css';

interface VariantStyle {
  bg: string;
  color: string;
  border: string;
  hover: string;
}

interface Props {
  variant?: 'default' | 'primary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  full?: boolean;
  disabled?: boolean;
  style?: CSSProperties;
  title?: string;
  type?: 'button' | 'submit' | 'reset';
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'default',
  size: 'md',
  type: 'button',
});

const variants: Record<string, VariantStyle> = {
  default: {
    bg: THEME.color.white,
    color: THEME.color.inkSoft,
    border: THEME.color.border,
    hover: THEME.color.creamDark,
  },
  primary: {
    bg: THEME.color.sage,
    color: '#fff',
    border: THEME.color.sage,
    hover: THEME.color.sageMid,
  },
  ghost: {
    bg: 'transparent',
    color: THEME.color.inkSoft,
    border: 'transparent',
    hover: THEME.color.cream,
  },
  danger: {
    bg: THEME.color.terra,
    color: '#fff',
    border: THEME.color.terra,
    hover: THEME.color.terraMid,
  },
};

const buttonStyle = computed(() => {
  const variant = variants[props.variant] || variants.default;
  return {
    backgroundColor: variant.bg,
    color: variant.color,
    borderColor: variant.border,
    width: props.full ? '100%' : undefined,
    ...props.style,
  };
});

defineEmits<{
  click: [];
}>();
</script>
