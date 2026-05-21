<template>
  <div style="display: none">
    <datalist id="bb-dishes">
      <option
        v-for="d in dishes"
        :key="d"
        :value="d"
      />
    </datalist>
    <datalist id="bb-persons">
      <option
        v-for="p in persons"
        :key="p"
        :value="p"
      />
    </datalist>
  </div>
</template>

<script setup lang="ts">
interface Props {
  dishes: string[];
  persons: string[];
}

withDefaults(defineProps<Props>(), {});
</script>
