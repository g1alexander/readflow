<template>
  <footer
    v-if="$nav.currentPage > 1"
    class="absolute bottom-0 left-0 right-0 flex items-center justify-between px-14 pb-5"
    style="font-family: 'JetBrains Mono', monospace; font-size: 0.62rem; letter-spacing: 0.12em; color: var(--muted)"
  >
    <span>READ FLOW • PRESENTACIÓN DE PRODUCTO</span>
    <span style="color: var(--toread-ink)">{{ String($nav.currentPage).padStart(2, '0') }} / {{ String($nav.total).padStart(2, '0') }}</span>
  </footer>
</template>
