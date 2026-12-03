<script setup>
/**
 * WordcloudEvidence —— 证物 2-1 的红果端 / 抖音端词频图。
 *
 * 两张图已不再使用静态截图 + 透明热区，而是把参考页
 * wordfreq_hongguo_interactive.html / wordfreq_douyin_interactive.html
 * 的真实 DOM 数据（气泡、词组坐标与配色）重建为 Vue 节点，
 * 由 WordfreqChart 按 1240 × 1000 画布等比缩放呈现。
 *
 * `charts` 为新的图表数据入口；`images` 是 PleasureChapter 既有的传参名，
 * 保留它只为不改动章节组件，内容已是图表对象而非图片。
 */
import { computed } from 'vue'
import WordfreqChart from './WordfreqChart.vue'

const props = defineProps({
  charts: {
    type: Array,
    default: () => [],
  },
  images: {
    type: Array,
    default: () => [],
  },
})

const chartList = computed(() =>
  (props.charts.length ? props.charts : props.images).filter(Boolean),
)
</script>

<template>
  <div v-if="chartList.length" class="wordcloud">
    <WordfreqChart
      v-for="chart in chartList"
      :key="chart.id"
      :chart="chart"
    />
  </div>
</template>

<style scoped>
.wordcloud {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: clamp(1.1rem, 2.4vw, 1.7rem);
  min-width: 0;
  margin-top: clamp(1rem, 2.2vw, 1.45rem);
}

@media (max-width: 640px) {
  .wordcloud {
    gap: 1.4rem;
    margin-top: 0.95rem;
  }
}
</style>
