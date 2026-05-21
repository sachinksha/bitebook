# BiteBook — Vue 3 Learning Reference

This document maps the patterns used in BiteBook to the Vue 3 / Pinia ecosystem. Use it as a quick-reference for concepts you can find in the actual source code.

---

## 1. Composition API & `<script setup>`

BiteBook uses the modern `<script setup>` sugar throughout. Every component file has this shape:

```vue
<script setup lang="ts">
import { ref, computed } from 'vue';

// props declared with defineProps
const props = defineProps<{ title: string; count?: number }>();

// emits declared with defineEmits
const emit = defineEmits<{ update: [value: string]; close: [] }>();

// local reactive state
const isOpen = ref(false);

// derived state
const doubled = computed(() => (props.count ?? 0) * 2);
</script>

<template>
  <div>{{ props.title }}</div>
</template>
```

**Why `<script setup>`?**  
- Less boilerplate than the Options API
- Top-level `ref` / `computed` / `watch` are automatically returned to the template
- TypeScript inference works out of the box

**Where to look in BiteBook**: every `.vue` file under `src/components/`.

---

## 2. Reactivity: `ref` vs `reactive` vs `computed`

| Primitive | Type | Use when |
|---|---|---|
| `ref(value)` | `Ref<T>` | Wrapping primitives (strings, numbers, booleans) |
| `computed(() => …)` | `ComputedRef<T>` | Derived / memoised values |
| `reactive(obj)` | `Reactive<T>` | Whole objects (rarely needed with Pinia) |

BiteBook almost exclusively uses `ref` and `computed`. Deep objects live in Pinia stores.

```ts
// src/stores/food.ts
const data = ref<MealEntry[]>([]);
const loading = ref(true);

const suggestions = computed((): Suggestions => {
  const dc: Record<string, number> = {};
  data.value.forEach((r) => {
    if (r.dish) dc[r.dish] = (dc[r.dish] ?? 0) + 1;
  });
  // ...
});
```

---

## 3. Pinia — replacing React Context + custom hooks

In React, BiteBook used `createContext` + `useContext` + custom hooks for shared state. Vue uses **Pinia stores**.

### React → Vue mapping

| React pattern | Vue / Pinia equivalent |
|---|---|
| `createContext` + `useContext` | `defineStore` + `useXxxStore()` |
| `useState` | `ref` inside `defineStore` |
| `useCallback`, `useMemo` | functions and `computed` inside store |
| `useEffect` | `watch` / `watchEffect` / `onMounted` |
| `ReactDOM.createPortal` | `<Teleport to="body">` |

### Setup-style store pattern

```ts
// src/stores/toast.ts
import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useToastStore = defineStore('toast', () => {
  const toast = ref<ToastState | null>(null);

  const show = (msg: string, variant: 'success' | 'error' = 'success'): void => {
    toast.value = { msg, variant, id: Date.now() };
    setTimeout(() => { toast.value = null; }, 2800);
  };

  return { toast, show };
});
```

### Using a store in a component

```vue
<script setup lang="ts">
import { useToastStore } from '../stores/toast';

const toastStore = useToastStore();
</script>

<template>
  <div v-if="toastStore.toast">{{ toastStore.toast.msg }}</div>
</template>
```

---

## 4. Template syntax essentials

### Conditional rendering

```vue
<!-- v-if / v-else-if / v-else -->
<div v-if="loading">Loading…</div>
<div v-else-if="error">Error: {{ error }}</div>
<div v-else>Content</div>
```

### List rendering

```vue
<!-- v-for — always supply :key -->
<div v-for="item in items" :key="item.id">
  {{ item.name }}
</div>
```

### Two-way binding with `v-model`

```vue
<!-- binds to modelValue prop + update:modelValue emit -->
<AppInput v-model="dish" />
```

### Event handling

```vue
<button @click="save">Save</button>
<div @click.self="close">…</div>  <!-- .self modifier -->
<form @submit.prevent="submit">…</form>
```

### Dynamic classes

```vue
<div :class="['bb-btn', `bb-btn--${variant}`, { 'bb-btn--full': full }]" />
```

---

## 5. Component communication

### Props (parent → child)

```ts
// child
const props = defineProps<{
  meal: MealType;
  existing?: MealEntry;
}>();
```

```vue
<!-- parent -->
<MealCard :meal="'Lunch'" :existing="entry" />
```

### Emits (child → parent)

```ts
// child
const emit = defineEmits<{ save: [entry: MealEntryInput]; close: [] }>();
// ...
emit('save', entryData);
```

```vue
<!-- parent -->
<MealCard @save="handleSave" />
```

### Slots (composition / content projection)

```vue
<!-- SectionHeading.vue has a default slot and a named slot -->
<SectionHeading icon="📝">
  Daily Log
  <template #aside>
    <span>Streak badge</span>
  </template>
</SectionHeading>
```

---

## 6. Lifecycle hooks

```ts
import { onMounted, onUnmounted, watch } from 'vue';

// Runs after the component is added to the DOM
onMounted(() => {
  renderCharts();
});

// Cleanup before the component is removed
onUnmounted(() => {
  chartInstance?.destroy();
});

// React to reactive data changes
watch(
  () => foodStore.data,
  () => renderCharts(),
  { deep: true },
);
```

BiteBook uses `onMounted` / `onUnmounted` in `InsightsView.vue` to initialise and destroy Chart.js instances.

---

## 7. Teleport — moving DOM nodes

Vue's `<Teleport>` replaces React's `createPortal`. It renders content at a different point in the DOM (e.g., directly under `<body>`) while keeping it inside the component's reactive scope.

```vue
<!-- AppModal.vue -->
<template>
  <Teleport to="body">
    <div class="bb-modal-backdrop" @click.self="$emit('close')">
      <div class="bb-modal-panel">
        <slot />
      </div>
    </div>
  </Teleport>
</template>
```

---

## 8. Transitions and animations

Vue's `<Transition>` wraps a single element/component to animate enter/leave. BiteBook uses it for toasts and tab switching.

```vue
<Transition name="toast">
  <div v-if="toast" class="bb-toast">{{ toast.msg }}</div>
</Transition>
```

```css
/* Transition classes: name-enter-from, name-leave-to, etc. */
.toast-enter-active { animation: bb-toast-in 0.3s ease; }
.toast-leave-active { transition: opacity 0.3s ease; }
.toast-leave-to     { opacity: 0; }
```

For the view switch in `App.vue`:

```vue
<Transition name="fade-up" mode="out-in">
  <LogView v-if="active === 'log'" />
  <HistoryView v-else-if="active === 'history'" />
</Transition>
```

---

## 9. `v-model` on custom components

Custom `v-model` in Vue 3 uses the `modelValue` prop + `update:modelValue` emit convention.

```ts
// AppInput.vue
defineProps<{ modelValue?: string }>();
defineEmits<{ 'update:modelValue': [value: string] }>();
```

```vue
<input
  :value="modelValue"
  @input="$emit('update:modelValue', ($event.target as HTMLInputElement).value)"
/>
```

Usage:
```vue
<AppInput v-model="dish" />
<!-- equivalent to -->
<AppInput :modelValue="dish" @update:modelValue="dish = $event" />
```

---

## 10. Async operations and `watch`

BiteBook fetches Firestore data reactively using a `watch` on the auth user:

```ts
// App.vue
watch(
  () => authStore.user,
  async (user) => {
    if (user) {
      await foodStore.fetchData();
    } else {
      foodStore.data = [];
    }
  },
  { immediate: true },  // run on component mount too
);
```

The `immediate: true` option fires the watcher synchronously on setup, so you don't need a separate `onMounted` call for the initial fetch.

---

## 11. Theme system

BiteBook's dark-mode is entirely CSS-variable based. The `theme` store sets a `data-theme` attribute on `<html>`:

```ts
// stores/theme.ts
const applyTheme = (t: ThemeValue): void => {
  const root = document.documentElement;
  if (t === 'system') {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    root.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
  } else {
    root.setAttribute('data-theme', t);
  }
};
```

CSS then picks up the overrides:

```css
/* src/styles/app.css */
:root            { --bb-cream: #faf8f3; /* light values */ }
[data-theme="dark"] { --bb-cream: #0a0e11; /* dark overrides */ }
```

---

## 12. TypeScript patterns used

### Typed props with generics

```ts
defineProps<{ entry: MealEntry; idx: string }>();
```

### Type narrowing in templates

Because templates can't use TypeScript `as` casts, coerce at the emit site:

```vue
@switch="(tab) => (active = tab as ViewKey)"
```

### Non-null assertion in utilities

```ts
export const today = (): string => new Date().toISOString().split('T')[0]!;
```

---

## Recommended Learning Path

1. **Vue docs → Essentials** — https://vuejs.org/guide/essentials/
2. **Vue docs → Composition API FAQ** — https://vuejs.org/guide/extras/composition-api-faq
3. **Pinia docs** — https://pinia.vuejs.org/core-concepts/
4. **Vue docs → Built-in components** (Transition, Teleport, KeepAlive)
5. **Vite docs** — https://vite.dev/guide/

---

## Gotchas

| Issue | Fix |
|---|---|
| `ref.value` vs template auto-unwrapping | In `<script setup>`, access `.value`; in `<template>`, just use the ref name |
| Mutating props directly | Never mutate props — emit an event and let the parent update |
| `v-for` without `:key` | Vue will warn and re-render inefficiently; always provide a unique `:key` |
| Deep watchers | Use `{ deep: true }` only when you need to react to nested property changes |
| Async in `onMounted` | Wrap with `void` or make it an `async` arrow: `onMounted(async () => { … })` |
| `<Teleport>` target missing | The `to` target (`body`) must exist when the component renders; place Teleport inside `v-if` guards if needed |
