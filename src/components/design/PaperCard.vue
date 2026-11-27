<script setup>
import { computed } from 'vue'

/**
 * PaperCard —— 立体纸卡外壳。
 * 只负责 .paper-card-3d 的材质、圆角与 hover 抬升；
 * 内部排版、图钉、印章由内容组件通过插槽放入（可用 Pin3D / Stamp3D）。
 */
const props = defineProps({
  /** 语义标签：article / section / div / a / button */
  as: {
    type: String,
    default: 'article',
  },
  /** paper | kraft | evidence */
  tone: {
    type: String,
    default: 'paper',
    validator: (value) => ['paper', 'kraft', 'evidence'].includes(value),
  },
  /** 是否作为可点击纸卡（加 hover 抬升与焦点环） */
  interactive: {
    type: Boolean,
    default: false,
  },
  /** 静态倾斜角度（deg）；hover 时回正 */
  rotate: {
    type: Number,
    default: 0,
  },
})

const toneClass = computed(() =>
  props.tone === 'paper' ? '' : `paper-card-3d--${props.tone}`,
)
const styleVars = computed(() => ({ '--pc-rotate': `${props.rotate}deg` }))
</script>

<template>
  <component
    :is="as"
    class="paper-card-3d"
    :class="[toneClass, { 'is-interactive': interactive }]"
    :style="styleVars"
  >
    <slot />
  </component>
</template>
