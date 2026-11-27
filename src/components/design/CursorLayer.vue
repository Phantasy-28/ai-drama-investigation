<script setup>
import { useCursor } from '@/composables/useCursor.js'

/**
 * CursorLayer —— 自定义光标层。
 * 挂在 App.vue 末尾（A 会话接入）；fixed + pointer-events:none，不拦截点击。
 * 触屏 / reduced / static 下 useCursor 自动关闭，本层不显示。
 */
const { visible, hovering, pressed, ringStyle, dotStyle } = useCursor()
</script>

<template>
  <Teleport to="body">
    <div
      class="cursor-layer"
      :class="{
        'is-visible': visible,
        'is-hover': hovering,
        'is-pressed': pressed,
      }"
      aria-hidden="true"
      data-cursor-layer
    >
      <span class="cursor-layer__ring" :style="ringStyle"></span>
      <span class="cursor-layer__dot" :style="dotStyle"></span>
    </div>
  </Teleport>
</template>
