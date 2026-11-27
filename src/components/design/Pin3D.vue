<script setup>
import { computed } from 'vue'

/**
 * Pin3D —— 图钉 / 钉帽。
 * 径向高光 + 金属圈 + 投影 + 钉纸凹痕全部由 3d.css 的 .pin-3d 提供。
 * 用法：<Pin3D tone="brass" />；需要入场动画时由父级加 class="is-set"。
 */
const props = defineProps({
  /** brass | red | steel */
  tone: {
    type: String,
    default: 'brass',
    validator: (value) => ['brass', 'red', 'steel'].includes(value),
  },
  /** sm | md | lg */
  size: {
    type: String,
    default: 'md',
    validator: (value) => ['sm', 'md', 'lg'].includes(value),
  },
  /** 钉纸凹痕 */
  dimple: {
    type: Boolean,
    default: true,
  },
  /** 提供时作为图片名，供读屏识别；默认视为装饰 */
  label: {
    type: String,
    default: '',
  },
})

const toneClass = computed(() =>
  props.tone === 'brass' ? '' : `pin-3d--${props.tone}`,
)
const sizeClass = computed(() => (props.size === 'md' ? '' : `pin-3d--${props.size}`))
</script>

<template>
  <span
    class="pin-3d"
    :class="[toneClass, sizeClass, { 'pin-3d--dimple': dimple }]"
    :role="label ? 'img' : undefined"
    :aria-label="label || undefined"
    :aria-hidden="label ? undefined : 'true'"
  ></span>
</template>
