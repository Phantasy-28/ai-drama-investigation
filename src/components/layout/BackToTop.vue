<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useReducedMotion } from '@/composables/useReducedMotion.js'

const visible = ref(false)
const { isReducedMotion } = useReducedMotion()
let frame = 0

function update() {
  frame = 0
  visible.value = window.scrollY > window.innerHeight * 1.2
}

function schedule() {
  if (frame) return
  frame = requestAnimationFrame(update)
}

function scrollToTop() {
  window.scrollTo({
    top: 0,
    behavior: isReducedMotion.value ? 'auto' : 'smooth',
  })
}

onMounted(() => {
  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule)
  update()
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', schedule)
  window.removeEventListener('resize', schedule)
  if (frame) {
    cancelAnimationFrame(frame)
    frame = 0
  }
})
</script>

<template>
  <button
    v-show="visible"
    type="button"
    class="back-to-top"
    aria-label="回到顶部"
    title="回到顶部"
    @click="scrollToTop"
  >
    <span class="back-to-top__glyph" aria-hidden="true">↑</span>
  </button>
</template>

<style scoped>
.back-to-top {
  position: fixed;
  right: max(var(--space-4), env(safe-area-inset-right));
  bottom: max(var(--space-4), env(safe-area-inset-bottom));
  z-index: var(--z-back-top);
  display: grid;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  border: var(--border-width) solid var(--line);
  background: var(--paper);
  box-shadow: var(--shadow-2);
  color: var(--ink-dim);
  transition:
    color var(--duration-fast) var(--ease-out),
    border-color var(--duration-fast) var(--ease-out),
    transform var(--duration-fast) var(--ease-out);
}

.back-to-top:hover {
  border-color: var(--accent);
  color: var(--accent);
  transform: translateY(-2px);
}

.back-to-top__glyph {
  font-family: var(--font-mono);
  font-size: 1rem;
  line-height: 1;
}
</style>
