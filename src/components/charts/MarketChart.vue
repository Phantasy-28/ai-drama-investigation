<script>
// EChart.vue 未注册 markLine（本图需要「2024 年电影票房 425 亿元」基准线），在本组件按需补注册。
import { use } from 'echarts/core'
import { MarkLineComponent } from 'echarts/components'

use([MarkLineComponent])
</script>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import EChart from './EChart.vue'
import { useTheme } from '@/composables/useTheme.js'
import { useReducedMotion } from '@/composables/useReducedMotion.js'
import { buildMarketOption } from '@/data/charts.js'
import { CAPACITY } from '@/data/chapters/spring.js'

const props = defineProps({
  height: {
    type: String,
    default: '',
  },
  ariaLabel: {
    type: String,
    default: '',
  },
})

const { palette } = useTheme()
const { isReducedMotion } = useReducedMotion()

const rootRef = ref(null)
const compact = ref(false)

let resizeObserver = null

function applyWidth(width) {
  const next = typeof width === 'number' && width > 0 && width < 540
  if (next !== compact.value) compact.value = next
}

onMounted(() => {
  const el = rootRef.value
  if (!el) return

  applyWidth(el.clientWidth)
  if (typeof ResizeObserver !== 'function') return

  resizeObserver = new ResizeObserver((entries) => {
    const entry = entries[0]
    if (!entry) return
    applyWidth(entry.contentRect ? entry.contentRect.width : entry.target.clientWidth)
  })
  resizeObserver.observe(el)
})

onBeforeUnmount(() => {
  if (!resizeObserver) return
  resizeObserver.disconnect()
  resizeObserver = null
})

const chartHeight = computed(() => props.height || (compact.value ? '300px' : '380px'))

const option = computed(() => ({
  ...buildMarketOption(palette.value, { compact: compact.value }),
  animation: !isReducedMotion.value,
}))

const resolvedAriaLabel = computed(() => props.ariaLabel || CAPACITY.market.title)
</script>

<template>
  <div ref="rootRef" class="chart-shell">
    <EChart
      :option="option"
      :height="chartHeight"
      :aria-label="resolvedAriaLabel"
      :lazy="!isReducedMotion"
    />
  </div>
</template>

<style scoped>
.chart-shell {
  width: 100%;
  min-width: 0;
}
</style>
