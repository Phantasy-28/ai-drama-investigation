<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import SectionHead from '@/components/ui/SectionHead.vue'
import LockStamp from '@/components/ui/LockStamp.vue'
import InfringementOverlay from './InfringementOverlay.vue'
import InfringementCardLead from './InfringementCardLead.vue'
import FaceExperiment from './FaceExperiment.vue'
import VoiceBlindTest from './VoiceBlindTest.vue'
import WashTest from './WashTest.vue'
import { CALLIGRAPHY, CARDS, FLOW, META } from '@/data/chapters/infringement.js'
import { media } from '@/assets/media.js'
import { useActReveal } from '@/composables/useActReveal.js'
import { isReducedMotion } from '@/composables/useReducedMotion.js'
import {
  allCardsComplete,
  completeCard,
  isCardUnlocked,
  isChapterUnlocked,
  state,
} from '@/stores/progress.js'

/**
 * 01 侵权温床 · 同质化内容
 * ------------------------------------------------------------
 * hub（新 H2 + 原 H2 副标题 + 三张并列封面卡）+ 三张子幕。
 * - 桌面 full-motion：hub 进入后 pin 住整屏舞台，三卡完成前不放行；
 * - 移动端 / reduced / static：不 pin、不 overlay，三卡内容按文档流展开；
 * - 子幕由 InfringementOverlay 承载（Teleport 到 body）。
 */

/* ------------------------------------------------------------------ */
/* 结构                                                               */
/* ------------------------------------------------------------------ */

const rootRef = ref(null)
const stageRef = ref(null)
const trackRef = ref(null)

const unlocked = computed(
  () => isReducedMotion.value || isChapterUnlocked('homogeneous'),
)
const staticLike = computed(() => isReducedMotion.value)

const activeCard = ref(null)
const activeIndex = ref(0)
const shakingCard = ref('')

let lastTrigger = null
let shakeTimer = 0
let shakeFrame = 0
let finishFrame = 0
let focusTimer = 0
let focusGuardTimer = 0
let focusGuardTrigger = null
let focusGuardHandler = null
let finalPending = false
let pinTrigger = null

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
    image: media.clues.ev22,
    zoom: 1.04,
    position: '50% 34%',
    origin: '50% 42%',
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

function cardState(card) {
  if (state.cards[card.id] === true) return 'done'
  if (staticLike.value) return 'available'
  return isCardUnlocked(card.id) ? 'available' : 'locked'
}

function stateLabel(card) {
  return card.state[cardState(card)]
}

function cardMetaLine(card) {
  return `${card.evidenceNo} · ${card.tag}`
}

function cardIsLocked(card) {
  return cardState(card) === 'locked'
}

function visual(card) {
  return CARD_VISUALS[card.id]
}

function handleCardClick(card, event) {
  // 静态 / reduced：卡面作为锚点目录，交给原生 <a> 跳转。
  if (staticLike.value) return

  if (cardIsLocked(card)) {
    event.preventDefault()
    shakeCard(card.id)
    return
  }

  openOverlay(card.id, event.currentTarget)
}

function openOverlay(id, trigger) {
  if (staticLike.value) return
  lastTrigger = trigger instanceof HTMLElement ? trigger : null
  activeCard.value = id
}

/* ------------------------------------------------------------------ */
/* 锁定卡轻微抖动 + 移动端进度点                                       */
/* ------------------------------------------------------------------ */

function shakeCard(id) {
  if (shakeTimer) {
    clearTimeout(shakeTimer)
    shakeTimer = 0
  }
  if (shakeFrame) {
    cancelAnimationFrame(shakeFrame)
    shakeFrame = 0
  }

  shakingCard.value = ''
  shakeFrame = requestAnimationFrame(() => {
    shakeFrame = 0
    shakingCard.value = id
    shakeTimer = window.setTimeout(() => {
      shakingCard.value = ''
      shakeTimer = 0
    }, 480)
  })
}

function shakeFirstPending() {
  const pending = orderedCards.find((card) => state.cards[card.id] !== true)
  if (pending) shakeCard(pending.id)
}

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

function handleOverlayComplete() {
  const id = activeCard.value
  if (!id) return

  const before = allCardsComplete.value
  completeCard(id)

  if (!before && allCardsComplete.value) {
    finalPending = true
    // 三卡完成即释放 pin；滚动到低俗化章在 overlay 收束关闭后执行。
    destroyPin()
  }
}

function handleOverlayClose() {
  const shouldFinish = finalPending
  finalPending = false

  const trigger = lastTrigger
  lastTrigger = null
  activeCard.value = null

  nextTick(() => {
    if (!trigger || !trigger.isConnected) return

    const focusTrigger = () => {
      try {
        trigger.focus({ preventScroll: true })
      } catch (error) {
        trigger.focus()
      }
    }

    focusTrigger()

    // 浏览器移除 Teleport 对话框后可能把焦点退回 body；用一次性 focusout 守卫补回。
    if (focusGuardTrigger && focusGuardHandler) {
      focusGuardTrigger.removeEventListener('focusout', focusGuardHandler)
    }
    focusGuardTrigger = trigger
    focusGuardHandler = () => {
      requestAnimationFrame(() => {
        if (!trigger.isConnected) return
        if (document.activeElement === document.body) focusTrigger()
      })
    }
    trigger.addEventListener('focusout', focusGuardHandler)
    if (focusGuardTimer) window.clearTimeout(focusGuardTimer)
    focusGuardTimer = window.setTimeout(() => {
      focusGuardTimer = 0
      if (focusGuardTrigger && focusGuardHandler) {
        focusGuardTrigger.removeEventListener('focusout', focusGuardHandler)
      }
      focusGuardTrigger = null
      focusGuardHandler = null
    }, 900)

    // 再兜底一次，覆盖 ScrollTrigger.refresh 之后的焦点修正。
    if (focusTimer) window.clearTimeout(focusTimer)
    focusTimer = window.setTimeout(() => {
      focusTimer = 0
      if (!trigger.isConnected) return
      // 只在焦点掉回 body 时补；用户主动 Tab 到别处不抢回。
      if (document.activeElement === document.body) focusTrigger()
    }, 450)

    if (shouldFinish) {
      ScrollTrigger.refresh()
      finishFrame = requestAnimationFrame(() => {
        finishFrame = 0
        const target = document.getElementById('vulgar')
        if (!target) return
        target.scrollIntoView({
          behavior: isReducedMotion.value ? 'auto' : 'smooth',
          block: 'start',
        })
      })
    } else {
      refresh()
    }
  })
}

/* ------------------------------------------------------------------ */
/* Pin / 入场                                                          */
/* ------------------------------------------------------------------ */

function destroyPin() {
  if (!pinTrigger) return
  const trigger = pinTrigger
  pinTrigger = null
  trigger.kill()
}

function buildScene({ gsap, mm }) {
  const stage = stageRef.value
  const root = rootRef.value
  if (!stage || !root) return

  // 原 H2 副标题 + intro 的轻入场
  const introEls = Array.from(root.querySelectorAll('.hub-intro__subtitle, .hub-intro__lead'))
  if (introEls.length) {
    gsap.set(introEls, { opacity: 0, y: 18 })
    gsap.to(introEls, {
      opacity: 1,
      y: 0,
      duration: 0.8,
      ease: 'power3.out',
      stagger: 0.12,
      clearProps: 'opacity,transform',
      scrollTrigger: {
        trigger: introEls[0],
        start: 'top 88%',
        once: true,
      },
    })
  }

  // 三张封面卡的入场（滚动到舞台前完成）
  const cards = Array.from(stage.querySelectorAll('.hub-card'))
  const calligraphy = stage.querySelector('.hub-calligraphy')

  if (cards.length) {
    const rotations = [-2.2, 1.2, -1.6]
    gsap.set(cards, {
      opacity: 0,
      y: 54,
      rotate: (index) => rotations[index] ?? 0,
    })

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: stage,
        start: 'top 84%',
        once: true,
      },
    })

    tl.to(cards, {
      opacity: 1,
      y: 0,
      rotate: (index) => rotations[index] ?? 0,
      duration: 0.95,
      ease: 'power3.out',
      stagger: 0.12,
      clearProps: 'opacity,transform',
    })

    if (calligraphy) {
      gsap.set(calligraphy, { opacity: 0, y: 22 })
      tl.to(
        calligraphy,
        { opacity: 1, y: 0, duration: 0.85, clearProps: 'opacity,transform' },
        '-=0.4',
      )
    }
  }

  // 三卡已完成（刷新恢复）：不再 pin，也不再拦滚动。
  if (allCardsComplete.value) return

  mm.add(
    '(min-width: 900px) and (min-height: 620px) and (prefers-reduced-motion: no-preference) and (pointer: fine)',
    () => {
      if (allCardsComplete.value) return undefined

      const el = stageRef.value
      if (!el) return undefined

      const trigger = ScrollTrigger.create({
        trigger: el,
        start: 'top top',
        end: () => `+=${Math.round(window.innerHeight * 0.95)}`,
        pin: true,
        pinSpacing: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onLeave: (self) => {
          if (allCardsComplete.value) return
          // 三卡未完成：不放行到低俗化章，停在 pin 末端（舞台仍满屏）。
          const holdTop = Math.max(0, self.end - 2)
          try {
            window.scrollTo({ top: holdTop, left: 0, behavior: 'instant' })
          } catch (error) {
            window.scrollTo(0, holdTop)
          }
          shakeFirstPending()
        },
      })

      pinTrigger = trigger

      return () => {
        if (pinTrigger === trigger) pinTrigger = null
        trigger.kill()
      }
    },
  )
}

const { start, stop, refresh } = useActReveal(rootRef, buildScene)

// 章节门闩在 intake 钉上后才渲染舞台；解锁后重启本幕的 GSAP 场景。
watch(
  unlocked,
  async (value) => {
    if (!value) {
      stop()
      activeCard.value = null
      finalPending = false
      return
    }
    await nextTick()
    stop()
    start()
  },
  { flush: 'post' },
)

// 模式切到 reduced / static 时不再保留 overlay。
watch(staticLike, (value) => {
  if (value) {
    finalPending = false
    activeCard.value = null
  }
})

onBeforeUnmount(() => {
  if (shakeTimer) clearTimeout(shakeTimer)
  if (shakeFrame) cancelAnimationFrame(shakeFrame)
  if (finishFrame) cancelAnimationFrame(finishFrame)
  if (focusTimer) clearTimeout(focusTimer)
  if (focusGuardTimer) clearTimeout(focusGuardTimer)
  if (focusGuardTrigger && focusGuardHandler) {
    focusGuardTrigger.removeEventListener('focusout', focusGuardHandler)
  }
  shakeTimer = 0
  shakeFrame = 0
  finishFrame = 0
  focusTimer = 0
  focusGuardTimer = 0
  focusGuardTrigger = null
  focusGuardHandler = null
  shakingCard.value = ''
  lastTrigger = null
  finalPending = false
  destroyPin()
})
</script>

<template>
  <section
    id="homogeneous"
    ref="rootRef"
    class="chapter chapter-alt homogeneous"
    :class="{ 'is-locked': !unlocked }"
    aria-labelledby="homogeneous-title"
    data-chapter="homogeneous"
  >
    <SectionHead
      heading-id="homogeneous-title"
      :no="META.chapter"
      :kicker="META.eyebrow"
      :title="META.title"
    />

    <div v-if="unlocked" class="chapter-body homogeneous__body">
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
            class="hub-card"
            :class="[
              `is-${cardState(card)}`,
              { 'is-shaking': shakingCard === card.id },
            ]"
            :style="{ '--rot': CARD_ROTATIONS[index] }"
            :aria-disabled="
              !staticLike && cardIsLocked(card) ? 'true' : undefined
            "
            @click="handleCardClick(card, $event)"
          >
            <span class="hub-card__pin" aria-hidden="true"></span>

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
              <span class="hub-card__tape" aria-hidden="true"></span>
            </span>

            <span class="hub-card__body">
              <span class="hub-card__head">
                <span class="hub-card__no">{{ card.no }}</span>
                <span class="hub-card__tag">{{ card.tag }}</span>
              </span>
              <span class="hub-card__title">{{ card.title }}</span>
              <span class="hub-card__meta">{{ card.evidenceNo }}</span>
            </span>

            <span class="hub-card__stamp">{{ stateLabel(card) }}</span>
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
            :done="state.cards.face"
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

    <div v-else class="chapter-seal">
      <LockStamp />
    </div>

    <InfringementOverlay
      v-if="activeCard && !staticLike"
      :card="activeCard"
      @complete="handleOverlayComplete"
      @close="handleOverlayClose"
    />
  </section>
</template>

<style scoped>
/* GSAP 失败兜底：即使 gsap.set 已经写入初始态，内容也必须可见 */
html[data-gsap="off"] .hub-card {
  opacity: 1 !important;
  transform: rotate(var(--rot, 0deg)) !important;
}

html[data-gsap="off"] .hub-calligraphy,
html[data-gsap="off"] .hub-intro__subtitle,
html[data-gsap="off"] .hub-intro__lead {
  opacity: 1 !important;
  transform: none !important;
}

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
  border: var(--border-width) solid var(--line);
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
  position: relative;
  display: flex;
  min-width: 0;
  flex-direction: column;
  padding: 0;
  border: var(--border-width) solid var(--line);
  background: var(--paper);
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
  border-color: var(--accent);
  box-shadow: 0 2rem 4rem -1.8rem var(--shadow-color);
  transform: translateY(-0.6rem) rotate(0deg);
}

.hub-card:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 4px;
}

.hub-card__pin {
  position: absolute;
  top: -0.5rem;
  left: 50%;
  z-index: 4;
  width: 0.9rem;
  height: 0.9rem;
  border: 1px solid color-mix(in srgb, var(--gold) 60%, var(--ink));
  border-radius: 50%;
  background: var(--gold);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.45);
  transform: translateX(-50%);
}

.hub-card__media {
  position: relative;
  display: block;
  height: clamp(13.5rem, 35vh, 21rem);
  overflow: hidden;
  border-bottom: var(--border-width) solid var(--line);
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

.hub-card__tape {
  display: none;
  position: absolute;
  inset: 0;
  z-index: 2;
  background: repeating-linear-gradient(
    135deg,
    transparent 0,
    transparent 17px,
    color-mix(in srgb, var(--ink) 8%, transparent) 17px,
    color-mix(in srgb, var(--ink) 8%, transparent) 19px
  );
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
  color: var(--gold);
}

.hub-card__tag {
  padding: 0.1rem 0.45rem;
  border: var(--border-width) solid var(--line);
  color: var(--accent);
  letter-spacing: 0.14em;
}

.hub-card__title {
  font-family: var(--font-serif);
  font-size: clamp(1.2rem, 1.02rem + 0.55vw, 1.5rem);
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
  z-index: 3;
  padding: 0.5rem 0.32rem;
  border: 2px solid currentColor;
  background: color-mix(in srgb, var(--bg) 74%, transparent);
  box-shadow: inset 0 0 0 1px currentColor;
  color: var(--accent);
  font-family: var(--font-serif);
  font-size: 0.78rem;
  font-weight: 600;
  letter-spacing: 0.3em;
  line-height: 1;
  text-align: center;
  transform: rotate(3deg);
  writing-mode: vertical-rl;
}

/* 状态 */
.hub-card.is-locked {
  cursor: not-allowed;
  border-color: color-mix(in srgb, var(--gold) 40%, var(--line));
  background: color-mix(in srgb, var(--paper) 72%, var(--bg));
}

.hub-card.is-locked .hub-card__media img {
  filter: grayscale(1) brightness(0.66) contrast(0.95);
}

.hub-card.is-locked .hub-card__tape {
  display: block;
}

.hub-card.is-locked .hub-card__title,
.hub-card.is-locked .hub-card__meta {
  color: var(--ink-dim);
}

.hub-card.is-locked .hub-card__stamp {
  color: var(--gold);
  opacity: 0.9;
}

.hub-card.is-locked:hover {
  border-color: color-mix(in srgb, var(--gold) 48%, var(--line));
  box-shadow: 0 1.5rem 3.2rem -1.9rem var(--shadow-color);
  transform: rotate(var(--rot, 0deg));
}

.hub-card.is-locked:hover .hub-card__picture img {
  transform: scale(var(--zoom, 1));
}

.hub-card.is-available .hub-card__stamp {
  color: var(--accent);
}

.hub-card.is-done {
  border-color: color-mix(in srgb, var(--alert) 34%, var(--line));
}

.hub-card.is-done .hub-card__stamp {
  color: var(--alert);
  opacity: 0.94;
}

.hub-card.is-done .hub-card__title {
  color: var(--ink);
}

@keyframes hub-card-shake {
  0%,
  100% {
    transform: rotate(var(--rot, 0deg));
  }
  18% {
    transform: rotate(calc(var(--rot, 0deg) - 1.5deg)) translateX(-4px);
  }
  38% {
    transform: rotate(calc(var(--rot, 0deg) + 1.4deg)) translateX(4px);
  }
  58% {
    transform: rotate(calc(var(--rot, 0deg) - 1deg)) translateX(-3px);
  }
  78% {
    transform: rotate(calc(var(--rot, 0deg) + 0.7deg)) translateX(2px);
  }
}

.hub-card.is-shaking {
  animation: hub-card-shake 0.46s var(--ease-out);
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
