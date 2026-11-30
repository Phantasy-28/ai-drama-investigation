<script setup>
import { computed, onBeforeUnmount, onMounted, ref, useId } from 'vue'
import { newMedia } from '@/assets/new/media.js'

/**
 * 证物 1-1 · 双图拖动分割线 + 两段证物视频。
 *
 * 两张竖图（虚构本人 / 虚构反派）叠在同一 2:3 取景框里，左侧图用
 * clip-path 按分割线裁切；鼠标 / 触摸拖动分割线，键盘聚焦圆形手柄后
 * 用 ← → / Home / End 调整。默认 50%，不做自动切换，也没有重放按钮。
 * 图片按 2:3 原比例铺满取景框：不裁人物、不出现 letterbox，且均为
 * loading="lazy" decoding="async"。
 *
 * 两段竖屏视频使用压缩 MP4 + WebP poster；初始不写 src、preload="none"，
 * 进入视口才注入 src 并播放，离开视口暂停，回到视口续播。
 * 卸载时断开 IntersectionObserver 并暂停视频。
 */

const props = defineProps({
  frames: {
    type: Array,
    default: () => [],
  },
  videos: {
    type: Array,
    default: () => [],
  },
  note: {
    type: String,
    default: '',
  },
})

const hintId = useId()
const compareEl = ref(null)
const videosEl = ref(null)

const frameList = computed(() =>
  props.frames
    .map((frame) => ({
      ...frame,
      src: newMedia.intake[frame.mediaKey] || '',
    }))
    .filter((frame) => frame.src),
)

const leftFrame = computed(() => frameList.value[0] || null)
const rightFrame = computed(() => frameList.value[1] || null)
const hasCompare = computed(() => Boolean(leftFrame.value && rightFrame.value))

const videoList = computed(() =>
  props.videos
    .map((video) => ({
      ...video,
      src: newMedia.intake[video.mediaKey] || '',
      poster: newMedia.intake[video.posterKey] || '',
    }))
    .filter((video) => video.src),
)

/* ---------- 拖动分割线 ---------- */

const split = ref(50)
const splitRounded = computed(() => Math.round(split.value))

const splitValueText = computed(() => {
  if (!hasCompare.value) return ''
  const left = leftFrame.value.label || '左图'
  const right = rightFrame.value.label || '右图'
  return `${left} ${splitRounded.value}%，${right} ${100 - splitRounded.value}%`
})

const compareLabel = computed(() => {
  if (!hasCompare.value) return ''
  const left = leftFrame.value.label || '左图'
  const right = rightFrame.value.label || '右图'
  return `拖动分割线，对比${left}与${right}`
})

let dragging = false
let horizontalDrag = false
let pointerId = null
let dragStartX = 0

function clampSplit(value) {
  return Math.max(0, Math.min(100, value))
}

function setSplitFromClientX(clientX) {
  const rect = compareEl.value?.getBoundingClientRect()
  if (!rect || !rect.width) return
  split.value = clampSplit(((clientX - rect.left) / rect.width) * 100)
}

function onPointerDown(event) {
  if (event.isPrimary === false) return
  if (event.pointerType === 'mouse' && event.button !== 0) return

  dragging = true
  horizontalDrag = false
  pointerId = event.pointerId
  dragStartX = event.clientX

  const el = compareEl.value
  if (el && typeof el.setPointerCapture === 'function') {
    try {
      el.setPointerCapture(event.pointerId)
    } catch (error) {
      /* 指针捕获不可用时仍可拖动，只是移出画面后会中断 */
    }
  }
}

function onPointerMove(event) {
  if (!dragging || event.pointerId !== pointerId) return

  if (!horizontalDrag && Math.abs(event.clientX - dragStartX) < 3) return
  horizontalDrag = true
  if (event.cancelable) event.preventDefault()
  setSplitFromClientX(event.clientX)
}

function onPointerUp(event) {
  if (!dragging) return

  if (horizontalDrag) setSplitFromClientX(event.clientX)
  releasePointer(event.pointerId)
}

function onPointerCancel(event) {
  if (!dragging) return
  releasePointer(event.pointerId)
}

function onPointerLost() {
  dragging = false
  horizontalDrag = false
  pointerId = null
}

function releasePointer(id) {
  dragging = false
  horizontalDrag = false

  const el = compareEl.value
  if (el && typeof el.releasePointerCapture === 'function' && id !== null) {
    try {
      el.releasePointerCapture(id)
    } catch (error) {
      /* 已自动释放 */
    }
  }
  pointerId = null
}

function onHandleKeydown(event) {
  const step = event.shiftKey ? 10 : 4
  const key = event.key

  if (key === 'ArrowLeft' || key === 'ArrowDown') {
    event.preventDefault()
    split.value = clampSplit(split.value - step)
    return
  }
  if (key === 'ArrowRight' || key === 'ArrowUp') {
    event.preventDefault()
    split.value = clampSplit(split.value + step)
    return
  }
  if (key === 'Home') {
    event.preventDefault()
    split.value = 0
    return
  }
  if (key === 'End') {
    event.preventDefault()
    split.value = 100
  }
}

/* ---------- 视频懒加载 ---------- */

let videoObserver = null

function playVideo(video) {
  if (!video) return

  const src = video.dataset.src
  if (src && video.dataset.loaded !== '1') {
    video.dataset.loaded = '1'
    video.src = src
    try {
      video.load()
    } catch (error) {
      /* load() 失败时保持 poster */
    }
  }

  video.muted = true
  try {
    const result = video.play()
    if (result && typeof result.catch === 'function') result.catch(() => {})
  } catch (error) {
    /* 自动播放被策略拦下时保持 poster，用户仍能看到首帧 */
  }
}

function pauseVideo(video) {
  if (video && !video.paused) video.pause()
}

onMounted(() => {
  if (!videoList.value.length || !videosEl.value) return

  const videos = Array.from(videosEl.value.querySelectorAll('video'))
  if (!videos.length) return

  if (typeof window.IntersectionObserver !== 'function') {
    videos.forEach(playVideo)
    return
  }

  videoObserver = new window.IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) playVideo(entry.target)
        else pauseVideo(entry.target)
      })
    },
    { threshold: 0.2 },
  )

  videos.forEach((video) => videoObserver.observe(video))
})

onBeforeUnmount(() => {
  if (videoObserver) {
    videoObserver.disconnect()
    videoObserver = null
  }
  if (videosEl.value) {
    videosEl.value.querySelectorAll('video').forEach((video) => video.pause())
  }
})
</script>

<template>
  <div class="iev">
    <!-- 两张证的拖动分割线：左 虚构本人 / 右 虚构反派 -->
    <figure v-if="hasCompare" class="iev__compare-block">
      <div
        ref="compareEl"
        class="iev__compare"
        :style="{ '--split': `${split}%` }"
        @pointerdown="onPointerDown"
        @pointermove="onPointerMove"
        @pointerup="onPointerUp"
        @pointercancel="onPointerCancel"
        @lostpointercapture="onPointerLost"
      >
        <img
          class="iev__compare-img iev__compare-img--base"
          :src="rightFrame.src"
          :alt="rightFrame.alt"
          width="900"
          height="1350"
          loading="lazy"
          decoding="async"
          draggable="false"
        />
        <img
          class="iev__compare-img iev__compare-img--top"
          :src="leftFrame.src"
          :alt="leftFrame.alt"
          width="900"
          height="1350"
          loading="lazy"
          decoding="async"
          draggable="false"
        />

        <span class="iev__compare-label iev__compare-label--left">
          {{ leftFrame.label }}
        </span>
        <span class="iev__compare-label iev__compare-label--right">
          {{ rightFrame.label }}
        </span>

        <span class="iev__compare-divider" aria-hidden="true"></span>

        <div
          class="iev__compare-handle"
          role="slider"
          tabindex="0"
          aria-orientation="horizontal"
          aria-valuemin="0"
          aria-valuemax="100"
          :aria-valuenow="splitRounded"
          :aria-valuetext="splitValueText"
          :aria-label="compareLabel"
          :aria-describedby="`${hintId}-compare-hint`"
          @keydown="onHandleKeydown"
        >
          <span class="iev__compare-grip" aria-hidden="true">↔</span>
        </div>
      </div>

      <figcaption :id="`${hintId}-compare-hint`" class="iev__compare-cap">
        拖动中间的分割线，或聚焦圆形手柄后按 ← → 对比两张证物图
      </figcaption>
    </figure>

    <p v-if="note" class="iev__note">{{ note }}</p>

    <!-- 两段竖屏证物视频：等宽 9:16 卡片，进入视口才加载 -->
    <div v-if="videoList.length" ref="videosEl" class="iev__videos">
      <figure
        v-for="video in videoList"
        :key="video.id || video.mediaKey"
        class="iev__video"
      >
        <div class="iev__video-card">
          <video
            :data-src="video.src"
            :poster="video.poster || undefined"
            :aria-label="video.caption"
            muted
            loop
            playsinline
            preload="none"
            width="540"
            height="960"
          ></video>
        </div>
        <figcaption class="iev__video-cap">{{ video.caption }}</figcaption>
      </figure>
    </div>
  </div>
</template>

<style scoped>
.iev {
  --iev-dark: #050c0a;
  --iev-edge: #0b1512;
  --iev-ink: #f1e2c2;
  min-width: 0;
  margin-top: clamp(0.9rem, 2vw, 1.3rem);
}

/* ============================================================
   双图拖动对比：2:3 原比例，左图按分割线裁切
   ============================================================ */

.iev__compare-block {
  min-width: 0;
  margin: 0;
}

.iev__compare {
  position: relative;
  width: min(100%, 27rem);
  margin-inline: auto;
  aspect-ratio: 2 / 3;
  overflow: hidden;
  border: 1px solid color-mix(in srgb, var(--gold) 36%, #000);
  border-radius: var(--radius-card);
  background: var(--iev-dark);
  box-shadow:
    var(--shadow-1),
    inset 0 0 0 1px rgba(240, 217, 168, 0.08);
  cursor: ew-resize;
  touch-action: pan-y;
  user-select: none;
  -webkit-user-select: none;
  isolation: isolate;
}

.iev__compare-img {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  max-width: none;
  object-fit: cover;
  object-position: center;
  pointer-events: none;
  -webkit-user-drag: none;
}

.iev__compare-img--base {
  filter: saturate(0.94) contrast(1.02);
}

.iev__compare-img--top {
  clip-path: inset(0 calc(100% - var(--split)) 0 0);
}

.iev__compare-label {
  position: absolute;
  top: clamp(0.55rem, 1.4vw, 0.8rem);
  z-index: 2;
  padding: 0.24rem 0.5rem;
  border: 1px solid color-mix(in srgb, var(--gold) 34%, transparent);
  border-radius: var(--radius-xs);
  background: rgba(9, 7, 5, 0.66);
  color: #f2e2c2;
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.08em;
  line-height: 1.5;
  pointer-events: none;
  backdrop-filter: blur(3px);
}

.iev__compare-label--left {
  left: clamp(0.55rem, 1.4vw, 0.8rem);
}

.iev__compare-label--right {
  right: clamp(0.55rem, 1.4vw, 0.8rem);
}

.iev__compare-divider {
  position: absolute;
  top: 0;
  bottom: 0;
  left: var(--split);
  z-index: 3;
  width: 2px;
  margin-left: -1px;
  background: linear-gradient(
    180deg,
    transparent 0%,
    #f0d9a8 7%,
    #f0d9a8 93%,
    transparent 100%
  );
  box-shadow: 0 0 16px rgba(255, 222, 160, 0.5);
  pointer-events: none;
}

.iev__compare-handle {
  position: absolute;
  top: 50%;
  left: var(--split);
  z-index: 4;
  display: grid;
  width: 2.75rem;
  height: 2.75rem;
  place-items: center;
  border: 1px solid rgba(240, 217, 168, 0.78);
  border-radius: 50%;
  background: rgba(16, 12, 8, 0.82);
  color: #f0d9a8;
  box-shadow:
    0 8px 22px rgba(0, 0, 0, 0.62),
    inset 0 0 0 4px rgba(0, 0, 0, 0.22);
  transform: translate(-50%, -50%);
  cursor: ew-resize;
  touch-action: none;
  backdrop-filter: blur(4px);
}

.iev__compare-handle:focus-visible {
  outline: 2px solid var(--gold);
  outline-offset: 4px;
}

.iev__compare-grip {
  font-family: var(--font-mono);
  font-size: 1rem;
  line-height: 1;
  opacity: 0.92;
}

.iev__compare-cap {
  margin-top: 0.55rem;
  color: var(--ink-dim);
  font-size: var(--text-xs);
  letter-spacing: 0.03em;
  line-height: 1.7;
  text-align: center;
}

.iev__note {
  margin-top: 0.3rem;
  color: var(--ink-dim);
  font-size: var(--text-xs);
  letter-spacing: 0.03em;
  line-height: 1.7;
  text-align: center;
}

/* ============================================================
   两段证物视频：等宽 9:16 卡，桌面居中并列、轻微错落
   ============================================================ */

.iev__videos {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: center;
  gap: clamp(0.85rem, 2.2vw, 1.5rem);
  min-width: 0;
  margin-top: clamp(1.4rem, 3vw, 2rem);
  padding-bottom: clamp(0.5rem, 1.2vw, 1rem);
}

.iev__video {
  flex: 0 0 auto;
  width: clamp(16rem, 24vw, 20rem);
  min-width: 0;
  margin: 0;
}

.iev__video:nth-child(2) {
  margin-top: clamp(0.45rem, 1vw, 0.9rem);
}

.iev__video-card {
  overflow: hidden;
  border: 1px solid color-mix(in srgb, var(--gold) 32%, #000);
  border-radius: var(--radius-md);
  background: var(--iev-dark);
  box-shadow:
    0 18px 36px -24px rgba(0, 0, 0, 0.9),
    0 0 0 1px rgba(240, 217, 168, 0.06),
    inset 0 0 0 1px rgba(240, 217, 168, 0.06);
}

.iev__video video {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 9 / 16;
  object-fit: cover;
  background: var(--iev-dark);
}

.iev__video-cap {
  margin-top: 0.5rem;
  color: #e9dcc0;
  font-size: var(--text-xs);
  letter-spacing: 0.03em;
  line-height: 1.7;
  text-align: center;
}

/* ============================================================
   小屏：单列
   ============================================================ */

@media (max-width: 640px) {
  .iev__compare {
    width: 100%;
    border-radius: var(--radius-md);
  }

  .iev__compare-label {
    top: 0.55rem;
    padding: 0.2rem 0.42rem;
    font-size: 0.6875rem;
  }

  .iev__compare-label--left {
    left: 0.55rem;
  }

  .iev__compare-label--right {
    right: 0.55rem;
  }

  .iev__compare-handle {
    width: 2.4rem;
    height: 2.4rem;
  }

  .iev__videos {
    flex-direction: column;
    align-items: center;
    padding-bottom: 0;
  }

  .iev__video {
    width: min(100%, 17rem);
  }

  .iev__video:nth-child(2) {
    margin-top: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .iev__compare-handle {
    transition: none;
  }
}
</style>
