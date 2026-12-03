<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { QUALITY_PLATFORMS } from '@/data/chapters/qualityCases.js'
import { CAROUSEL } from '@/data/chapters/quality.js'
import { useReducedMotion } from '@/composables/useReducedMotion.js'

/**
 * 高质量内容 · 连续无缝横向轮播。
 *
 * - 16 部案例按红果 → 抖音顺序平铺在一条轨道上，红果第 8 部后直接接抖音第 1 部；
 * - 两组相同轨道首尾相接，持续左移，循环处无空白；
 * - 鼠标进入轮播区/卡片或键盘聚焦时暂停，并显示该卡完整简介；
 * - 无箭头、无页码点、无手动翻页；
 * - prefers-reduced-motion 下停止动画，16 部平铺为可横向滚动的静态列表。
 */

const { isReducedMotion } = useReducedMotion()

const allCases = computed(() =>
  QUALITY_PLATFORMS.flatMap((platform) =>
    (platform.cases || []).map((item) => ({
      ...item,
      platform: platform.label,
      platformId: platform.id,
    })),
  ),
)

const groups = computed(() => {
  const base = allCases.value.map((item) => ({ ...item, clone: false }))
  if (isReducedMotion.value) return [base]
  return [base, base.map((item) => ({ ...item, clone: true }))]
})

const hoveredId = ref(0)
const focusedId = ref(0)
const pinnedId = ref(0)
const hoverTrack = ref(false)
const documentVisible = ref(true)

const paused = computed(
  () =>
    isReducedMotion.value ||
    !documentVisible.value ||
    hoverTrack.value ||
    Boolean(hoveredId.value) ||
    Boolean(focusedId.value) ||
    Boolean(pinnedId.value),
)

const openId = computed(() => hoveredId.value || focusedId.value || pinnedId.value || 0)

function isOpen(index) {
  return openId.value === index
}

function panelId(index) {
  return `quality-case-${index}`
}

function clearHover() {
  hoveredId.value = 0
}

function clearFocus() {
  focusedId.value = 0
}

/* 点击只做短时“停靠”：显示简介后自动恢复轮播，不永久聚焦。 */
const PIN_HOLD_MS = 5000
let pinTimer = 0

function clearPinTimer() {
  if (!pinTimer) return
  clearTimeout(pinTimer)
  pinTimer = 0
}

function togglePin(index) {
  focusedId.value = 0
  if (pinnedId.value === index) {
    pinnedId.value = 0
    clearPinTimer()
    return
  }
  pinnedId.value = index
  clearPinTimer()
  pinTimer = window.setTimeout(() => {
    pinnedId.value = 0
    pinTimer = 0
  }, PIN_HOLD_MS)
}

function onVisibility() {
  documentVisible.value = document.visibilityState !== 'hidden'
}

onMounted(() => {
  documentVisible.value = document.visibilityState !== 'hidden'
  document.addEventListener('visibilitychange', onVisibility)
})

onBeforeUnmount(() => {
  document.removeEventListener('visibilitychange', onVisibility)
  clearPinTimer()
})
</script>

<template>
  <section
    class="quality-carousel"
    :class="{ 'is-static': isReducedMotion }"
    aria-labelledby="quality-cases-title"
    aria-describedby="quality-carousel-hint"
  >
    <header class="quality-carousel__head">
      <div class="quality-carousel__heading">
        <p class="quality-carousel__kicker">{{ CAROUSEL.kicker }}</p>
        <h3 id="quality-cases-title" class="quality-carousel__title">{{ CAROUSEL.title }}</h3>
      </div>

      <div class="quality-carousel__platforms" role="group" aria-label="平台分组">
        <template v-for="(platform, index) in QUALITY_PLATFORMS" :key="platform.id">
          <span class="quality-carousel__platform">
            <i aria-hidden="true"></i>{{ platform.label }}
            <b>{{ String(platform.cases.length).padStart(2, '0') }}</b>
          </span>
          <span v-if="index < QUALITY_PLATFORMS.length - 1" class="quality-carousel__sep" aria-hidden="true">/</span>
        </template>
      </div>
    </header>

    <div class="quality-carousel__bar">
      <p id="quality-carousel-hint" class="quality-carousel__hint">
        {{ isReducedMotion ? CAROUSEL.staticHint : CAROUSEL.hint }}
      </p>
    </div>

    <div
      class="quality-carousel__viewport"
      @mouseenter="hoverTrack = true"
      @mouseleave="hoverTrack = false"
    >
      <div
        class="quality-carousel__track"
        :class="{ 'is-paused': paused, 'is-static': isReducedMotion }"
        :aria-label="`${CAROUSEL.totalLabel}，红果短剧与抖音首尾相接`"
      >
        <div
          v-for="(group, groupIndex) in groups"
          :key="groupIndex"
          class="quality-carousel__group"
          :aria-hidden="groupIndex > 0 ? 'true' : undefined"
        >
          <article
            v-for="item in group"
            :key="`${groupIndex}-${item.index}-${item.title}`"
            class="quality-card"
            :class="{ 'is-open': isOpen(item.index), 'is-clone': item.clone }"
            :tabindex="item.clone ? -1 : 0"
            :aria-hidden="item.clone ? 'true' : undefined"
            :aria-expanded="item.clone ? undefined : isOpen(item.index) ? 'true' : 'false'"
            :aria-controls="item.clone ? undefined : panelId(item.index)"
            :aria-label="item.clone ? undefined : `${item.title}，${item.platform}`"
            @mouseenter="hoveredId = item.index"
            @mouseleave="clearHover"
            @focusin="focusedId = item.index"
            @focusout="clearFocus"
            @click="togglePin(item.index)"
          >
            <div class="quality-card__poster">
              <img
                class="quality-card__image"
                :src="item.image"
                :alt="`《${item.title}》封面`"
                width="900"
                height="1200"
                loading="lazy"
                decoding="async"
              />

              <span class="quality-card__no" aria-hidden="true">
                NO.{{ String(item.index).padStart(2, '0') }}
              </span>
              <span class="quality-card__platform">{{ item.platform }}</span>
              <span class="quality-card__cue" aria-hidden="true">
                {{ isOpen(item.index) ? '收起' : '简介' }}
              </span>

              <div
                :id="item.clone ? undefined : panelId(item.index)"
                class="quality-card__synopsis"
                role="group"
                :aria-hidden="item.clone ? 'true' : 'false'"
                aria-label="完整剧情简介"
              >
                <div class="quality-card__synopsis-head">
                  <p class="quality-card__synopsis-kicker">
                    {{ CAROUSEL.synopsisKicker }} · {{ item.platform }}
                  </p>
                  <span class="quality-card__synopsis-close" aria-hidden="true">×</span>
                </div>
                <p class="quality-card__synopsis-title">{{ item.title }}</p>
                <p v-if="isOpen(item.index)" class="quality-card__synopsis-text">{{ item.synopsis }}</p>
                <span class="quality-card__synopsis-hint">{{ CAROUSEL.synopsisHint }}</span>
              </div>
            </div>

            <div class="quality-card__caption">
              <h4 class="quality-card__title">{{ item.title }}</h4>
              <span class="quality-card__meta">{{ item.platform }}</span>
            </div>
          </article>
        </div>
      </div>

      <span class="quality-carousel__fade quality-carousel__fade--left" aria-hidden="true"></span>
      <span class="quality-carousel__fade quality-carousel__fade--right" aria-hidden="true"></span>
    </div>

    <footer class="quality-carousel__foot">
      <p class="quality-carousel__auto">
        <span class="quality-carousel__auto-dot" aria-hidden="true"></span>
        {{ isReducedMotion ? CAROUSEL.staticNote : CAROUSEL.autoNote }}
      </p>
      <p class="quality-carousel__foot-meta">{{ CAROUSEL.totalLabel }}</p>
    </footer>
  </section>
</template>

<style scoped>
.quality-carousel {
  --q-gap: clamp(0.7rem, 1.35vw, 1rem);
  --q-card: clamp(15rem, 18.5vw, 18.5rem);
  position: relative;
  width: min(100%, 71rem);
  min-width: 0;
  margin-inline: auto;
  padding: clamp(1rem, 2.4vw, 1.55rem);
  border: 1px solid color-mix(in srgb, var(--gold) 26%, var(--line));
  border-radius: var(--radius-lg);
  background:
    radial-gradient(ellipse at 18% 0%, color-mix(in srgb, var(--gold) 10%, transparent), transparent 56%),
    linear-gradient(155deg, var(--paper-2), var(--paper) 46%, var(--bg-2));
  box-shadow: var(--shadow-2);
  isolation: isolate;
}

.quality-carousel::before,
.quality-carousel::after {
  content: "";
  position: absolute;
  right: clamp(1rem, 3vw, 2rem);
  left: clamp(1rem, 3vw, 2rem);
  z-index: 0;
  height: 0.3rem;
  background: repeating-linear-gradient(
    90deg,
    color-mix(in srgb, var(--bg) 88%, transparent) 0 0.5rem,
    transparent 0.5rem 1.1rem
  );
  opacity: 0.55;
  pointer-events: none;
}

.quality-carousel::before { top: 0.28rem; }
.quality-carousel::after { bottom: 0.28rem; }

.quality-carousel > * {
  position: relative;
  z-index: 1;
}

.quality-carousel__head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 0.9rem 1.5rem;
  padding-bottom: 0.9rem;
  border-bottom: 1px solid var(--line);
}

.quality-carousel__kicker {
  color: var(--gold);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.16em;
}

.quality-carousel__title {
  margin-top: 0.3rem;
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: clamp(1.1rem, 1rem + 0.45vw, 1.38rem);
  font-weight: 600;
}

.quality-carousel__platforms {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem;
  color: var(--ink-dim);
  font-family: var(--font-mono);
  font-size: 0.7rem;
  letter-spacing: 0.06em;
}

.quality-carousel__platform {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
}

.quality-carousel__platform i {
  width: 0.34rem;
  height: 0.34rem;
  background: var(--gold);
  transform: rotate(45deg);
}

.quality-carousel__platform b {
  color: var(--gold);
  font-weight: 500;
}

.quality-carousel__sep { opacity: 0.5; }

.quality-carousel__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  min-height: 1.7rem;
  margin-top: 0.55rem;
}

.quality-carousel__hint {
  color: color-mix(in srgb, var(--ink-dim) 90%, var(--gold));
  font-family: var(--font-mono);
  font-size: 0.64rem;
  letter-spacing: 0.04em;
  line-height: 1.6;
}

.quality-carousel__viewport {
  position: relative;
  overflow: hidden;
  padding: 0.5rem 0 0.25rem;
  margin-inline: calc(clamp(1rem, 2.4vw, 1.55rem) * -1);
}

.quality-carousel__track {
  display: flex;
  width: max-content;
  will-change: transform;
  animation: quality-marquee 64s linear infinite;
}

.quality-carousel__track.is-paused {
  animation-play-state: paused;
}

.quality-carousel__track.is-static {
  animation: none;
  width: 100%;
  overflow-x: auto;
  overflow-y: hidden;
  padding-bottom: 0.55rem;
  scrollbar-width: thin;
}

.quality-carousel__group {
  display: flex;
  flex: 0 0 auto;
  gap: var(--q-gap);
  padding-right: var(--q-gap);
}

.quality-carousel__track.is-static .quality-carousel__group {
  padding-right: 0;
}

.quality-card {
  position: relative;
  flex: 0 0 var(--q-card);
  width: var(--q-card);
  min-width: 0;
  scroll-snap-align: start;
  cursor: default;
}

.quality-card__poster {
  position: relative;
  overflow: hidden;
  aspect-ratio: 3 / 4;
  border: 1px solid color-mix(in srgb, var(--line-strong) 54%, transparent);
  border-radius: var(--radius-md);
  background: var(--paper-2);
  box-shadow: 0 12px 24px -18px rgba(0, 0, 0, 0.75);
  transition: border-color 0.35s ease, transform 0.35s ease;
}

.quality-card:hover .quality-card__poster,
.quality-card:focus-within .quality-card__poster {
  border-color: color-mix(in srgb, var(--gold) 58%, var(--line));
  transform: translateY(-4px);
}

.quality-card__image {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
  transition: transform 0.7s var(--ease-out);
}

.quality-card:hover .quality-card__image,
.quality-card:focus-within .quality-card__image {
  transform: scale(1.035);
}

.quality-card__no,
.quality-card__platform,
.quality-card__cue {
  position: absolute;
  z-index: 2;
  top: 0.6rem;
  padding: 0.18rem 0.4rem;
  border: 1px solid color-mix(in srgb, var(--gold) 26%, transparent);
  background: rgba(8, 9, 10, 0.72);
  color: color-mix(in srgb, var(--gold) 86%, #f4ead4);
  font-family: var(--font-mono);
  font-size: 0.58rem;
  letter-spacing: 0.06em;
  line-height: 1.4;
}

.quality-card__no { left: 0.6rem; }
.quality-card__platform { right: 0.6rem; border-color: color-mix(in srgb, var(--alert) 45%, transparent); color: #f1c8b8; }
.quality-card__cue { top: auto; right: 0.6rem; bottom: 0.6rem; color: var(--ink-dim); opacity: 0.8; }

.quality-card__synopsis {
  position: absolute;
  inset: 0;
  z-index: 3;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 1rem 0.95rem 0.85rem;
  overflow-y: auto;
  background:
    linear-gradient(180deg, rgba(5, 8, 8, 0.88), rgba(15, 12, 8, 0.96)),
    radial-gradient(ellipse at 10% 0%, rgba(214, 170, 92, 0.18), transparent 60%);
  opacity: 0;
  transform: translateY(8px);
  pointer-events: none;
  transition: opacity 0.32s ease, transform 0.32s ease;
}

.quality-card.is-open .quality-card__synopsis {
  opacity: 1;
  transform: none;
  pointer-events: auto;
}

.quality-card__synopsis-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding-bottom: 0.45rem;
  border-bottom: 1px solid rgba(214, 170, 92, 0.24);
}

.quality-card__synopsis-kicker {
  color: var(--gold);
  font-family: var(--font-mono);
  font-size: 0.6rem;
  letter-spacing: 0.08em;
}

.quality-card__synopsis-close {
  color: #f3dfbd;
  font-size: 1rem;
  line-height: 1;
}

.quality-card__synopsis-title {
  color: #f3e6cc;
  font-family: var(--font-serif);
  font-size: 0.9rem;
  font-weight: 600;
  line-height: 1.5;
}

.quality-card__synopsis-text {
  color: rgba(255, 248, 232, 0.94);
  font-size: 0.72rem;
  line-height: 1.8;
  text-wrap: pretty;
}

.quality-card__synopsis-hint {
  margin-top: auto;
  color: rgba(247, 232, 205, 0.76);
  font-family: var(--font-mono);
  font-size: 0.56rem;
  line-height: 1.5;
}

.quality-card__caption {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.45rem;
  padding: 0.6rem 0.15rem 0;
}

.quality-card__title {
  overflow: hidden;
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: 0.78rem;
  font-weight: 600;
  line-height: 1.5;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.quality-card__meta {
  flex: 0 0 auto;
  color: var(--ink-dim);
  font-family: var(--font-mono);
  font-size: 0.6rem;
}

.quality-carousel__fade {
  position: absolute;
  top: 0;
  bottom: 0;
  z-index: 4;
  width: clamp(1.2rem, 4vw, 3.5rem);
  pointer-events: none;
}

.quality-carousel__fade--left {
  left: 0;
  background: linear-gradient(90deg, var(--bg-2), transparent);
}

.quality-carousel__fade--right {
  right: 0;
  background: linear-gradient(270deg, var(--bg-2), transparent);
}

.quality-carousel__foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.6rem 1.4rem;
  padding-top: 0.8rem;
  margin-top: 0.65rem;
  border-top: 1px dashed color-mix(in srgb, var(--line) 70%, transparent);
}

.quality-carousel__auto,
.quality-carousel__foot-meta {
  color: var(--ink-dim);
  font-family: var(--font-mono);
  font-size: 0.6rem;
  letter-spacing: 0.04em;
}

.quality-carousel__auto {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
}

.quality-carousel__auto-dot {
  width: 0.36rem;
  height: 0.36rem;
  border-radius: 50%;
  background: var(--gold);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--gold) 12%, transparent);
}

@keyframes quality-marquee {
  from { transform: translate3d(0, 0, 0); }
  to { transform: translate3d(-50%, 0, 0); }
}

@media (max-width: 720px) {
  .quality-carousel {
    --q-card: min(67vw, 16rem);
    padding-inline: 0.8rem;
  }

  .quality-carousel__viewport {
    margin-inline: -0.8rem;
  }

  .quality-carousel__head {
    align-items: flex-start;
  }

  .quality-carousel__hint {
    font-size: 0.58rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .quality-carousel__track {
    animation: none;
  }
}
</style>
