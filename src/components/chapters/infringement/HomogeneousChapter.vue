<script>
import { reactive } from 'vue'

/**
 * 会话级“已查阅”补充：progress.cards 是权威来源，刷新后由 store 恢复；
 * 这里只兜底本会话内的即时显示（例如存储被禁用时的内存态）。
 */
const sessionReviewed = reactive({ face: false, voice: false, wash: false })
</script>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import SectionHead from '@/components/ui/SectionHead.vue'
import Pin3D from '@/components/design/Pin3D.vue'
import Stamp3D from '@/components/design/Stamp3D.vue'
import InfringementOverlay from './InfringementOverlay.vue'
import InfringementCardLead from './InfringementCardLead.vue'
import FaceExperiment from './FaceExperiment.vue'
import VoiceBlindTest from './VoiceBlindTest.vue'
import WashTest from './WashTest.vue'
import { CALLIGRAPHY, CARDS, FLOW, META } from '@/data/chapters/infringement.js'
import { media } from '@/assets/media.js'
import { isReducedMotion } from '@/composables/useReducedMotion.js'
import { useSceneNav } from '@/composables/useSceneNav.js'
import { completeCard, state } from '@/stores/progress.js'

/**
 * 01 侵权温床 · 同质化内容
 * ------------------------------------------------------------
 * hub（新 H2 + 原 H2 副标题 + 三张并列封面卡）+ 三张子幕。
 * - 三卡全部自由点击：不锁顺序、不灰封、不抖动，overlay 可随时关闭；
 * - 子幕完成只标记“已归档”，不自动关闭；三卡未全部完成时按钮统一为
 *   “返回到上一幕”，全部完成后才由子幕 / hub 显式推进到 vulgar；
 * - 移动端横滑 scroll-snap 保留；reduced / static 仍按文档流展开全部内容。
 */

/* ------------------------------------------------------------------ */
/* 结构                                                               */
/* ------------------------------------------------------------------ */

const rootRef = ref(null)
const stageRef = ref(null)
const trackRef = ref(null)

const staticLike = computed(() => isReducedMotion.value)

const { goToNext } = useSceneNav()

const activeCard = ref(null)
const activeIndex = ref(0)

/**
 * 完成态以 progress.cards 为准；sessionReviewed 只作本会话补充，
 * 不参与解锁判断，也不阻塞任意一张卡的自由进入。
 */
const doneCards = computed(() => ({
  face: state.cards.face === true || sessionReviewed.face,
  voice: state.cards.voice === true || sessionReviewed.voice,
  wash: state.cards.wash === true || sessionReviewed.wash,
}))

/** 三卡全部完成前不提供“前往低俗化”，只允许关闭子幕回 hub。 */
const allDone = computed(
  () => doneCards.value.face && doneCards.value.voice && doneCards.value.wash,
)

/* 三卡完成后把结语和“前往低俗化章节”完整带入舞台视口。 */
watch(allDone, async (value) => {
  if (!value) return
  await nextTick()
  const scroller = stageRef.value?.closest('.scene-scroll')
  if (!scroller) return
  scroller.scrollTo({
    top: scroller.scrollHeight,
    behavior: isReducedMotion.value ? 'auto' : 'smooth',
  })
})

let lastTrigger = null
let focusFrame = 0
let focusTimer = 0

const CARD_ROTATIONS = ['-2.2deg', '1.2deg', '-1.6deg']

/** 卡序以 FLOW.order 为准：face → voice → wash。 */
const orderedCards = FLOW.order
  .map((id) => CARDS.find((card) => card.id === id))
  .filter(Boolean)

/**
 * 封面图像沿用本章证据组的证物海报（同组素材，不新增资源）。
 * zoom / origin 用来裁掉海报底部烧录的标题，避免与卡面标题重复。
 */
const CARD_VISUALS = {
  face: {
    image: media.clues.ev21,
    zoom: 1.02,
    position: '50% 42%',
    origin: '50% 46%',
  },
  voice: {
    image: media.clues.ev23,
    zoom: 1.46,
    position: '50% 30%',
    origin: '50% 12%',
  },
  wash: {
    image: media.clues.ev24,
    zoom: 1.46,
    position: '50% 26%',
    origin: '50% 12%',
  },
}

/* ------------------------------------------------------------------ */
/* 富文本白名单清洗（只放行 data 中实际出现的语义标签）               */
/* ------------------------------------------------------------------ */

const RICH_TAGS = new Set(['B', 'STRONG', 'I', 'EM', 'BR', 'SPAN', 'A'])
const RICH_ATTRS = new Set(['href', 'target', 'rel', 'class'])

function sanitizeRich(html) {
  if (typeof document === 'undefined' || html == null) return ''
  const template = document.createElement('template')
  template.innerHTML = String(html)

  template.content.querySelectorAll('*').forEach((node) => {
    if (!RICH_TAGS.has(node.tagName)) {
      node.replaceWith(...node.childNodes)
      return
    }
    for (const attr of Array.from(node.attributes)) {
      if (!RICH_ATTRS.has(attr.name.toLowerCase())) {
        node.removeAttribute(attr.name)
      }
    }
    if (node.tagName === 'A') {
      node.setAttribute('target', '_blank')
      node.setAttribute('rel', 'noopener noreferrer')
    }
  })

  return template.innerHTML
}

const safeLead = computed(() => sanitizeRich(META.leadHtml))
const safeCalligraphy = computed(() => sanitizeRich(CALLIGRAPHY.html))

/* ------------------------------------------------------------------ */
/* 卡片状态                                                           */
/* ------------------------------------------------------------------ */

/**
 * 三卡状态：只有 available / done 两种，done 仅用于“已归档”章展示。
 * 不使用 progress 的解锁顺序判断，因此任意一张都可直接进入。
 */
function cardState(card) {
  return doneCards.value[card.id] ? 'done' : 'available'
}

function stateLabel(card) {
  return card.state[cardState(card)]
}

function cardMetaLine(card) {
  return `${card.evidenceNo} · ${card.tag}`
}

function visual(card) {
  return CARD_VISUALS[card.id]
}

function handleCardClick(card, event) {
  // 静态 / reduced：卡面作为锚点目录，交给原生 <a> 跳转。
  if (staticLike.value) return
  openOverlay(card.id, event.currentTarget)
}

function openOverlay(id, trigger) {
  if (staticLike.value) return
  lastTrigger = trigger instanceof HTMLElement ? trigger : null
  activeCard.value = id
}

/** hub 书法句下方的显式推进；只在三卡全部完成后渲染。 */
function goVulgar() {
  goToNext('capacity')
}

/* ------------------------------------------------------------------ */
/* 移动端进度点                                                        */
/* ------------------------------------------------------------------ */

function onTrackScroll(event) {
  const el = event.currentTarget
  if (!el) return
  const max = el.scrollWidth - el.clientWidth
  if (max <= 0) {
    activeIndex.value = 0
    return
  }
  activeIndex.value = Math.min(2, Math.max(0, Math.round((el.scrollLeft / max) * 2)))
}

/* ------------------------------------------------------------------ */
/* 子幕完成 / 关闭                                                     */
/* ------------------------------------------------------------------ */

function handleOverlayComplete(id) {
  const cardId = id || activeCard.value
  if (!cardId) return

  // progress.cards 是权威来源；sessionReviewed 只保证本会话立即显示，
  // 三卡各自独立写盘，刷新后由 store 恢复“已归档”。
  completeCard(cardId)
  sessionReviewed[cardId] = true
}

function handleOverlayClose() {
  const trigger = lastTrigger
  lastTrigger = null
  activeCard.value = null

  if (focusFrame) {
    cancelAnimationFrame(focusFrame)
    focusFrame = 0
  }
  if (focusTimer) {
    clearTimeout(focusTimer)
    focusTimer = 0
  }

  nextTick(() => {
    focusFrame = requestAnimationFrame(() => {
      focusFrame = 0
      if (!trigger || !trigger.isConnected) return

      try {
        trigger.focus({ preventScroll: true })
      } catch (error) {
        trigger.focus()
      }

      // Teleport 卸载后浏览器偶尔把焦点退回 body；只在 body 上补一次，
      // 用户主动 Tab 走则不再抢回。
      focusTimer = window.setTimeout(() => {
        focusTimer = 0
        if (!trigger.isConnected) return
        if (document.activeElement === document.body) {
          try {
            trigger.focus({ preventScroll: true })
          } catch (error) {
            trigger.focus()
          }
        }
      }, 140)
    })
  })
}

// 拼板卡片直达：从 board 进入本幕时，读取一次性目标，直接打开对应实验。
onMounted(() => {
  if (staticLike.value) return
  let pending = ''
  try {
    pending = sessionStorage.getItem('homogeneous-open-card') || ''
    if (pending) sessionStorage.removeItem('homogeneous-open-card')
  } catch (error) {
    return
  }
  if (!pending || !CARDS.some((card) => card.id === pending)) return
  nextTick(() => {
    openOverlay(pending, null)
  })
})

// 模式切到 reduced / static 时不再保留 overlay。
watch(staticLike, (value) => {
  if (!value) return
  activeCard.value = null
  lastTrigger = null
})

onBeforeUnmount(() => {
  if (focusFrame) cancelAnimationFrame(focusFrame)
  if (focusTimer) clearTimeout(focusTimer)
  focusFrame = 0
  focusTimer = 0
  lastTrigger = null
})
</script>

<template>
  <section
    id="homogeneous"
    ref="rootRef"
    class="chapter chapter-alt homogeneous"
    aria-labelledby="homogeneous-title"
    data-chapter="homogeneous"
  >
    <SectionHead
      heading-id="homogeneous-title"
      :no="META.chapter"
      :title="META.title"
    />

    <div class="chapter-body homogeneous__body">
      <div class="hub-intro">
        <p class="hub-intro__subtitle">{{ META.originalTitle }}</p>
        <!-- eslint-disable-next-line vue/no-v-html -->
        <p class="hub-intro__lead" v-html="safeLead"></p>
      </div>

      <div ref="stageRef" class="hub-stage" :class="{ 'is-static': staticLike }">
        <span class="hub-stage__frame" aria-hidden="true"></span>
        <span class="hub-stage__strings" aria-hidden="true">
          <i class="hub-string hub-string--a"></i>
          <i class="hub-string hub-string--b"></i>
        </span>

        <div
          ref="trackRef"
          class="hub-cards"
          @scroll.passive="onTrackScroll"
        >
          <component
            :is="staticLike ? 'a' : 'button'"
            v-for="(card, index) in orderedCards"
            :key="card.id"
            :id="card.anchor"
            :type="staticLike ? undefined : 'button'"
            :href="staticLike ? `#homogeneous-${card.id}` : undefined"
            class="hub-card paper-card-3d"
            :class="`is-${cardState(card)}`"
            :style="{ '--rot': CARD_ROTATIONS[index] }"
            :aria-haspopup="staticLike ? undefined : 'dialog'"
            @click="handleCardClick(card, $event)"
          >
            <Pin3D class="hub-card__pin pin-3d--pin-top" size="sm" />

            <span class="hub-card__media">
              <picture class="hub-card__picture">
                <source type="image/avif" :srcset="visual(card).image.avif" />
                <source type="image/webp" :srcset="visual(card).image.webp" />
                <img
                  :src="visual(card).image.webp"
                  alt=""
                  :width="visual(card).image.width"
                  :height="visual(card).image.height"
                  loading="lazy"
                  decoding="async"
                  :style="{
                    objectPosition: visual(card).position,
                    transformOrigin: visual(card).origin,
                    '--zoom': visual(card).zoom,
                  }"
                />
              </picture>
              <span class="hub-card__shade" aria-hidden="true"></span>
            </span>

            <span class="hub-card__body">
              <span class="hub-card__head">
                <span class="hub-card__tag">{{ card.tag }}</span>
              </span>
              <span class="hub-card__title">
                <span class="hub-card__no">{{ card.no }}</span> {{ card.title }}
              </span>
            </span>

            <Stamp3D
              class="hub-card__stamp"
              :text="stateLabel(card)"
              :tone="cardState(card) === 'done' ? 'ink' : 'brass'"
              size="sm"
              :angle="3"
              :label="stateLabel(card)"
            />
          </component>
        </div>

        <div class="hub-dots" aria-hidden="true">
          <span
            v-for="(card, index) in orderedCards"
            :key="card.id"
            class="hub-dot"
            :class="{ 'is-active': activeIndex === index }"
          ></span>
        </div>

        <div class="hub-calligraphy">
          <!-- eslint-disable-next-line vue/no-v-html -->
          <p v-html="safeCalligraphy"></p>
        </div>

        <div v-if="allDone" class="hub-next">
          <button type="button" class="hub-next__btn" @click="goVulgar">
            <span class="hub-next__label">跳转到下一章</span>
            <span class="hub-next__arrow" aria-hidden="true">→</span>
          </button>
        </div>
      </div>

      <div v-if="staticLike" class="hub-expanded">
        <article
          v-for="card in orderedCards"
          :id="`homogeneous-${card.id}`"
          :key="card.id"
          class="hub-expanded__item"
        >
          <header class="hub-expanded__head">
            <span class="hub-expanded__no">{{ card.no }}</span>
            <h3 class="hub-expanded__title">{{ card.title }}</h3>
            <p v-if="card.eyebrow" class="hub-expanded__eyebrow">
              {{ card.eyebrow }}
            </p>
            <p class="hub-expanded__meta">{{ cardMetaLine(card) }}</p>
          </header>

          <FaceExperiment
            v-if="card.id === 'face'"
            :active="true"
            :done="doneCards.face"
          />
          <div v-else class="hub-expanded__content">
            <InfringementCardLead :card="card" />
            <VoiceBlindTest
              v-if="card.id === 'voice'"
              :active="true"
            />
            <WashTest v-else :active="true" />
          </div>
        </article>
      </div>
    </div>

    <InfringementOverlay
      v-if="activeCard && !staticLike"
      :card="activeCard"
      :done="Boolean(doneCards[activeCard])"
      :all-done="allDone"
      @complete="handleOverlayComplete"
      @close="handleOverlayClose"
    />
  </section>
</template>

<style scoped>
/* ============================================================
   副标题 / intro
   ============================================================ */

.hub-intro {
  width: min(100%, 58rem);
  margin: 0 auto clamp(2rem, 5vh, 3.5rem);
}

.hub-intro__subtitle {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: var(--text-lg);
  font-weight: 600;
  letter-spacing: 0.02em;
  line-height: 1.5;
}

.hub-intro__subtitle::before {
  content: "";
  flex: 0 0 auto;
  width: clamp(1.75rem, 4vw, 3.5rem);
  height: 2px;
  background: var(--alert);
  opacity: 0.75;
}

.hub-intro__lead {
  margin-top: var(--space-5);
  padding-left: clamp(0.9rem, 3vw, 4.55rem);
  color: var(--ink-dim);
  font-size: var(--text-md);
  line-height: var(--leading-snug);
}

.hub-intro__lead :deep(b),
.hub-intro__lead :deep(strong) {
  color: var(--ink);
}

/* ============================================================
   全屏舞台
   ============================================================ */

.hub-stage {
  position: relative;
  display: flex;
  min-height: 100svh;
  flex-direction: column;
  justify-content: center;
  margin-top: clamp(1rem, 3vh, 2.5rem);
  padding-block: clamp(2rem, 6vh, 4.5rem);
}

.hub-stage::before {
  content: "01";
  position: absolute;
  inset: 0;
  z-index: 0;
  display: grid;
  place-items: center;
  color: var(--line);
  font-family: var(--font-serif);
  font-size: clamp(11rem, 27vw, 27rem);
  font-weight: 600;
  line-height: 0.8;
  opacity: 0.35;
  pointer-events: none;
  user-select: none;
}

.hub-stage__frame {
  position: absolute;
  inset: clamp(1rem, 4vh, 2.75rem) 0;
  z-index: 0;
  overflow: hidden;
  border: var(--border-width) solid var(--line);
  border-radius: var(--radius-panel);
  background:
    linear-gradient(180deg, var(--paper-soft), transparent 30%),
    repeating-linear-gradient(
      135deg,
      transparent 0,
      transparent 15px,
      color-mix(in srgb, var(--line) 26%, transparent) 15px,
      color-mix(in srgb, var(--line) 26%, transparent) 16px
    );
  pointer-events: none;
}

.hub-stage.is-static {
  min-height: 0;
  padding-block: clamp(2rem, 5vh, 3.5rem) clamp(1.5rem, 4vh, 2.5rem);
}

.hub-stage__strings {
  position: absolute;
  inset: 10% 1%;
  z-index: 0;
  pointer-events: none;
}

.hub-string {
  position: absolute;
  height: 1px;
  background: linear-gradient(90deg, transparent, var(--string), transparent);
  transform-origin: left center;
}

.hub-string--a {
  top: 23%;
  left: 5%;
  right: 5%;
  transform: rotate(-1.2deg);
  opacity: 0.5;
}

.hub-string--b {
  top: 72%;
  left: 8%;
  right: 9%;
  transform: rotate(1.7deg);
  opacity: 0.26;
}

/* ============================================================
   三张封面卡
   ============================================================ */

.hub-cards {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: clamp(1rem, 2.2vw, 2.25rem);
  align-items: start;
}

.hub-card {
  --pc-radius: var(--radius-lg);
  position: relative;
  display: flex;
  min-width: 0;
  flex-direction: column;
  padding: 0;
  border: var(--border-width) solid var(--line);
  border-radius: var(--radius-lg);
  color: var(--ink);
  font: inherit;
  text-align: left;
  text-decoration: none;
  box-shadow: 0 1.5rem 3.2rem -1.9rem var(--shadow-color);
  scroll-margin-top: clamp(4.5rem, 10vh, 6rem);
  transform: rotate(var(--rot, 0deg));
  cursor: pointer;
  transition:
    transform 0.5s var(--ease-out),
    border-color 0.35s var(--ease-out),
    box-shadow 0.5s var(--ease-out);
}

.hub-card:hover,
.hub-card:focus-visible {
  z-index: 4;
  border-color: var(--accent);
  box-shadow: 0 2rem 4rem -1.8rem var(--shadow-color);
  transform: translateY(-0.6rem) rotate(0deg);
}

.hub-card:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 4px;
}

.hub-card__pin {
  z-index: 5;
}

.hub-card__media {
  position: relative;
  display: block;
  height: clamp(13.5rem, 35vh, 21rem);
  overflow: hidden;
  border-bottom: var(--border-width) solid var(--line);
  border-radius: calc(var(--radius-lg) - 2px) calc(var(--radius-lg) - 2px) 0 0;
  background: var(--bg-2);
}

.hub-card__picture {
  position: absolute;
  inset: 0;
  display: block;
}

.hub-card__picture img {
  width: 100%;
  height: 100%;
  border-radius: inherit;
  object-fit: cover;
  filter: grayscale(0.68) sepia(0.06) saturate(0.72) contrast(1.04);
  transform: scale(var(--zoom, 1));
  transition:
    transform 0.9s var(--ease-out),
    filter 0.4s var(--ease-out);
}

.hub-card:hover .hub-card__picture img {
  transform: scale(calc(var(--zoom, 1) * 1.035));
}

.hub-card__shade {
  position: absolute;
  inset: 0;
  z-index: 1;
  background:
    linear-gradient(180deg, color-mix(in srgb, var(--bg) 30%, transparent), transparent 38%),
    linear-gradient(0deg, color-mix(in srgb, var(--bg) 78%, transparent), transparent 58%);
  pointer-events: none;
}

.hub-card__body {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  padding: var(--space-4) var(--space-5) var(--space-5);
}

.hub-card__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  color: var(--ink-dim);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.12em;
  line-height: 1.4;
}

.hub-card__no {
  margin-right: 0.35em;
  color: var(--gold);
  font-family: var(--font-serif);
  font-size: inherit;
  font-weight: inherit;
  letter-spacing: inherit;
}

.hub-card__tag {
  padding: 0.1rem 0.5rem;
  border: var(--border-width) solid var(--line);
  border-radius: var(--radius-tag);
  color: var(--accent);
  letter-spacing: 0.14em;
}

.hub-card__title {
  font-family: var(--font-serif);
  font-size: clamp(1.3rem, 1.08rem + 0.6vw, 1.62rem);
  font-weight: 600;
  letter-spacing: 0.01em;
  line-height: 1.32;
}

.hub-card__meta {
  color: var(--ink-dim);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.08em;
  line-height: 1.5;
}

.hub-card__stamp {
  position: absolute;
  top: var(--space-4);
  right: var(--space-4);
  z-index: 4;
  background: color-mix(in srgb, var(--paper) 84%, transparent);
  pointer-events: none;
}

/* 状态：只有 available / done；三张卡都可直接进入 */
.hub-card.is-done {
  border-color: color-mix(in srgb, var(--alert) 40%, var(--line));
}

.hub-card.is-done .hub-card__title {
  color: var(--ink);
}

/* 移动端横向 scroll-snap 指示点 */
.hub-dots {
  display: none;
  justify-content: center;
  gap: var(--space-2);
  margin-top: var(--space-2);
}

.hub-dot {
  width: 0.45rem;
  height: 0.45rem;
  border: 1px solid var(--accent);
  border-radius: 50%;
  opacity: 0.35;
  transition: opacity var(--duration-fast) var(--ease-out);
}

.hub-dot.is-active {
  background: var(--accent);
  opacity: 1;
}

/* ============================================================
   书法警句
   ============================================================ */

.hub-calligraphy {
  position: relative;
  z-index: 2;
  margin-top: clamp(1.75rem, 4.5vh, 3rem);
  padding-inline: clamp(1.5rem, 8vw, 6rem);
  text-align: center;
}

/* 短屏时把书法句上移，避免舞台底部视口先截住半句。 */
@media (min-width: 900px) and (max-height: 960px) {
  .hub-calligraphy {
    margin-top: 0.25rem;
  }

  .hub-next {
    margin-top: 0.35rem;
  }
}

.hub-calligraphy::before,
.hub-calligraphy::after {
  position: absolute;
  top: -0.45em;
  color: var(--alert);
  font-family: var(--font-kai);
  font-size: clamp(2.4rem, 4vw, 3.6rem);
  line-height: 1;
  opacity: 0.3;
  pointer-events: none;
}

.hub-calligraphy::before {
  content: "「";
  left: 0;
}

.hub-calligraphy::after {
  content: "」";
  right: 0;
  top: auto;
  bottom: -0.7em;
}

.hub-calligraphy :deep(p) {
  color: var(--alert);
  font-family: var(--font-kai);
  font-size: clamp(1.15rem, 0.98rem + 1.15vw, 1.95rem);
  letter-spacing: 0.16em;
  line-height: 1.9;
}

/* 结语两侧不再显示「」装饰引号。 */
.hub-calligraphy::before,
.hub-calligraphy::after {
  content: none;
  display: none;
}

/* ============================================================
   书法句后的章节推进（三卡全部完成后出现）
   ============================================================ */

.hub-next {
  position: relative;
  z-index: 2;
  display: flex;
  justify-content: center;
  margin-top: clamp(1.1rem, 2.8vh, 1.75rem);
  padding-inline: clamp(1.5rem, 8vw, 6rem);
}

.hub-next__btn {
  display: inline-flex;
  max-width: 100%;
  align-items: center;
  gap: 0.7rem;
  padding: 0.6rem 1.15rem 0.6rem 1.3rem;
  border: var(--border-width) solid color-mix(in srgb, var(--gold) 46%, var(--line));
  border-radius: var(--radius-button);
  background:
    linear-gradient(180deg, color-mix(in srgb, var(--paper-2) 80%, transparent), transparent),
    color-mix(in srgb, var(--paper) 58%, transparent);
  color: var(--alert-text);
  font-family: var(--font-kai);
  font-size: clamp(1rem, 0.92rem + 0.3vw, 1.16rem);
  letter-spacing: 0.14em;
  line-height: 1.4;
  cursor: pointer;
  box-shadow: 0 12px 26px -22px var(--shadow-color);
  transition:
    border-color 0.3s var(--ease-out),
    transform 0.3s var(--ease-out),
    box-shadow 0.3s var(--ease-out);
}

.hub-next__btn::before {
  content: "";
  flex: 0 0 auto;
  width: 0.4rem;
  height: 0.4rem;
  background: currentColor;
  opacity: 0.72;
  transform: rotate(45deg);
}

.hub-next__btn:hover,
.hub-next__btn:focus-visible {
  border-color: var(--alert);
  box-shadow: var(--shadow-1);
  transform: translateY(-2px);
}

.hub-next__arrow {
  font-family: var(--font-mono);
  font-size: 0.9em;
  letter-spacing: 0;
  opacity: 0.72;
  transition: transform 0.3s var(--ease-out);
}

.hub-next__btn:hover .hub-next__arrow,
.hub-next__btn:focus-visible .hub-next__arrow {
  transform: translateX(3px);
}

/* ============================================================
   静态 / reduced：三卡内容按文档流展开
   ============================================================ */

.hub-expanded {
  display: flex;
  flex-direction: column;
  gap: clamp(2.5rem, 6vh, 4.5rem);
  margin-top: clamp(2.5rem, 7vh, 5rem);
}

.hub-expanded__item {
  padding-top: clamp(1.5rem, 3vw, 2.5rem);
  border-top: var(--border-width) solid var(--line);
  scroll-margin-top: clamp(5rem, 12vh, 8rem);
}

.hub-expanded__head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: var(--space-3) var(--space-4);
  margin-bottom: var(--space-6);
}

.hub-expanded__no {
  color: var(--gold);
  font-family: var(--font-mono);
  font-size: var(--text-sm);
  letter-spacing: 0.12em;
}

.hub-expanded__title {
  font-family: var(--font-serif);
  font-size: var(--text-xl);
  line-height: 1.3;
}

.hub-expanded__meta {
  width: 100%;
  color: var(--ink-dim);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.08em;
  line-height: 1.6;
}

.hub-expanded__eyebrow {
  width: 100%;
  color: var(--accent);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.1em;
  line-height: 1.6;
}

.hub-expanded__content {
  display: flex;
  flex-direction: column;
  gap: clamp(1.75rem, 3.5vw, 2.75rem);
}

/* ============================================================
   Scene mode：hub 是主幕，收紧外框让三卡尽量落在首屏
   ============================================================ */

html[data-scene-mode="1"] .homogeneous.chapter {
  padding-top: clamp(2.25rem, 5vh, 3.5rem);
  padding-bottom: clamp(2.5rem, 7vh, 4.5rem);
}

html[data-scene-mode="1"] .homogeneous :deep(.section-head) {
  margin-bottom: clamp(1.5rem, 3.5vw, 2.5rem);
}

html[data-scene-mode="1"] .hub-intro {
  margin-bottom: clamp(1.25rem, 3vh, 2rem);
}

html[data-scene-mode="1"] .hub-stage {
  min-height: 0;
  margin-top: 0;
  padding-block: clamp(0.5rem, 2vh, 1.5rem) clamp(1rem, 3vh, 2rem);
}

html[data-scene-mode="1"] .hub-stage::before {
  font-size: clamp(9rem, 22vw, 20rem);
}

/* ============================================================
   响应式
   ============================================================ */

@media (max-width: 899px) {
  .hub-stage {
    min-height: 0;
    margin-top: var(--space-4);
    padding-block: var(--space-4) 0;
  }

  .hub-stage::before {
    font-size: clamp(8rem, 42vw, 13rem);
    opacity: 0.28;
  }

  .hub-stage__frame {
    inset: 0;
  }

  .hub-stage__strings {
    display: none;
  }

  .hub-cards {
    display: flex;
    gap: var(--space-4);
    width: calc(100% + var(--gutter) * 2);
    margin-inline: calc(var(--gutter) * -1);
    padding: var(--space-4) var(--gutter) var(--space-5);
    overflow-x: auto;
    overscroll-behavior-x: contain;
    scroll-snap-type: x mandatory;
    scrollbar-width: none;
  }

  .hub-cards::-webkit-scrollbar {
    display: none;
  }

  .hub-card {
    flex: 0 0 min(80vw, 21rem);
    scroll-snap-align: center;
  }

  .hub-card__media {
    height: clamp(12rem, 30vh, 17rem);
  }

  .hub-card:hover,
  .hub-card:focus-visible {
    transform: rotate(var(--rot, 0deg));
  }

  .hub-dots {
    display: flex;
  }

  .hub-calligraphy {
    margin-top: var(--space-6);
    padding-inline: var(--space-6);
  }

  .hub-next {
    margin-top: var(--space-5);
    padding-inline: var(--space-5);
  }
}

@media (max-width: 560px) {
  .hub-intro__subtitle {
    align-items: flex-start;
    font-size: var(--text-md);
  }

  .hub-intro__lead {
    padding-left: 0;
  }

  .hub-card__body {
    padding: var(--space-3) var(--space-4) var(--space-4);
  }

  .hub-card__stamp {
    top: var(--space-3);
    right: var(--space-3);
    font-size: 0.7rem;
  }

  .hub-stage {
    padding-top: var(--space-2);
  }
}
</style>
