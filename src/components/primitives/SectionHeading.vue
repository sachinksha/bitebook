<script setup lang="ts">
defineProps<{
  icon: string;
  iconBg?: string;
}>();
</script>

<template>
  <div class="bb-section-heading">
    <div class="bb-section-head-left">
      <span
        class="bb-section-icon"
        :style="{ background: iconBg ?? 'var(--bb-sage-pale)' }"
      >
        {{ icon }}
      </span>
      <span class="bb-section-title">
        <slot />
      </span>
    </div>
    <div v-if="$slots.aside">
      <slot name="aside" />
    </div>
  </div>
</template>
