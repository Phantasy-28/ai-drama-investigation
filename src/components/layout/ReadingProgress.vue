<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

const progress = ref(0)
const percent = computed(() => Math.round(progress.value * 100))
let frame = 0

function update() {
  frame = 0
  const doc = document.documentElement
  const max = doc.scrollHeight - window.innerHeight
  const value = max > 0 ? window.scrollY / max : 0
  progress.value = Math.min(Math.max(value, 0), 1)
}

function schedule() {
  if (frame) return
  frame = requestAnimationFrame(update)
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
  <div
    class="reading-progress"
    role="progressbar"
    aria-label="阅读进度"
    aria-valuemin="0"
    aria-valuemax="100"
    :aria-valuenow="percent"
    :aria-valuetext="`${percent}%`"
  >
    <span
      class="reading-progress__bar"
      :style="{ transform: `scaleX(${progress})` }"
      aria-hidden="true"
    ></span>
  </div>
</template>

<style scoped>
.reading-progress {
  position: fixed;
  top: 0;
  right: 0;
  left: var(--nav-width);
  z-index: var(--z-progress);
  height: var(--progress-height);
  background: transparent;
  pointer-events: none;
}

.reading-progress__bar {
  display: block;
  width: 100%;
  height: 100%;
  background: var(--accent);
  transform-origin: 0 50%;
  transition: transform 90ms linear;
  will-change: transform;
}

@media (max-width: 899px) {
  .reading-progress {
    top: calc(var(--mobile-bar-height) + env(safe-area-inset-top));
    left: 0;
    z-index: var(--z-mobile-bar);
  }
}
</style>
