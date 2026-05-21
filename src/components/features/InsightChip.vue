<script setup lang="ts">
defineProps<{
  emoji: string;
  label: string;
  value: string;
  sub: string;
  bg: string;
  accent: string;
}>();
</script>

<template>
  <div class="bb-insight-chip" :style="{ background: bg, borderColor: `${accent}33` }">
    <div class="bb-insight-chip-label">{{ emoji }} {{ label }}</div>
    <div class="bb-insight-chip-value">{{ value || '—' }}</div>
    <div class="bb-insight-chip-sub">{{ sub }}</div>
  </div>
</template>

<style>
.bb-insight-chip {
  min-width: 0;
  border: 1.5px solid var(--bb-border);
  border-radius: var(--bb-r-md);
  padding: 0.6rem 0.75rem;
}
.bb-insight-chip-label {
  font-size: 0.875rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--bb-ink-muted);
  margin-bottom: 0.2rem;
}
.bb-insight-chip-value {
  font-family: var(--bb-font-display);
  font-size: 1.15rem;
  font-weight: 700;
  color: var(--bb-ink);
  margin-bottom: 0.1rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.bb-insight-chip-sub {
  font-size: 0.875rem;
  color: var(--bb-ink-muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
