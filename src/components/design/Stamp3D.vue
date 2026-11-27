<script setup>
import { computed } from 'vue'

/**
 * Stamp3D —— 火漆 / 墨印 / 黄铜章。
 * 材质与压痕由 3d.css 提供；props 只保留内容、色号、尺寸与状态。
 * 盖章动画：传入 :stamped="true" 即播一次 wax-stamp / ink-stamp。
 */
const props = defineProps({
  /** 章面文字（通常 2–4 字） */
  text: {
    type: String,
    default: '',
  },
  /** wax：圆形火漆；ink：矩形墨章；ink-soft：轻压痕；brass：黄铜章 */
  tone: {
    type: String,
    default: 'wax',
    validator: (value) => ['wax', 'ink', 'ink-soft', 'brass'].includes(value),
  },
  /** sm | md | lg */
  size: {
    type: String,
    default: 'md',
    validator: (value) => ['sm', 'md', 'lg'].includes(value),
  },
  /** 倾斜角度（deg） */
  angle: {
    type: Number,
    default: -7,
  },
  /** 父级控制“已盖章”动画 */
  stamped: {
    type: Boolean,
    default: false,
  },
  /** 允许 hover / active 的压下回弹 */
  interactive: {
    type: Boolean,
    default: false,
  },
  /** 提供时作为图片名，供读屏识别；默认视为装饰 */
  label: {
    type: String,
    default: '',
  },
})

const isWax = computed(() => props.tone === 'wax')
const rootClass = computed(() => {
  if (isWax.value) {
    return ['wax-seal', props.size === 'md' ? '' : `wax-seal--${props.size}`]
  }
  return [
    'stamp-3d',
    props.tone === 'brass' ? 'stamp-3d--brass' : '',
    props.tone === 'ink-soft' ? 'stamp-3d--ink-soft' : '',
    props.size === 'md' ? '' : `stamp-3d--${props.size}`,
  ]
})
const styleVars = computed(() => {
  const angle = `${props.angle}deg`
  return isWax.value ? { '--seal-angle': angle } : { '--stamp-angle': angle }
})
</script>

<template>
  <span
    :class="[
      rootClass,
      {
        'is-stamped': stamped,
        'is-interactive': interactive,
      },
    ]"
    :style="styleVars"
    :role="label ? 'img' : undefined"
    :aria-label="label || undefined"
    :aria-hidden="label ? undefined : 'true'"
  >
    <span class="wax-seal__text" v-if="isWax">{{ text }}</span>
    <span v-else>{{ text }}</span>
  </span>
</template>
