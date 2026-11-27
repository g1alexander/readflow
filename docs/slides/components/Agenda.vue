<script setup lang="ts">
defineProps<{ active?: number }>()

const items = [
  'Problema',
  'Solución',
  'Demo',
  'Presentación de arquitectura',
  'Aprendizajes, desafíos y hacia dónde va este proyecto',
  'Preguntas',
]
</script>

<template>
  <div class="flex flex-col gap-2.5">
    <div
      v-for="(item, i) in items"
      :key="item"
      class="card flex items-center gap-4 !py-2.5 transition"
      :style="active && active !== i + 1 ? 'opacity:.4' : ''"
    >
      <span class="num">{{ i + 1 }}</span>
      <span class="font-medium" style="color: var(--ink)">{{ item }}</span>
    </div>
  </div>
</template>
