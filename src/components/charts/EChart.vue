<script setup>
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { init, use } from 'echarts/core'
import { BarChart, LineChart, PieChart } from 'echarts/charts'
import {
  GraphicComponent,
  GridComponent,
  LegendComponent,
  TooltipComponent,
} from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import { useReducedMotion } from '@/composables/useReducedMotion.js'

use([
  BarChart,
  LineChart,
  PieChart,
  GridComponent,
  TooltipComponent,
  LegendComponent,
  GraphicComponent,
  CanvasRenderer,
])

const props = defineProps({
  option: {
    type: Object,
    default: () => ({}),
  },
  height: {
    type: String,
    default: '360px',
  },
  ariaLabel: {
    type: String,
    default: '数据图表',
  },
  lazy: {
    type: Boolean,
    default: true,
  },
})

const { isReducedMotion } = useReducedMotion()

const chartRoot = ref(null)
const chart = shallowRef(null)
const initialized = ref(false)

let intersectionObserver = null
let resizeObserver = null
let windowResizeBound = false

const containerStyle = computed(() => ({ height: props.height }))

function buildOption() {
  const source = props.option && typeof props.option === 'object' ? props.option : {}
  const option = { ...source }

  if (isReducedMotion.value) {
    option.animation = false
  } else if (option.animation === undefined) {
    option.animation = true
  }

  return option
}

function ensureChart() {
  if (chart.value || !chartRoot.value) return

  chart.value = init(chartRoot.value, null, {
    renderer: 'canvas',
    devicePixelRatio: Math.min(window.devicePixelRatio || 1, 2),
  })
  chart.value.setOption(buildOption(), { notMerge: true })
  initialized.value = true

  if (intersectionObserver) {
    intersectionObserver.disconnect()
    intersectionObserver = null
  }
}

function handleWindowResize() {
  chart.value?.resize()
}

onMounted(() => {
  if (!chartRoot.value) return

  if (typeof ResizeObserver === 'function') {
    resizeObserver = new ResizeObserver(() => {
      if (chart.value) chart.value.resize()
    })
    resizeObserver.observe(chartRoot.value)
  } else {
    window.addEventListener('resize', handleWindowResize)
    windowResizeBound = true
  }

  if (props.lazy && typeof IntersectionObserver === 'function') {
    intersectionObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) ensureChart()
      },
      { root: null, rootMargin: '240px 0px', threshold: 0.01 },
    )
    intersectionObserver.observe(chartRoot.value)
  } else {
    ensureChart()
  }
})

watch(
  () => props.option,
  () => {
    if (!chart.value) return
    chart.value.setOption(buildOption(), { notMerge: true })
  },
  { deep: true },
)

watch(isReducedMotion, () => {
  if (!chart.value) return
  chart.value.setOption(buildOption(), { notMerge: true })
})

watch(
  () => props.height,
  () => {
    if (!chart.value) return
    requestAnimationFrame(() => chart.value?.resize())
  },
)

onBeforeUnmount(() => {
  if (intersectionObserver) {
    intersectionObserver.disconnect()
    intersectionObserver = null
  }

  if (resizeObserver) {
    resizeObserver.disconnect()
    resizeObserver = null
  }

  if (windowResizeBound) {
    window.removeEventListener('resize', handleWindowResize)
    windowResizeBound = false
  }

  if (chart.value) {
    chart.value.dispose()
    chart.value = null
  }

  initialized.value = false
})

defineExpose({ ensureChart, initialized })
</script>

<template>
  <div
    ref="chartRoot"
    class="echart"
    role="img"
    :aria-label="ariaLabel"
    :style="containerStyle"
  ></div>
</template>

<style scoped>
.echart {
  width: 100%;
  min-height: 12rem;
  overflow: hidden;
}
</style>
