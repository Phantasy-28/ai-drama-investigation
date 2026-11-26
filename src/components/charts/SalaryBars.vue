<script setup>
/**
 * 证物 3-1：一位编剧的工资条。
 * 数据来自 src/data/chapters/spring.js 的 CREATOR.salary.bars（只读）。
 * 条形用 CSS，数字用 rAF 滚动；reduced/static 直接落最终态。
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useReducedMotion } from '@/composables/useReducedMotion.js'
import { CREATOR } from '@/data/chapters/spring.js'

const bars = CREATOR.salary.bars
const finalValues = bars.map((bar) => bar.value)
const finalHeights = bars.map((bar) => bar.height)

const { isReducedMotion } = useReducedMotion()

const rootRef = ref(null)
const values = ref(isReducedMotion.value ? finalValues.slice() : finalValues.map(() => 0))
const heights = ref(isReducedMotion.value ? finalHeights.slice() : finalHeights.map(() => 0))

const numberFormat = new Intl.NumberFormat('en-US')
const DURATION = 1200

const displayTexts = computed(() =>
  bars.map((bar, index) => {
    const current = numberFormat.format(Math.round(values.value[index]))
    // 单位（「元」）沿用数据里的 valueText，避免在组件里另写文案。
    return bar.valueText.replace(/^[\d,]+/, current)
  }),
)

let observer = null
let frameId = 0
let startTime = 0
let played = false

function settle() {
  if (frameId) {
    cancelAnimationFrame(frameId)
    frameId = 0
  }
  values.value = finalValues.slice()
  heights.value = finalHeights.slice()
}

function step(now) {
  if (!startTime) startTime = now
  const progress = Math.min((now - startTime) / DURATION, 1)
  const eased = 1 - Math.pow(1 - progress, 3)
  values.value = finalValues.map((value) => value * eased)

  if (progress < 1 && !isReducedMotion.value) {
    frameId = requestAnimationFrame(step)
  } else {
    settle()
  }
}

function play() {
  if (played || isReducedMotion.value) return
  played = true
  startTime = 0
  heights.value = finalHeights.slice()
  frameId = requestAnimationFrame(step)
}

onMounted(() => {
  if (isReducedMotion.value) {
    settle()
    return
  }

  if (typeof IntersectionObserver !== 'function' || !rootRef.value) {
    play()
    return
  }

  observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return
      if (observer) {
        observer.disconnect()
        observer = null
      }
      play()
    },
    { threshold: 0.25 },
  )
  observer.observe(rootRef.value)
})

watch(isReducedMotion, (reduced) => {
  if (!reduced) return
  if (observer) {
    observer.disconnect()
    observer = null
  }
  settle()
})

onBeforeUnmount(() => {
  if (frameId) {
    cancelAnimationFrame(frameId)
    frameId = 0
  }
  if (observer) {
    observer.disconnect()
    observer = null
  }
})
</script>

<template>
  <div ref="rootRef" class="salary-bars" :class="{ 'is-reduced': isReducedMotion }">
    <div
      v-for="(bar, index) in bars"
      :key="bar.label"
      class="sal-col"
      :class="`sal-col--${bar.cls}`"
    >
      <div class="sal-val">
        <span class="sal-amount">{{ displayTexts[index] }}</span>
        <span v-if="bar.delta" class="sal-delta">{{ bar.delta }}</span>
      </div>

      <div class="sal-plot">
        <span class="sal-bar" :style="{ height: `${heights[index]}px` }" aria-hidden="true"></span>
      </div>

      <div class="sal-label">
        {{ bar.label }}<br />
        <small>{{ bar.cap }}</small>
      </div>
    </div>
  </div>
</template>

<style scoped>
.salary-bars {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: clamp(0.75rem, 4vw, 2rem);
  width: 100%;
  max-width: 42rem;
  margin: 0.75rem auto 0;
}

.sal-col {
  display: flex;
  flex: 1 1 0;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  min-width: 0;
  max-width: 8rem;
}

.sal-val {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: center;
  gap: 0 0.3em;
  min-height: 2.5em;
  color: var(--accent);
  font-family: var(--font-mono);
  font-size: clamp(0.95rem, 2.4vw, 1.3rem);
  font-weight: 900;
  font-variant-numeric: tabular-nums;
  line-height: 1.2;
  text-align: center;
}

.sal-col--down .sal-val {
  color: var(--alert);
}

.sal-amount {
  white-space: nowrap;
}

.sal-delta {
  color: var(--alert);
  font-size: 0.8em;
}

.sal-plot {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  width: 100%;
  height: 7.5rem;
}

.sal-bar {
  display: block;
  width: min(4.875rem, 70%);
  border-radius: var(--radius-md) var(--radius-md) 0 0;
  background: linear-gradient(
    180deg,
    var(--accent),
    color-mix(in srgb, var(--accent) 58%, var(--bg))
  );
  transition: height 1.2s cubic-bezier(0.2, 0.8, 0.2, 1);
}

.sal-col--down .sal-bar {
  background: linear-gradient(
    180deg,
    var(--alert),
    color-mix(in srgb, var(--alert) 62%, var(--bg))
  );
}

.is-reduced .sal-bar {
  transition: none;
}

.sal-label {
  min-height: 4.5em;
  color: var(--ink-dim);
  font-size: clamp(0.78rem, 1.5vw, 0.9rem);
  line-height: 1.55;
  text-align: center;
  overflow-wrap: anywhere;
}

.sal-label small {
  font-size: 0.86em;
  opacity: 0.85;
}

@media (prefers-reduced-motion: reduce) {
  .sal-bar {
    transition: none;
  }
}
</style>
