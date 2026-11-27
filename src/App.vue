<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch, watchEffect } from 'vue'
import BootCover from '@/components/cover/BootCover.vue'
import SceneNavRail from '@/components/scene/SceneNavRail.vue'
import SceneStage from '@/components/scene/SceneStage.vue'
import StaticReader from '@/components/scene/StaticReader.vue'
import CursorLayer from '@/components/design/CursorLayer.vue'
import { useReducedMotion } from '@/composables/useReducedMotion.js'
import { useSessionClock } from '@/composables/useSessionClock.js'

/**
 * App —— 幕式舞台壳。
 *
 * full：开屏 → 场景导航 + 舞台（一次只挂当前主幕）；
 * static / reduced：开屏 inline + StaticReader 文档流（hero → sources）。
 * boot 期间 nav/stage 不挂载，监听 cover:entered 事件解锁。
 */

const { motion } = useReducedMotion()

// 从进入 / 刷新开始计时（CapacityAct 之后接入）。
useSessionClock()

const sceneMode = computed(() => motion.value === 'full')
const booting = ref(true)

function handleCoverEntered() {
  booting.value = false
}

function syncSceneModeAttribute() {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  if (motion.value === 'full') root.setAttribute('data-scene-mode', '1')
  else root.removeAttribute('data-scene-mode')
}

watchEffect(syncSceneModeAttribute)

watch(sceneMode, (value) => {
  if (!value) {
    booting.value = false
  } else if (typeof document !== 'undefined' && document.documentElement.dataset.coverEntered === '1') {
    booting.value = false
  }
})

onMounted(() => {
  window.addEventListener('cover:entered', handleCoverEntered)
  if (typeof document !== 'undefined' && document.documentElement.dataset.coverEntered === '1') {
    booting.value = false
  }
  if (!sceneMode.value) {
    booting.value = false
    if (typeof document !== 'undefined') document.documentElement.removeAttribute('data-scene-mode')
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('cover:entered', handleCoverEntered)
})
</script>

<template>
  <BootCover />

  <template v-if="sceneMode">
    <SceneNavRail v-if="!booting" />
    <SceneStage v-if="!booting" />
    <CursorLayer />
  </template>

  <StaticReader v-else />
</template>
