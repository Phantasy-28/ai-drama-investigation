<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import Book3D from '@/components/design/Book3D.vue'
import { media } from '@/assets/media.js'
import { newMedia } from '@/assets/new/media.js'
import { COURT } from '@/data/chapters/court.js'
import { sanitizeHtml } from '@/components/chapters/intake/sanitizeHtml.js'
import { useFocusTrap } from '@/composables/useFocusTrap.js'
import { useReducedMotion } from '@/composables/useReducedMotion.js'
import { useScrollLock } from '@/composables/useScrollLock.js'

/**
 * CourtroomExperience —— 全屏庭审体验（FIX-B）。
 *
 * 契约：
 *   <CourtroomExperience :open="courtOpen" @close="courtOpen=false" @finish="onCourtFinish" />
 *
 * 七幕：brief → claims → facts → dialogue → manual → rulings → verdict。
 * 全部由访问者点击推进，不自动切幕；✕ / Esc 提前退出只 emit close；
 * 最后一幕完成 emit finish，并立即收层返回接案。
 * 组件只负责全屏体验，入口卡仍在接案页。
 */

const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['close', 'finish'])

const { isReducedMotion } = useReducedMotion()
const { lock, unlock } = useScrollLock()

const overlayEl = ref(null)
const scrollEl = ref(null)
const frameEl = ref(null)
const lawsPanelEl = ref(null)
const transcriptEl = ref(null)

const isOpen = ref(false)
const scene = ref('brief')
const finishing = ref(false)

const lawsRead = ref(0)

const dialogueRevealed = ref(1)
const dialogueTyped = ref(0)
const dialogueTyping = ref(false)

const split = ref(50)
const splitRounded = computed(() => Math.round(split.value))
const splitValueText = computed(
  () => `原告生活照 ${splitRounded.value}%，剧中角色截图 ${100 - splitRounded.value}%`,
)

const q1Pick = ref(null)
const q1Solved = ref(false)
const q1Wrong = ref(false)
const q2Pick = ref(null)
const q2Solved = ref(false)
const q2Wrong = ref(false)

const gavelStruck = ref(false)
const verdictOpen = ref(false)
const verdictTyped = ref(0)
const verdictDone = ref(false)

const brief = COURT.brief
const claims = COURT.claims
const facts = COURT.facts
const dialogue = COURT.dialogue
const manual = COURT.manual
const rulings = COURT.rulings
const verdict = COURT.verdict

/* 文案里的 <b> 只在渲染前过一遍白名单清洗，不把数据字符串直接交给 v-html。 */
const briefSections = brief.sections.map((section) => ({
  ...section,
  paragraphs: section.paragraphs.map((paragraph) => sanitizeHtml(paragraph)),
}))
const plaintiffParagraphs = claims.plaintiff.paragraphs.map((paragraph) =>
  sanitizeHtml(paragraph),
)
const defendantParties = claims.defendant.parties.map((party) => ({
  ...party,
  html: sanitizeHtml(party.text),
}))

const stageActs = COURT.acts.slice(0, 6)

const sceneIndex = computed(() => {
  const index = COURT.acts.findIndex((act) => act.id === scene.value)
  return index < 0 ? 0 : index
})
const isVerdict = computed(() => scene.value === 'verdict')
const currentAct = computed(() => COURT.acts[sceneIndex.value] || COURT.acts[0])
const progressText = computed(() =>
  isVerdict.value ? '判决' : `第 ${sceneIndex.value + 1} / 6 幕`,
)
const stepStates = computed(() =>
  stageActs.map((_, index) => {
    if (isVerdict.value) return 'done'
    if (index < sceneIndex.value) return 'done'
    if (index === sceneIndex.value) return 'active'
    return 'todo'
  }),
)

/* ---------- 焦点与层 ---------- */

const { activate } = useFocusTrap(overlayEl, {
  active: isOpen,
  initialFocus: '.court__heading',
  onEscape: requestClose,
})

function focusHeading() {
  const heading = overlayEl.value?.querySelector('.court__heading')
  if (heading && typeof heading.focus === 'function') {
    heading.focus({ preventScroll: true })
  }
}

/* ---------- 计时器：统一清理 ---------- */

const timers = new Set()
let dialogueTimer = null
let verdictTimer = null

function schedule(callback, delay) {
  const id = window.setTimeout(() => {
    timers.delete(id)
    callback()
  }, delay)
  timers.add(id)
  return id
}

function clearTimers() {
  timers.forEach((id) => window.clearTimeout(id))
  timers.clear()
}

function stopDialogueTyping() {
  if (dialogueTimer !== null) {
    window.clearInterval(dialogueTimer)
    dialogueTimer = null
  }
  dialogueTyping.value = false
}

function stopVerdictTyping() {
  if (verdictTimer !== null) {
    window.clearInterval(verdictTimer)
    verdictTimer = null
  }
}

function stopAllTimers() {
  clearTimers()
  stopDialogueTyping()
  stopVerdictTyping()
}

/* ---------- 重置 / 开关 ---------- */

function resetState() {
  scene.value = 'brief'
  finishing.value = false
  lawsRead.value = 0
  dialogueRevealed.value = 1
  dialogueTyped.value = 0
  dialogueTyping.value = false
  split.value = 50
  q1Pick.value = null
  q1Solved.value = false
  q1Wrong.value = false
  q2Pick.value = null
  q2Solved.value = false
  q2Wrong.value = false
  gavelStruck.value = false
  verdictOpen.value = false
  verdictTyped.value = 0
  verdictDone.value = false
}

function openCourt() {
  if (isOpen.value) return
  stopAllTimers()
  resetState()
  isOpen.value = true
  lock()

  nextTick(() => {
    if (!isOpen.value) return
    activate()
    focusHeading()
    if (scrollEl.value) scrollEl.value.scrollTop = 0
  })
}

function hideCourt() {
  stopAllTimers()
  isOpen.value = false
  unlock()
}

/** 提前退出：只 emit close，不钉证据、不切下一章。 */
function requestClose() {
  if (!isOpen.value || finishing.value) return
  hideCourt()
  emit('close')
}

/** 最后一幕完成：emit finish 并立即关闭全屏层。 */
function finishCourt() {
  if (!isOpen.value || finishing.value) return
  finishing.value = true
  hideCourt()
  emit('finish')
}

watch(
  () => props.open,
  (open) => {
    if (open) openCourt()
    else hideCourt()
  },
  { immediate: true },
)

/* ---------- 幕切换 ---------- */

function goScene(next) {
  if (!isOpen.value || finishing.value) return
  if (scene.value === next) return

  scene.value = next
  nextTick(() => {
    if (!isOpen.value) return
    if (scrollEl.value) scrollEl.value.scrollTop = 0
    focusHeading()
  })
}

/* ---------- 第三幕：对比滑杆 ---------- */

let dragging = false
let dragStartX = 0
let dragStartSplit = 50
let dragged = false

function clampSplit(value) {
  return Math.max(0, Math.min(100, value))
}

function setSplitFromClientX(clientX) {
  const rect = frameEl.value?.getBoundingClientRect()
  if (!rect || !rect.width) return
  split.value = clampSplit(((clientX - rect.left) / rect.width) * 100)
}

function isMobileLike() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
  return window.matchMedia('(max-width: 640px), (pointer: coarse)').matches
}

function onCompareDown(event) {
  if (event.isPrimary === false) return
  if (event.button !== undefined && event.button !== 0) return

  dragging = true
  dragged = false
  dragStartX = event.clientX
  dragStartSplit = split.value

  const frame = frameEl.value
  if (frame && typeof frame.setPointerCapture === 'function') {
    try {
      frame.setPointerCapture(event.pointerId)
    } catch (error) {
      /* 指针捕获不可用时仍可拖动，只是移出画面后会中断 */
    }
  }
}

function onCompareMove(event) {
  if (!dragging) return
  if (Math.abs(event.clientX - dragStartX) > 3) dragged = true
  if (!dragged) return
  if (event.cancelable) event.preventDefault()
  setSplitFromClientX(event.clientX)
}

function onCompareEnd(event) {
  if (!dragging) return
  dragging = false

  const frame = frameEl.value
  if (frame && typeof frame.releasePointerCapture === 'function') {
    try {
      frame.releasePointerCapture(event.pointerId)
    } catch (error) {
      /* 已自动释放 */
    }
  }

  if (dragged) return

  if (isMobileLike()) {
    /* 移动端点按切换：默认 50% 先看生活照，再点回剧中角色。 */
    split.value = dragStartSplit > 50 ? 6 : 94
    return
  }

  setSplitFromClientX(event.clientX)
}

function onCompareCancel(event) {
  if (!dragging) return
  dragging = false
  const frame = frameEl.value
  if (frame && typeof frame.releasePointerCapture === 'function') {
    try {
      frame.releasePointerCapture(event.pointerId)
    } catch (error) {
      /* 忽略 */
    }
  }
}

function onCompareLost() {
  dragging = false
}

function onCompareKeydown(event) {
  const key = event.key
  if (key === 'ArrowLeft' || key === 'ArrowDown') {
    event.preventDefault()
    split.value = clampSplit(split.value - 4)
    return
  }
  if (key === 'ArrowRight' || key === 'ArrowUp') {
    event.preventDefault()
    split.value = clampSplit(split.value + 4)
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

/* ---------- 第四幕：逐条质询 ---------- */

const visibleDialogue = computed(() =>
  dialogue.lines.slice(0, dialogueRevealed.value).map((line, index) => {
    const isCurrent = index === dialogueRevealed.value - 1
    return {
      speaker: line.speaker,
      text: isCurrent ? line.text.slice(0, dialogueTyped.value) : line.text,
      typing: isCurrent && dialogueTyping.value,
    }
  }),
)

const dialogueAllShown = computed(
  () => dialogueRevealed.value >= dialogue.lines.length && !dialogueTyping.value,
)

function typeDialogueLine(index) {
  stopDialogueTyping()
  const text = dialogue.lines[index]?.text || ''
  if (!text) return

  if (isReducedMotion.value) {
    dialogueTyped.value = text.length
    return
  }

  dialogueTyped.value = 0
  dialogueTyping.value = true

  dialogueTimer = window.setInterval(() => {
    if (!isOpen.value) {
      stopDialogueTyping()
      return
    }
    if (dialogueTyped.value >= text.length) {
      stopDialogueTyping()
      return
    }
    dialogueTyped.value += 1
    if (dialogueTyped.value >= text.length) stopDialogueTyping()
  }, 24)
}

function scrollTranscript() {
  const lines = transcriptEl.value?.querySelectorAll('.dialogue__line')
  const last = lines?.[lines.length - 1]
  if (!last || typeof last.scrollIntoView !== 'function') return
  try {
    last.scrollIntoView({
      behavior: isReducedMotion.value ? 'auto' : 'smooth',
      block: 'nearest',
    })
  } catch (error) {
    /* 老浏览器忽略 options */
  }
}

function enterDialogue() {
  if (!isOpen.value || finishing.value) return
  dialogueRevealed.value = 1
  dialogueTyped.value = 0
  goScene('dialogue')
  typeDialogueLine(0)
}

function revealNextDialogue() {
  // 打字中点击“继续质询”：先把当前句补全，再在下一次点击进入下一条。
  if (dialogueTyping.value) {
    const current = dialogue.lines[dialogueRevealed.value - 1]
    dialogueTyped.value = current?.text.length || 0
    stopDialogueTyping()
    nextTick(scrollTranscript)
    return
  }
  if (dialogueRevealed.value >= dialogue.lines.length) return

  dialogueRevealed.value += 1
  dialogueTyped.value = 0
  typeDialogueLine(dialogueRevealed.value - 1)
  nextTick(scrollTranscript)
}

/* ---------- 第五幕：法官手册 ---------- */

const manualDone = computed(() => lawsRead.value >= manual.laws.length)
const revealedLaws = computed(() => manual.laws.slice(0, lawsRead.value))
const manualTap = computed(() => {
  if (manualDone.value) return manual.cover.tapDone
  if (lawsRead.value === 0) return manual.cover.tap
  return manual.cover.tapMore.replace('{n}', String(lawsRead.value))
})
const manualLabel = computed(() =>
  manualDone.value ? manual.cover.tapDone : `法官手册，${manualTap.value}`,
)
const manualStatus = computed(() =>
  lawsRead.value === 0
    ? ''
    : `已揭示第 ${lawsRead.value} 条，共 ${manual.laws.length} 条。`,
)

function readNextLaw() {
  if (!isOpen.value || manualDone.value) return
  lawsRead.value += 1

  nextTick(() => {
    /* 单列时手册在法条上方；自动滚动会把手册顶出视口，反而让连续三次点击变难。 */
    if (
      typeof window === 'undefined' ||
      typeof window.matchMedia !== 'function' ||
      !window.matchMedia('(min-width: 981px)').matches
    ) {
      return
    }

    const cards = lawsPanelEl.value?.querySelectorAll('.court-law')
    const last = cards?.[cards.length - 1]
    if (!last || typeof last.scrollIntoView !== 'function') return
    try {
      last.scrollIntoView({
        behavior: isReducedMotion.value ? 'auto' : 'smooth',
        block: 'nearest',
      })
    } catch (error) {
      /* 忽略 */
    }
  })
}

/* ---------- 第六幕：审议裁决 ---------- */

/** 两个选项都视为有效作答：立即给出反馈与裁判，不要求重试。 */
function answerRuling(which, option) {
  if (which === 1) {
    if (q1Solved.value) return
    q1Pick.value = option.value
    q1Wrong.value = option.value !== rulings.q1.answer
    q1Solved.value = true
    return
  }

  if (q2Solved.value) return
  q2Pick.value = option.value
  q2Wrong.value = option.value !== rulings.q2.answer
  q2Solved.value = true
}

const q1Feedback = computed(() =>
  q1Pick.value ? rulings.q1.feedback?.[q1Pick.value] || '' : '',
)
const q2Feedback = computed(() =>
  q2Pick.value ? rulings.q2.feedback?.[q2Pick.value] || '' : '',
)

/* ---------- 最后一幕：判决 ---------- */

const verdictOffsets = computed(() => {
  let start = 0
  return verdict.paragraphs.map((text) => {
    const offset = { start, end: start + text.length }
    start += text.length
    return offset
  })
})

const verdictTotal = computed(() =>
  verdict.paragraphs.reduce((sum, text) => sum + text.length, 0),
)

const verdictVisibleParagraphs = computed(() =>
  verdict.paragraphs
    .map((text, index) => {
      const offset = verdictOffsets.value[index]
      const visibleLength = Math.max(0, Math.min(text.length, verdictTyped.value - offset.start))
      return {
        start: offset.start,
        text: text.slice(0, visibleLength),
        typing: visibleLength > 0 && visibleLength < text.length,
      }
    })
    .filter((paragraph) => paragraph.text.length > 0),
)

const verdictStatus = computed(() => (verdictDone.value ? '判决宣读完毕。' : ''))

function startVerdictTyping() {
  stopVerdictTyping()

  if (isReducedMotion.value) {
    verdictTyped.value = verdictTotal.value
    verdictDone.value = true
    return
  }

  verdictTyped.value = 0
  verdictDone.value = false

  verdictTimer = window.setInterval(() => {
    if (!isOpen.value) {
      stopVerdictTyping()
      return
    }
    if (verdictTyped.value >= verdictTotal.value) {
      stopVerdictTyping()
      verdictDone.value = true
      return
    }
    verdictTyped.value += 1
    if (verdictTyped.value >= verdictTotal.value) {
      stopVerdictTyping()
      verdictDone.value = true
    }
  }, 24)
}

function strikeGavel() {
  if (gavelStruck.value || finishing.value || !isOpen.value) return

  gavelStruck.value = true

  if (isReducedMotion.value) {
    verdictOpen.value = true
    startVerdictTyping()
    return
  }

  schedule(() => {
    if (!isOpen.value) return
    verdictOpen.value = true
    startVerdictTyping()
  }, 260)
}

onBeforeUnmount(() => {
  stopAllTimers()
  dragging = false
  if (isOpen.value) {
    isOpen.value = false
    unlock()
  }
})
</script>

<template>
  <Teleport to="body">
    <Transition name="court-fade">
      <div
        v-if="isOpen"
        ref="overlayEl"
        class="court"
        role="dialog"
        aria-modal="true"
        :aria-label="COURT.ariaLabel"
      >
        <div class="court__texture" aria-hidden="true"></div>

        <header class="court__head">
          <div class="court__head-left">
            <span class="court__mark">COURT RECORD</span>
            <ol class="court__steps" aria-hidden="true">
              <li
                v-for="(state, index) in stepStates"
                :key="stageActs[index].id"
                class="court__step"
                :class="'is-' + state"
              ></li>
            </ol>
          </div>

          <div class="court__head-right">
            <span class="court__count">{{ progressText }}</span>
            <button
              type="button"
              class="court__close"
              :aria-label="COURT.close"
              @click="requestClose"
            >
              <span class="court__close-glyph" aria-hidden="true">✕</span>
              <span class="court__close-text">{{ COURT.close }}</span>
            </button>
          </div>
        </header>

        <main ref="scrollEl" class="court__scroll">
          <div class="court__stage">
            <!-- ================= 第一幕 · 卷宗提要 ================= -->
            <section
              v-if="scene === 'brief'"
              class="court__view court-brief"
              aria-labelledby="court-brief-title"
            >
              <div class="brief__head">
                <p class="brief__kicker">{{ brief.kicker }}</p>
                <h2
                  id="court-brief-title"
                  class="court__heading brief__title"
                  tabindex="-1"
                >
                  {{ brief.title }}
                </h2>
              </div>

              <div class="brief__sheet court-paper">
                <article
                  v-for="section in briefSections"
                  :key="section.no"
                  class="brief__section"
                >
                  <span class="brief__no" aria-hidden="true">{{ section.no }}</span>
                  <div class="brief__main">
                    <h3 class="brief__label">
                      {{ section.label }}
                    </h3>
                    <p
                      v-for="(paragraph, index) in section.paragraphs"
                      :key="index"
                      class="brief__p"
                      v-html="paragraph"
                    ></p>
                  </div>
                </article>

                <div class="brief__question">
                  <p>{{ brief.question }}</p>
                </div>
              </div>

              <button
                type="button"
                class="court-btn"
                data-autofocus
                @click="goScene('claims')"
              >
                {{ brief.next }}
              </button>
            </section>

            <!-- ================= 第二幕 · 双方主张 ================= -->
            <section
              v-else-if="scene === 'claims'"
              class="court__view court-claims"
              aria-labelledby="court-claims-title"
            >
              <header class="claims__head">
                <p class="court__kicker">{{ claims.kicker }}</p>
                <h2
                  id="court-claims-title"
                  class="court__heading claims__title"
                  tabindex="-1"
                >
                  {{ claims.title }}
                </h2>
              </header>

              <div class="claims__grid">
                <article class="claims-card court-paper">
                  <span class="claims-card__tag" aria-hidden="true">{{ claims.plaintiff.tag }}</span>
                  <span class="claims-card__rule" aria-hidden="true"></span>
                  <h3>{{ claims.plaintiff.title }}</h3>
                  <p
                    v-for="(paragraph, index) in plaintiffParagraphs"
                    :key="index"
                    v-html="paragraph"
                  ></p>
                </article>

                <article class="claims-card court-paper">
                  <span class="claims-card__tag" aria-hidden="true">{{ claims.defendant.tag }}</span>
                  <span class="claims-card__rule" aria-hidden="true"></span>
                  <h3>{{ claims.defendant.title }}</h3>
                  <p
                    v-for="party in defendantParties"
                    :key="party.label"
                    class="claims-card__party"
                  >
                    <b class="claims-card__label">{{ party.label }}</b><span v-html="party.html"></span>
                  </p>
                </article>
              </div>

              <button
                type="button"
                class="court-btn"
                data-autofocus
                @click="goScene('facts')"
              >
                {{ claims.next }}
              </button>
            </section>

            <!-- ================= 第三幕 · 事实查明 ================= -->
            <section
              v-else-if="scene === 'facts'"
              class="court__view court-facts"
              aria-labelledby="court-facts-title"
            >
              <header class="facts__head">
                <p class="court__kicker">{{ facts.kicker }}</p>
                <h2
                  id="court-facts-title"
                  class="court__heading facts__title"
                  tabindex="-1"
                >
                  {{ facts.title }}
                </h2>
              </header>

              <div class="facts__layout">
                <div class="facts__text">
                  <p class="facts__lead">{{ facts.paragraph }}</p>
                  <p class="facts__hint">{{ facts.hint }}</p>
                </div>

                <figure class="facts__figure">
                  <div
                    ref="frameEl"
                    class="compare"
                    :style="{ '--split': split + '%' }"
                    @pointerdown="onCompareDown"
                    @pointermove="onCompareMove"
                    @pointerup="onCompareEnd"
                    @pointercancel="onCompareCancel"
                    @lostpointercapture="onCompareLost"
                  >
                    <img
                      class="compare__img compare__img--base"
                      :src="newMedia.court.dramaRole"
                      :alt="facts.labels.role"
                      draggable="false"
                      decoding="async"
                    />
                    <img
                      class="compare__img compare__img--top"
                      :src="newMedia.court.plaintiffLife"
                      :alt="facts.labels.life"
                      draggable="false"
                      decoding="async"
                    />

                    <span class="compare__label compare__label--left">{{ facts.labels.life }}</span>
                    <span class="compare__label compare__label--right">{{ facts.labels.role }}</span>

                    <div class="compare__divider" aria-hidden="true"></div>

                    <div
                      class="compare__handle"
                      role="slider"
                      tabindex="0"
                      aria-orientation="horizontal"
                      aria-valuemin="0"
                      aria-valuemax="100"
                      :aria-valuenow="splitRounded"
                      :aria-valuetext="splitValueText"
                      :aria-label="facts.sliderLabel"
                      @keydown="onCompareKeydown"
                    >
                      <span class="compare__grip" aria-hidden="true">↔</span>
                    </div>
                  </div>
                  <figcaption class="compare__caption">{{ facts.caption }}</figcaption>
                </figure>
              </div>

              <div class="facts__social court-paper">
                <p>{{ facts.social }}</p>
              </div>

              <button
                type="button"
                class="court-btn"
                data-autofocus
                @click="enterDialogue"
              >
                {{ facts.next }}
              </button>
            </section>

            <!-- ================= 第四幕 · 质询 ================= -->
            <section
              v-else-if="scene === 'dialogue'"
              class="court__view court-dialogue"
              aria-labelledby="court-dialogue-title"
            >
              <header class="dialogue__head">
                <p class="court__kicker">{{ dialogue.kicker }}</p>
                <h2
                  id="court-dialogue-title"
                  class="court__heading dialogue__title"
                  tabindex="-1"
                >
                  {{ dialogue.title }}
                </h2>
              </header>

              <div ref="transcriptEl" class="dialogue__sheet court-paper">
                <div
                  v-for="(line, index) in visibleDialogue"
                  :key="index"
                  class="dialogue__line"
                >
                  <span class="dialogue__speaker">「{{ line.speaker }}」</span>
                  <p class="dialogue__text">{{ line.text }}<span
                    v-if="line.typing"
                    class="dialogue__caret"
                    aria-hidden="true"
                  ></span></p>
                </div>
              </div>

              <button
                type="button"
                class="court-btn"
                :class="{ 'court-btn--ghost': !dialogueAllShown }"
                :disabled="dialogueTyping"
                data-autofocus
                @click="dialogueAllShown ? goScene('manual') : revealNextDialogue()"
              >
                {{ dialogueAllShown ? dialogue.next : dialogue.continue }}
              </button>
            </section>

            <!-- ================= 第五幕 · 法官手册 ================= -->
            <section
              v-else-if="scene === 'manual'"
              class="court__view court-manual"
              aria-labelledby="court-manual-title"
            >
              <header class="manual__head">
                <p class="court__kicker">{{ manual.kicker }}</p>
                <h2
                  id="court-manual-title"
                  class="court__heading manual__title"
                  tabindex="-1"
                >
                  {{ manual.title }}
                </h2>
              </header>

              <div class="manual__layout">
                <div class="manual__book">
                  <Book3D
                    :lines="manual.cover.lines"
                    :tap="manualTap"
                    :done="manualDone"
                    :label="manualLabel"
                    @click="readNextLaw"
                  />
                  <p class="manual__count">已翻阅 {{ lawsRead }} / {{ manual.laws.length }}</p>
                  <p class="court-sr" role="status">{{ manualStatus }}</p>
                </div>

                <div ref="lawsPanelEl" class="manual__laws">
                  <p v-if="!revealedLaws.length" class="manual__empty">
                    {{ manual.emptyHint }}
                  </p>
                  <article
                    v-for="law in revealedLaws"
                    :key="law.no"
                    class="court-law court-paper"
                  >
                    <span class="court-law__no">{{ law.no }}</span>
                    <div class="court-law__body">
                      <p v-if="law.cite" class="court-law__cite">{{ law.cite }}</p>
                      <p
                        v-for="(paragraph, paragraphIndex) in law.paragraphs"
                        :key="paragraphIndex"
                        class="court-law__p"
                      >
                        <template
                          v-for="(part, partIndex) in paragraph"
                          :key="partIndex"
                        >
                          <b v-if="part.b">{{ part.b }}</b>
                          <template v-else>{{ part.t }}</template>
                        </template>
                      </p>
                    </div>
                  </article>
                </div>
              </div>

              <button
                v-if="manualDone"
                type="button"
                class="court-btn"
                data-autofocus
                @click="goScene('rulings')"
              >
                {{ manual.next }}
              </button>
            </section>

            <!-- ================= 第六幕 · 审议裁决 ================= -->
            <section
              v-else-if="scene === 'rulings'"
              class="court__view court-rulings"
              aria-labelledby="court-rulings-title"
            >
              <header class="rulings__head">
                <p class="court__kicker">{{ rulings.kicker }}</p>
                <h2
                  id="court-rulings-title"
                  class="court__heading rulings__title"
                  tabindex="-1"
                >
                  {{ rulings.title }}
                </h2>
              </header>

              <div class="rulings__board">
                <section class="ruling-step" aria-labelledby="court-q1">
                  <p class="ruling-step__no">{{ rulings.q1.step }}</p>
                  <h3 id="court-q1" class="ruling-step__statement">
                    {{ rulings.q1.statement }}
                  </h3>
                  <p class="ruling-step__q">{{ rulings.q1.question }}</p>

                  <div class="ruling__options" role="group" :aria-label="rulings.q1.step">
                    <button
                      v-for="option in rulings.q1.options"
                      :key="option.value"
                      type="button"
                      class="ruling-opt"
                      :class="{
                        'is-picked': q1Pick === option.value,
                        'is-correct': q1Solved && option.value === rulings.q1.answer,
                        'is-wrong': q1Wrong && q1Pick === option.value,
                        'is-muted':
                          q1Solved &&
                          option.value !== q1Pick &&
                          option.value !== rulings.q1.answer,
                      }"
                      :aria-pressed="q1Pick === option.value"
                      :aria-disabled="q1Solved"
                      :tabindex="q1Solved ? -1 : undefined"
                      @click="answerRuling(1, option)"
                    >
                      {{ option.label }}
                    </button>
                  </div>

                  <div v-if="q1Solved" class="ruling__answer" role="status">
                    <p v-if="q1Feedback" class="ruling__feedback">{{ q1Feedback }}</p>
                    <span class="ruling__tag">{{ rulings.tag }}</span>
                    <p>{{ rulings.q1.ruling }}</p>
                  </div>
                </section>

                <template v-if="q1Solved">
                  <div class="rulings__bridge">
                    <p v-for="line in rulings.bridge" :key="line">{{ line }}</p>
                  </div>

                  <section class="ruling-step" aria-labelledby="court-q2">
                    <p class="ruling-step__no">{{ rulings.q2.step }}</p>
                    <p id="court-q2" class="ruling-step__q ruling-step__q--lead">
                      {{ rulings.q2.question }}
                    </p>

                    <div class="ruling__options" role="group" :aria-label="rulings.q2.step">
                      <button
                        v-for="option in rulings.q2.options"
                        :key="option.value"
                        type="button"
                        class="ruling-opt"
                        :class="{
                          'is-picked': q2Pick === option.value,
                          'is-correct': q2Solved && option.value === rulings.q2.answer,
                          'is-wrong': q2Wrong && q2Pick === option.value,
                          'is-muted':
                            q2Solved &&
                            option.value !== q2Pick &&
                            option.value !== rulings.q2.answer,
                        }"
                        :aria-pressed="q2Pick === option.value"
                        :aria-disabled="q2Solved"
                        :tabindex="q2Solved ? -1 : undefined"
                        @click="answerRuling(2, option)"
                      >
                        {{ option.label }}
                      </button>
                    </div>

                    <div v-if="q2Solved" class="ruling__answer" role="status">
                      <p v-if="q2Feedback" class="ruling__feedback">{{ q2Feedback }}</p>
                      <span class="ruling__tag">{{ rulings.tag }}</span>
                      <p>{{ rulings.q2.ruling }}</p>
                    </div>
                  </section>
                </template>
              </div>

              <button
                v-if="q2Solved"
                type="button"
                class="court-btn"
                data-autofocus
                @click="goScene('verdict')"
              >
                {{ rulings.next }}
              </button>
            </section>

            <!-- ================= 最后一幕 · 判决 ================= -->
            <section
              v-else-if="scene === 'verdict'"
              class="court__view court-verdict"
              aria-labelledby="court-verdict-title"
            >
              <header class="verdict__head">
                <p class="court__kicker">{{ verdict.kicker }}</p>
                <h2
                  id="court-verdict-title"
                  class="court__heading verdict__title"
                  tabindex="-1"
                >
                  {{ verdict.title }}
                </h2>
              </header>

              <button
                type="button"
                class="verdict__gavel"
                :class="{ 'is-struck': gavelStruck }"
                :aria-expanded="verdictOpen"
                aria-controls="court-verdict-paper"
                @click="strikeGavel"
              >
                <img
                  class="verdict__gavel-img"
                  :src="media.icons.gavel"
                  alt=""
                  aria-hidden="true"
                />
                <span class="verdict__gavel-label">{{ verdict.gavel }}</span>
              </button>

              <div
                v-if="verdictOpen"
                id="court-verdict-paper"
                class="verdict__paper court-paper"
              >
                <span
                  class="verdict__stamp"
                  :class="{ 'is-on': verdictDone }"
                  aria-hidden="true"
                >
                  {{ verdict.stamp }}
                </span>
                <div class="verdict__body">
                  <p
                    v-for="paragraph in verdictVisibleParagraphs"
                    :key="paragraph.start"
                    class="verdict__p"
                  >
                    {{ paragraph.text }}<span
                      v-if="paragraph.typing"
                      class="verdict__caret"
                      aria-hidden="true"
                    ></span>
                  </p>
                </div>
              </div>

              <button
                v-if="verdictDone"
                type="button"
                class="court-btn verdict__done"
                data-autofocus
                @click="finishCourt"
              >
                {{ verdict.done }}
              </button>

              <p class="court-sr" role="status">{{ verdictStatus }}</p>
            </section>
          </div>
        </main>

        <footer class="court__foot">
          <span class="court__foot-act">{{ currentAct.label }}</span>
          <span class="court__foot-count">{{ progressText }}</span>
        </footer>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
/* ============================================================
   全屏暗房舞台
   ============================================================ */

.court {
  --court-ink: #f1e6d1;
  --court-ink-dim: #c7b697;
  --court-ink-faint: #9d8b6e;
  --court-paper: #ddcaa6;
  --court-paper-deep: #c7ae81;
  --court-paper-ink: #261e13;
  --court-paper-dim: #5f503a;
  --court-red: #a83226;
  --court-red-bright: #cc5946;
  --court-red-deep: #6f1a13;
  --court-gold: #d6ad65;
  --court-gold-soft: rgba(214, 173, 101, 0.28);
  --court-line: rgba(214, 173, 101, 0.2);

  position: fixed;
  inset: 0;
  z-index: var(--z-overlay);
  display: flex;
  flex-direction: column;
  height: 100vh;
  height: 100dvh;
  overflow: hidden;
  color: var(--court-ink);
  background:
    radial-gradient(ellipse 70% 46% at 50% -10%, rgba(214, 173, 101, 0.14), transparent 66%),
    radial-gradient(ellipse 46% 38% at 6% 6%, rgba(168, 50, 38, 0.15), transparent 70%),
    radial-gradient(ellipse 44% 36% at 98% 90%, rgba(168, 50, 38, 0.09), transparent 72%),
    radial-gradient(ellipse 84% 70% at 50% 48%, transparent 42%, rgba(0, 0, 0, 0.66) 100%),
    linear-gradient(178deg, #0b0906 0%, #14100a 46%, #090705 100%);
  font-family: var(--font-serif);
  opacity: 1;
}

/* 极细的金线内框：把整场庭审收进“卷宗”里 */
.court::before {
  content: "";
  position: absolute;
  inset: 10px;
  z-index: 2;
  border: 1px solid rgba(214, 173, 101, 0.14);
  pointer-events: none;
}

/* 旧纸纤维 + 轻扫描线，不抢字 */
.court__texture {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  background-image:
    url("../../../assets/textures/grain.svg"),
    repeating-linear-gradient(
      0deg,
      rgba(241, 230, 209, 0.035) 0 1px,
      transparent 1px 4px
    );
  background-repeat: repeat, repeat;
  background-size: 240px 240px, auto;
  opacity: 0.24;
  mix-blend-mode: soft-light;
}

.court__head,
.court__scroll,
.court__foot {
  position: relative;
  z-index: 3;
}

/* ============================================================
   顶栏 / 底栏
   ============================================================ */

.court__head {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: max(0.9rem, env(safe-area-inset-top)) clamp(1rem, 3vw, 2.4rem) 0;
}

.court__head-left {
  display: flex;
  align-items: center;
  gap: clamp(0.8rem, 2vw, 1.4rem);
  min-width: 0;
}

.court__mark {
  color: var(--court-ink-faint);
  font-family: var(--font-mono);
  font-size: 0.7rem;
  letter-spacing: 0.22em;
  line-height: 1.4;
  white-space: nowrap;
}

.court__steps {
  display: flex;
  align-items: center;
  gap: 0.32rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.court__step {
  width: clamp(1rem, 2.6vw, 2rem);
  height: 2px;
  background: rgba(214, 173, 101, 0.18);
  transition:
    background-color var(--duration-base) var(--ease-out),
    box-shadow var(--duration-base) var(--ease-out);
}

.court__step.is-done {
  background: var(--court-gold);
  opacity: 0.55;
}

.court__step.is-active {
  height: 3px;
  background: var(--court-red-bright);
  box-shadow: 0 0 12px rgba(204, 89, 70, 0.55);
}

.court__head-right {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 0.9rem;
}

.court__count {
  color: var(--court-gold);
  font-family: var(--font-mono);
  font-size: 0.72rem;
  letter-spacing: 0.16em;
  line-height: 1.4;
  white-space: nowrap;
}

.court__close {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.44rem 0.72rem;
  border: 1px solid rgba(214, 173, 101, 0.24);
  border-radius: var(--radius-button);
  background: rgba(0, 0, 0, 0.26);
  color: var(--court-ink-dim);
  font-family: var(--font-serif);
  font-size: 0.8rem;
  letter-spacing: 0.06em;
  line-height: 1.4;
  transition:
    border-color var(--duration-fast) var(--ease-out),
    color var(--duration-fast) var(--ease-out),
    background-color var(--duration-fast) var(--ease-out);
}

.court__close:hover {
  border-color: var(--court-red-bright);
  background: rgba(168, 50, 38, 0.16);
  color: #f4d9d1;
}

.court__close-glyph {
  font-size: 0.82rem;
  line-height: 1;
}

.court__foot {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.7rem clamp(1rem, 3vw, 2.4rem) max(0.8rem, env(safe-area-inset-bottom));
  border-top: 1px solid rgba(214, 173, 101, 0.12);
  background: linear-gradient(0deg, rgba(0, 0, 0, 0.46), transparent);
  color: var(--court-ink-faint);
  font-family: var(--font-mono);
  font-size: 0.72rem;
  letter-spacing: 0.14em;
  line-height: 1.5;
}

.court__foot-act {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.court__foot-count {
  flex: 0 0 auto;
  color: var(--court-gold);
  opacity: 0.86;
}

/* ============================================================
   滚动区 / 标题 / 按钮
   ============================================================ */

.court__scroll {
  flex: 1 1 auto;
  min-height: 0;
  padding: clamp(1.3rem, 4vh, 2.8rem) clamp(1rem, 4vw, 3rem) clamp(2rem, 5vh, 3.4rem);
  overflow-x: hidden;
  overflow-y: auto;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: thin;
  scrollbar-color: var(--court-gold-soft) transparent;
}

.court__stage {
  width: 100%;
  max-width: 72rem;
  margin: 0 auto;
}

.court__view {
  animation: court-view-in 0.55s var(--ease-out) both;
}

.court__kicker {
  margin: 0 0 0.65rem;
  color: var(--court-gold);
  font-family: var(--font-mono);
  font-size: 0.72rem;
  letter-spacing: 0.24em;
  line-height: 1.6;
}

.court__heading {
  margin: 0;
  color: var(--court-ink);
  font-family: var(--font-kai);
  font-size: clamp(1.8rem, 3.4vw, 3rem);
  font-weight: 600;
  letter-spacing: 0.05em;
  line-height: 1.3;
  outline: none;
  text-wrap: balance;
}

.court__heading:focus-visible {
  outline: 1px solid var(--court-gold-soft);
  outline-offset: 8px;
}

.court-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  align-self: center;
  max-width: 100%;
  min-height: 3rem;
  margin-top: clamp(1.5rem, 3.6vw, 2.4rem);
  padding: 0.82rem 1.8rem;
  border: 1px solid var(--court-gold-soft);
  border-radius: var(--radius-button);
  background: linear-gradient(180deg, #912d22, #6d1a13);
  color: #f8ecd5;
  font-family: var(--font-serif);
  font-size: clamp(0.95rem, 1.2vw, 1.05rem);
  letter-spacing: 0.1em;
  line-height: 1.55;
  text-align: center;
  box-shadow:
    0 18px 34px -24px rgba(0, 0, 0, 0.95),
    inset 0 1px 0 rgba(255, 235, 200, 0.2);
  transition:
    transform var(--duration-fast) var(--ease-out),
    filter var(--duration-fast) var(--ease-out),
    border-color var(--duration-fast) var(--ease-out);
}

.court-btn:hover:not(:disabled) {
  border-color: var(--court-gold);
  filter: brightness(1.08);
  transform: translateY(-1px);
}

.court-btn:active:not(:disabled) {
  transform: translateY(0);
}

.court-btn:disabled {
  opacity: 0.42;
  cursor: not-allowed;
}

.court-btn--ghost {
  border-color: rgba(214, 173, 101, 0.42);
  background: rgba(0, 0, 0, 0.28);
  color: var(--court-ink);
  box-shadow: none;
}

.court-btn--ghost:hover:not(:disabled) {
  background: rgba(214, 173, 101, 0.1);
}

.court button:focus-visible {
  outline: 2px solid var(--court-gold);
  outline-offset: 3px;
}

.court-sr {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip: rect(0 0 0 0);
  border: 0;
  white-space: nowrap;
}

/* ============================================================
   旧纸卡片
   ============================================================ */

.court-paper {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  border-radius: 3px;
  color: var(--court-paper-ink);
  background:
    radial-gradient(ellipse 90% 62% at 18% 0%, rgba(255, 248, 226, 0.62), transparent 60%),
    linear-gradient(152deg, #e5d3af 0%, #d6c096 44%, #c5ab7d 100%);
  box-shadow:
    0 1px 0 rgba(255, 246, 218, 0.55),
    0 2px 0 rgba(76, 55, 28, 0.18),
    0 30px 58px -32px rgba(0, 0, 0, 0.88),
    0 8px 18px -12px rgba(0, 0, 0, 0.52);
}

.court-paper::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background-image:
    repeating-linear-gradient(
      0deg,
      rgba(74, 52, 25, 0.045) 0 1px,
      transparent 1px 4px
    ),
    repeating-linear-gradient(
      91deg,
      rgba(74, 52, 25, 0.03) 0 1px,
      transparent 1px 7px
    );
  opacity: 0.8;
  mix-blend-mode: multiply;
}

.court-paper::after {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  box-shadow: inset 0 0 58px rgba(89, 64, 32, 0.2);
}

/* ============================================================
   第一幕 · 卷宗提要
   ============================================================ */

.court-brief {
  display: flex;
  flex-direction: column;
  max-width: 60rem;
  margin: 0 auto;
}

.brief__head {
  margin-bottom: clamp(1.2rem, 2.8vw, 1.8rem);
  text-align: center;
}

.brief__kicker {
  display: inline-block;
  margin: 0.7rem auto 0;
  padding: 0.58rem 1.3rem;
  border: 1px solid var(--court-red-bright);
  background: linear-gradient(180deg, var(--court-red-bright), var(--court-red-deep));
  color: #fff2dc;
  font-family: var(--font-kai);
  font-size: clamp(0.9rem, 1.5vw, 1.05rem);
  font-weight: 700;
  letter-spacing: 0.14em;
  line-height: 1.5;
  text-align: center;
  box-shadow:
    0 10px 24px -18px rgba(0, 0, 0, 0.9),
    inset 0 1px 0 rgba(255, 236, 205, 0.2);
}

.brief__title {
  max-width: 100%;
  margin: 0.8rem auto 0;
  font-size: clamp(1.45rem, 3.6vw, 2.9rem);
  line-height: 1.35;
  overflow-wrap: anywhere;
}

.brief__sheet {
  width: 100%;
  padding: clamp(1.25rem, 3.4vw, 2.5rem);
  border-top: 3px solid var(--court-red);
}

.brief__section {
  display: grid;
  grid-template-columns: 3.4rem minmax(0, 1fr);
  gap: clamp(0.9rem, 2.4vw, 1.8rem);
  padding-bottom: clamp(1.1rem, 2.6vw, 1.5rem);
  border-bottom: 1px dashed rgba(95, 72, 40, 0.28);
}

.brief__section + .brief__section {
  padding-top: clamp(1.1rem, 2.6vw, 1.5rem);
}

.brief__main {
  min-width: 0;
}

.brief__section:last-of-type {
  padding-bottom: 0;
  border-bottom: 0;
}

.brief__no {
  color: var(--court-red-deep);
  font-family: var(--font-mono);
  font-size: clamp(1.35rem, 2.4vw, 1.9rem);
  font-weight: 700;
  letter-spacing: 0.01em;
  line-height: 1.25;
  opacity: 0.82;
}

.brief__label {
  margin: 0 0 0.55rem;
  color: var(--court-red-deep);
  font-family: var(--font-kai);
  font-size: 1rem;
  font-weight: 700;
  letter-spacing: 0.22em;
  line-height: 1.5;
}

.brief__p {
  margin: 0.3rem 0 0;
  color: #2b2318;
  font-size: clamp(0.98rem, 1.15vw, 1.06rem);
  letter-spacing: 0.01em;
  line-height: 2.02;
  text-align: justify;
  overflow-wrap: anywhere;
}

/* 段落是 v-html 注入的，<b> 不带 scope 属性，必须 :deep 才能命中；
   否则会落到全局 b 的浅色 --ink 上，在浅纸卡里几乎不可读。 */
.brief__p :deep(b) {
  padding: 0 0.04em;
  color: #7a1710;
  font-weight: 700;
  background: linear-gradient(180deg, transparent 64%, rgba(168, 50, 38, 0.14) 64%);
}

.brief__question {
  margin-top: clamp(1.2rem, 2.8vw, 1.7rem);
  padding: clamp(1rem, 2.4vw, 1.4rem) clamp(1rem, 2.6vw, 1.6rem);
  border-left: 3px solid var(--court-red);
  background: rgba(143, 42, 32, 0.065);
}

.brief__question p {
  margin: 0;
  color: #4e1a13;
  font-family: var(--font-kai);
  font-size: clamp(1.12rem, 1.55vw, 1.4rem);
  font-weight: 600;
  line-height: 1.85;
  overflow-wrap: anywhere;
}

/* ============================================================
   第二幕 · 双方主张
   ============================================================ */

.court-claims {
  display: flex;
  flex-direction: column;
  max-width: 70rem;
  margin: 0 auto;
}

.claims__head {
  margin-bottom: clamp(1.3rem, 2.8vw, 1.9rem);
  text-align: center;
}

.claims__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: clamp(1.2rem, 3vw, 2.4rem);
  align-items: stretch;
}

.claims-card {
  padding: clamp(1.9rem, 3vw, 2.3rem) clamp(1.4rem, 3vw, 2.2rem)
    clamp(1.4rem, 3vw, 2.2rem);
  text-align: left;
}

.claims-card:nth-child(1) {
  transform: rotate(-0.35deg);
}

.claims-card:nth-child(2) {
  transform: rotate(0.35deg);
}

.claims-card__tag {
  position: absolute;
  top: 0.6rem;
  right: 1rem;
  max-width: calc(100% - 2rem);
  color: rgba(111, 26, 19, 0.62);
  font-family: var(--font-mono);
  font-size: clamp(0.62rem, 1vw, 0.78rem);
  font-weight: 600;
  letter-spacing: 0.1em;
  line-height: 1.5;
  text-align: right;
  overflow-wrap: anywhere;
  pointer-events: none;
}

.claims-card__rule {
  display: block;
  width: 2.6rem;
  height: 2px;
  margin-bottom: 1.1rem;
  background: var(--court-red);
}

.claims-card h3 {
  position: relative;
  margin: 0 0 0.9rem;
  color: var(--court-red-deep);
  font-family: var(--font-kai);
  font-size: clamp(1.15rem, 1.8vw, 1.42rem);
  font-weight: 700;
  letter-spacing: 0.08em;
  line-height: 1.55;
}

.claims-card p {
  position: relative;
  margin: 0.55rem 0 0;
  color: #2c2418;
  font-size: clamp(0.96rem, 1.1vw, 1.02rem);
  line-height: 2;
  text-align: justify;
  overflow-wrap: anywhere;
}

/* 同上：主张正文经 v-html 注入；标签 .claims-card__label 保持在模板里，不受影响。 */
.claims-card p :deep(b:not(.claims-card__label)) {
  padding: 0 0.04em;
  color: #7a1710;
  font-weight: 700;
  background: linear-gradient(180deg, transparent 64%, rgba(168, 50, 38, 0.14) 64%);
}

.claims-card__label {
  color: var(--court-red-deep);
  font-weight: 700;
}

/* ============================================================
   第三幕 · 事实查明
   ============================================================ */

.court-facts {
  display: flex;
  flex-direction: column;
  max-width: 70rem;
  margin: 0 auto;
}

.facts__head {
  margin-bottom: clamp(1.2rem, 2.6vw, 1.8rem);
}

.facts__layout {
  display: grid;
  grid-template-columns: minmax(0, 0.82fr) minmax(0, 1.18fr);
  gap: clamp(1.6rem, 4vw, 3.4rem);
  align-items: center;
}

.facts__text {
  min-width: 0;
}

.facts__lead {
  margin: 0;
  color: var(--court-ink);
  font-size: clamp(1rem, 1.35vw, 1.14rem);
  letter-spacing: 0.01em;
  line-height: 2.02;
}

.facts__hint {
  margin: 1.25rem 0 0;
  padding-left: 0.85rem;
  border-left: 1px solid var(--court-gold-soft);
  color: var(--court-ink-faint);
  font-family: var(--font-mono);
  font-size: 0.75rem;
  letter-spacing: 0.14em;
  line-height: 1.8;
}

.facts__figure {
  display: flex;
  flex-direction: column;
  margin: 0;
  min-width: 0;
}

.compare {
  position: relative;
  width: 100%;
  max-width: 32rem;
  margin: 0 auto;
  aspect-ratio: 4 / 4.4;
  overflow: hidden;
  border: 1px solid rgba(214, 173, 101, 0.38);
  border-radius: 2px;
  background: #080604;
  box-shadow:
    0 34px 64px -34px rgba(0, 0, 0, 0.95),
    inset 0 0 0 1px rgba(255, 235, 200, 0.08);
  cursor: ew-resize;
  touch-action: pan-y;
  user-select: none;
  -webkit-user-select: none;
}

.compare__img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  max-width: none;
  object-fit: cover;
  object-position: center 30%;
  pointer-events: none;
  -webkit-user-drag: none;
}

.compare__img--base {
  filter: saturate(0.94) contrast(1.02);
}

.compare__img--top {
  clip-path: inset(0 calc(100% - var(--split)) 0 0);
}

.compare__label {
  position: absolute;
  top: 0.8rem;
  z-index: 2;
  padding: 0.28rem 0.52rem;
  border: 1px solid rgba(240, 217, 168, 0.3);
  background: rgba(10, 8, 5, 0.66);
  color: #f2e2c2;
  font-family: var(--font-mono);
  font-size: 0.74rem;
  letter-spacing: 0.08em;
  line-height: 1.5;
  backdrop-filter: blur(3px);
}

.compare__label--left {
  left: 0.8rem;
}

.compare__label--right {
  right: 0.8rem;
}

.compare__divider {
  position: absolute;
  top: 0;
  bottom: 0;
  left: var(--split);
  z-index: 2;
  width: 1px;
  background: linear-gradient(
    180deg,
    transparent 0%,
    #f0d9a8 10%,
    #f0d9a8 90%,
    transparent 100%
  );
  box-shadow: 0 0 18px rgba(255, 222, 160, 0.48);
  pointer-events: none;
}

.compare__handle {
  position: absolute;
  top: 50%;
  left: var(--split);
  z-index: 3;
  display: grid;
  width: 2.7rem;
  height: 2.7rem;
  place-items: center;
  border: 1px solid rgba(240, 217, 168, 0.78);
  border-radius: 50%;
  background: rgba(18, 14, 9, 0.8);
  color: #f0d9a8;
  box-shadow:
    0 8px 22px rgba(0, 0, 0, 0.62),
    inset 0 0 0 4px rgba(0, 0, 0, 0.24);
  transform: translate(-50%, -50%);
  cursor: ew-resize;
  backdrop-filter: blur(4px);
}

.compare__handle:focus-visible {
  outline: 2px solid var(--court-gold);
  outline-offset: 4px;
}

.compare__grip {
  font-family: var(--font-mono);
  font-size: 1rem;
  line-height: 1;
  opacity: 0.92;
}

.compare__caption {
  width: 100%;
  max-width: 32rem;
  margin: 0.9rem auto 0;
  padding: 0.8rem 0.95rem;
  border-left: 2px solid rgba(214, 173, 101, 0.42);
  color: var(--court-ink-dim);
  background: rgba(214, 173, 101, 0.055);
  font-family: var(--font-serif);
  font-size: clamp(0.8rem, 1vw, 0.88rem);
  letter-spacing: 0.015em;
  line-height: 1.85;
  text-align: left;
  text-wrap: pretty;
  overflow-wrap: anywhere;
}

.facts__social {
  margin-top: clamp(1.4rem, 3vw, 2rem);
  padding: clamp(1.1rem, 2.4vw, 1.5rem) clamp(1.2rem, 3vw, 1.8rem);
  border-left: 3px solid var(--court-red);
}

.facts__social p {
  margin: 0;
  color: #2b2318;
  font-size: clamp(0.98rem, 1.15vw, 1.05rem);
  line-height: 2;
  text-align: justify;
  overflow-wrap: anywhere;
}

/* ============================================================
   第四幕 · 质询
   ============================================================ */

.court-dialogue {
  display: flex;
  flex-direction: column;
  max-width: 58rem;
  margin: 0 auto;
}

.dialogue__head {
  margin-bottom: clamp(1.2rem, 2.6vw, 1.8rem);
}

.dialogue__title {
  font-size: clamp(1.7rem, 4vw, 3rem);
}

.dialogue__sheet {
  padding: clamp(1.25rem, 3.2vw, 2.3rem);
  border-top: 3px solid var(--court-red);
  border-left: 1px solid rgba(121, 86, 42, 0.22);
}

.dialogue__line {
  display: grid;
  grid-template-columns: 5.6rem minmax(0, 1fr);
  gap: clamp(0.8rem, 2vw, 1.4rem);
  padding: 0.95rem 0;
  border-bottom: 1px dashed rgba(95, 72, 40, 0.25);
  animation: court-line-in 0.36s var(--ease-out) both;
}

.dialogue__line:first-child {
  padding-top: 0.2rem;
}

.dialogue__line:last-child {
  padding-bottom: 0.2rem;
  border-bottom: 0;
}

.dialogue__speaker {
  padding-top: 0.12rem;
  color: #7c261c;
  font-family: var(--font-kai);
  font-size: 0.92rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  line-height: 1.9;
  white-space: nowrap;
}

.dialogue__text {
  min-width: 0;
  margin: 0;
  color: #2a2217;
  font-size: clamp(0.98rem, 1.15vw, 1.06rem);
  line-height: 2.02;
  overflow-wrap: anywhere;
}

.dialogue__caret,
.verdict__caret {
  display: inline-block;
  width: 0.52em;
  height: 1.05em;
  margin-left: 0.1em;
  background: var(--court-red);
  vertical-align: -0.14em;
  animation: court-caret 0.9s steps(1) infinite;
}

/* ============================================================
   第五幕 · 法官手册
   ============================================================ */

.court-manual {
  display: flex;
  flex-direction: column;
  max-width: 70rem;
  margin: 0 auto;
}

.manual__head {
  margin-bottom: clamp(1.2rem, 2.8vw, 1.8rem);
  text-align: center;
}

.manual__title {
  max-width: 28ch;
  margin: 0 auto;
  font-size: clamp(1.45rem, 3vw, 2.5rem);
  line-height: 1.5;
}

.manual__layout {
  display: grid;
  grid-template-columns: minmax(15rem, 0.78fr) minmax(0, 1.22fr);
  gap: clamp(1.8rem, 4vw, 3.5rem);
  align-items: start;
}

.manual__book {
  position: sticky;
  top: 1rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 0;
}

.manual__book :deep(.book3d__button:focus-visible) {
  outline: 2px solid var(--court-gold);
  outline-offset: 3px;
}

.manual__count {
  margin: 0.3rem 0 0;
  color: var(--court-ink-faint);
  font-family: var(--font-mono);
  font-size: 0.74rem;
  letter-spacing: 0.16em;
  line-height: 1.7;
}

.manual__laws {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  min-width: 0;
}

.manual__empty {
  margin: 0;
  padding: 1.2rem 0;
  color: var(--court-ink-faint);
  font-size: 0.92rem;
  letter-spacing: 0.02em;
  line-height: 1.9;
}

.court-law {
  display: grid;
  grid-template-columns: 2.4rem minmax(0, 1fr);
  gap: 0.8rem;
  padding: clamp(1.1rem, 2.4vw, 1.6rem);
  animation: court-law-in 0.5s var(--ease-out) both;
}

.court-law__no {
  padding-top: 0.1rem;
  color: #8f2a20;
  font-family: var(--font-mono);
  font-size: 0.92rem;
  font-weight: 700;
  line-height: 1.9;
}

.court-law__body {
  min-width: 0;
}

.court-law__cite {
  margin: 0 0 0.5rem;
  color: #4f1d15;
  font-family: var(--font-kai);
  font-size: 0.98rem;
  font-weight: 600;
  line-height: 1.85;
  overflow-wrap: anywhere;
}

.court-law__p {
  margin: 0.35rem 0 0;
  color: #2a2217;
  font-size: clamp(0.94rem, 1.05vw, 1rem);
  line-height: 2;
  text-align: justify;
  overflow-wrap: anywhere;
}

.court-law__p:first-child {
  margin-top: 0;
}

.court-law b {
  padding: 0 0.05em;
  color: #7c1f16;
  font-weight: 700;
  background: linear-gradient(180deg, transparent 62%, rgba(168, 50, 38, 0.16) 62%);
}

/* ============================================================
   第六幕 · 审议裁决
   ============================================================ */

.court-rulings {
  display: flex;
  flex-direction: column;
  max-width: 62rem;
  margin: 0 auto;
}

.rulings__head {
  margin-bottom: clamp(1.2rem, 2.8vw, 1.8rem);
  text-align: center;
}

.rulings__board {
  display: flex;
  flex-direction: column;
  gap: clamp(1.3rem, 3vw, 1.9rem);
}

.ruling-step {
  padding: clamp(1.25rem, 3vw, 2rem);
  border: 1px solid var(--court-gold-soft);
  border-radius: var(--radius-card);
  background:
    radial-gradient(ellipse 80% 60% at 100% 0%, rgba(168, 50, 38, 0.1), transparent 60%),
    linear-gradient(160deg, rgba(44, 34, 21, 0.72), rgba(15, 12, 8, 0.9));
  text-align: left;
  box-shadow:
    0 28px 52px -38px rgba(0, 0, 0, 0.95),
    inset 0 1px 0 rgba(214, 173, 101, 0.08);
}

.ruling-step__no {
  margin: 0;
  color: var(--court-gold);
  font-family: var(--font-mono);
  font-size: 0.72rem;
  letter-spacing: 0.2em;
  line-height: 1.6;
}

.ruling-step__statement {
  margin: 0.8rem 0 0;
  color: var(--court-ink);
  font-family: var(--font-kai);
  font-size: clamp(1.08rem, 1.8vw, 1.32rem);
  font-weight: 600;
  letter-spacing: 0.02em;
  line-height: 1.85;
}

.ruling-step__q {
  margin: 0.35rem 0 1.2rem;
  color: #f5e8d0;
  font-family: var(--font-kai);
  font-size: clamp(1.25rem, 2.4vw, 1.7rem);
  font-weight: 600;
  line-height: 1.6;
}

.ruling-step__q--lead {
  margin-top: 0.7rem;
}

.ruling__options {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.8rem;
  max-width: 30rem;
}

.ruling-opt {
  min-height: 3rem;
  padding: 0.8rem 1rem;
  border: 1px solid rgba(214, 173, 101, 0.32);
  border-radius: var(--radius-button);
  background: rgba(0, 0, 0, 0.24);
  color: var(--court-ink);
  font-family: var(--font-serif);
  font-size: 1rem;
  letter-spacing: 0.1em;
  line-height: 1.5;
  transition:
    border-color var(--duration-fast) var(--ease-out),
    background-color var(--duration-fast) var(--ease-out),
    color var(--duration-fast) var(--ease-out),
    opacity var(--duration-fast) var(--ease-out);
}

.ruling-opt:hover:not([aria-disabled="true"]) {
  border-color: var(--court-gold);
  background: rgba(214, 173, 101, 0.1);
}

.ruling-opt.is-wrong {
  border-color: var(--court-red-bright);
  background: rgba(168, 50, 38, 0.2);
  color: #f0c9bf;
  animation: court-shake 0.4s var(--ease-out);
}

.ruling-opt.is-correct {
  border-color: var(--court-gold);
  background: rgba(214, 173, 101, 0.15);
  color: #f8e7c5;
  box-shadow:
    0 0 0 1px rgba(214, 173, 101, 0.22),
    0 0 24px rgba(214, 173, 101, 0.12);
}

.ruling-opt.is-muted {
  opacity: 0.38;
}

.ruling-opt[aria-disabled="true"] {
  cursor: default;
}

.ruling__retry {
  margin: 0.9rem 0 0;
  color: #e0a294;
  font-size: 0.86rem;
  letter-spacing: 0.04em;
  line-height: 1.7;
}

.ruling__answer {
  margin-top: 1.3rem;
  padding: clamp(1rem, 2.4vw, 1.3rem) clamp(1.1rem, 2.6vw, 1.5rem);
  border-left: 3px solid var(--court-red);
  color: #2a2016;
  background:
    radial-gradient(ellipse 90% 70% at 16% 0%, rgba(255, 248, 226, 0.6), transparent 62%),
    linear-gradient(152deg, #dfcba6, #cbb287);
  box-shadow:
    0 18px 38px -26px rgba(0, 0, 0, 0.9),
    inset 0 0 40px rgba(89, 64, 32, 0.14);
  animation: court-answer-in 0.5s var(--ease-out) both;
}

.ruling__tag {
  display: block;
  margin-bottom: 0.35rem;
  color: #7c261c;
  font-family: var(--font-mono);
  font-size: 0.7rem;
  letter-spacing: 0.22em;
  line-height: 1.5;
}

.ruling__answer p {
  margin: 0;
  color: #3a2018;
  font-family: var(--font-kai);
  font-size: clamp(1rem, 1.5vw, 1.15rem);
  font-weight: 600;
  line-height: 1.95;
  overflow-wrap: anywhere;
}

.ruling__answer .ruling__feedback {
  margin: 0 0 0.9rem;
  color: #3a2018;
  font-family: var(--font-serif);
  font-size: clamp(0.88rem, 1.2vw, 0.98rem);
  font-weight: 400;
  letter-spacing: 0.01em;
  line-height: 1.95;
  text-align: justify;
  animation: court-feedback-in 0.48s var(--ease-out) both;
}

@keyframes court-feedback-in {
  from {
    opacity: 0;
    transform: translateY(7px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

.rulings__bridge {
  padding: clamp(1rem, 2.4vw, 1.4rem) clamp(1.2rem, 2.8vw, 1.6rem);
  border-left: 3px solid var(--court-gold);
  background: rgba(214, 173, 101, 0.05);
}

.rulings__bridge p {
  margin: 0;
  color: var(--court-ink-dim);
  font-size: clamp(0.95rem, 1.15vw, 1.02rem);
  line-height: 2;
  text-align: justify;
  overflow-wrap: anywhere;
}

.rulings__bridge p + p {
  margin-top: 0.45rem;
}

/* ============================================================
   最后一幕 · 判决
   ============================================================ */

.court-verdict {
  display: flex;
  flex-direction: column;
  max-width: 56rem;
  margin: 0 auto;
  text-align: center;
}

.verdict__head {
  margin-bottom: 0.4rem;
}

.verdict__title {
  font-size: clamp(2rem, 4.8vw, 3.4rem);
  letter-spacing: 0.24em;
  text-indent: 0.24em;
}

.verdict__gavel {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  align-self: center;
  gap: 0.7rem;
  margin-top: clamp(1rem, 2.8vw, 1.8rem);
  padding: 0.8rem 1.2rem;
  border-radius: var(--radius-button);
  color: var(--court-ink-dim);
  transition: transform var(--duration-fast) var(--ease-out);
}

.verdict__gavel:hover {
  transform: scale(1.02);
}

.verdict__gavel-img {
  width: clamp(7rem, 20vw, 10.5rem);
  height: auto;
  filter: drop-shadow(0 22px 30px rgba(0, 0, 0, 0.78));
  transition: transform var(--duration-fast) var(--ease-out);
}

.verdict__gavel:hover .verdict__gavel-img {
  transform: translateY(-3px) rotate(-2deg);
}

.verdict__gavel.is-struck {
  animation: court-gavel-hit 0.5s var(--ease-out);
}

.verdict__gavel.is-struck .verdict__gavel-img {
  transform: translateY(5px) rotate(4deg);
}

.verdict__gavel-label {
  color: var(--court-gold);
  font-family: var(--font-mono);
  font-size: 0.76rem;
  letter-spacing: 0.3em;
  line-height: 1.5;
}

.verdict__paper {
  width: 100%;
  max-width: 46rem;
  margin: clamp(1.2rem, 3vw, 1.8rem) auto 0;
  padding: clamp(3.4rem, 7vw, 4.6rem) clamp(1.2rem, 4vw, 2.8rem)
    clamp(1.5rem, 3.2vw, 2.2rem);
  text-align: left;
  border-top: 3px solid var(--court-red);
  animation: court-paper-in 0.6s var(--ease-out) both;
}

.verdict__stamp {
  position: absolute;
  top: clamp(1rem, 2.8vw, 1.4rem);
  right: clamp(1rem, 2.8vw, 1.5rem);
  padding: 0.38rem 0.7rem;
  border: 3px double rgba(143, 42, 32, 0.82);
  color: #8f2a20;
  font-family: var(--font-kai);
  font-size: clamp(0.95rem, 2vw, 1.15rem);
  font-weight: 700;
  letter-spacing: 0.2em;
  line-height: 1.4;
  text-indent: 0.2em;
  opacity: 0;
  transform: rotate(-9deg) scale(1.8);
  transition:
    opacity 0.35s var(--ease-out),
    transform 0.45s var(--ease-thump);
}

.verdict__stamp.is-on {
  opacity: 1;
  transform: rotate(-9deg) scale(1);
}

.verdict__body {
  min-height: 4rem;
}

.verdict__p {
  margin: 0 0 1rem;
  color: #2a2117;
  font-family: var(--font-kai);
  font-size: clamp(1.02rem, 1.5vw, 1.18rem);
  font-weight: 600;
  letter-spacing: 0.02em;
  line-height: 2.1;
  text-align: justify;
  overflow-wrap: anywhere;
}

.verdict__p:last-child {
  margin-bottom: 0;
}

.verdict__done {
  align-self: center;
}

/* ============================================================
   入场 / 退场与关键帧
   ============================================================ */

.court-fade-enter-active,
.court-fade-leave-active {
  transition: opacity 0.38s var(--ease-out);
}

.court-fade-enter-from,
.court-fade-leave-to {
  opacity: 0;
}

.court-fade-leave-active {
  pointer-events: none;
}

@keyframes court-view-in {
  from {
    opacity: 0;
    transform: translateY(14px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

@keyframes court-line-in {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

@keyframes court-law-in {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

@keyframes court-answer-in {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

@keyframes court-paper-in {
  from {
    opacity: 0;
    transform: translateY(-16px) scale(0.988);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

@keyframes court-gavel-hit {
  0% {
    transform: translateY(0);
  }
  35% {
    transform: translateY(9px) rotate(-2deg);
  }
  100% {
    transform: none;
  }
}

@keyframes court-caret {
  0%,
  49% {
    opacity: 1;
  }
  50%,
  100% {
    opacity: 0;
  }
}

@keyframes court-shake {
  0%,
  100% {
    transform: none;
  }
  25% {
    transform: translateX(-3px);
  }
  50% {
    transform: translateX(3px);
  }
  75% {
    transform: translateX(-1px);
  }
}

/* ============================================================
   响应式
   ============================================================ */

@media (max-width: 980px) {
  .claims__grid {
    grid-template-columns: 1fr;
  }

  .claims-card:nth-child(1),
  .claims-card:nth-child(2) {
    transform: none;
  }

  .facts__layout {
    grid-template-columns: 1fr;
    gap: clamp(1.2rem, 3vw, 1.8rem);
  }

  .facts__text {
    max-width: 42rem;
  }

  .compare {
    max-width: 30rem;
  }

  .compare__caption {
    max-width: 30rem;
  }

  .manual__layout {
    grid-template-columns: 1fr;
    gap: clamp(1.2rem, 3vw, 1.8rem);
  }

  .manual__book {
    position: static;
  }

  .manual__head {
    text-align: left;
  }

  .manual__title {
    margin: 0;
  }
}

@media (max-width: 640px) {
  .court::before {
    inset: 5px;
  }

  .court__head {
    padding-top: max(0.75rem, env(safe-area-inset-top));
  }

  .court__mark {
    display: none;
  }

  .court__count {
    font-size: 0.72rem;
    letter-spacing: 0.1em;
  }

  .court__close {
    padding: 0.38rem 0.5rem;
  }

  .court__close-text {
    display: none;
  }

  .court__scroll {
    padding: 1.1rem 1rem 2rem;
  }

  .court__foot {
    padding-bottom: max(0.6rem, env(safe-area-inset-bottom));
    font-size: 0.7rem;
    letter-spacing: 0.08em;
  }

  .court__foot-act {
    max-width: 64%;
  }

  .court__step {
    width: 1.1rem;
  }

  .court__heading {
    font-size: clamp(1.55rem, 7vw, 2rem);
  }

  .court-btn {
    width: 100%;
    min-height: 2.9rem;
    padding: 0.8rem 0.9rem;
    font-size: 0.95rem;
    letter-spacing: 0.06em;
  }

  .brief__head {
    text-align: left;
  }

  .brief__kicker {
    display: block;
    width: 100%;
    margin-top: 0.55rem;
    padding: 0.55rem 0.6rem;
    font-size: 0.9rem;
    letter-spacing: 0.08em;
  }

  .brief__title {
    margin-top: 0.7rem;
    font-size: clamp(1.3rem, 5.6vw, 1.75rem);
    line-height: 1.4;
  }

  .brief__sheet {
    padding: 1.1rem;
  }

  .brief__section {
    grid-template-columns: 2.4rem minmax(0, 1fr);
    gap: 0.7rem;
  }

  .brief__no {
    font-size: 1.15rem;
  }

  .brief__p {
    font-size: 1rem;
    line-height: 1.95;
    text-align: left;
  }

  .brief__question {
    padding: 0.95rem 0.9rem;
  }

  .brief__question p {
    font-size: 1.08rem;
    line-height: 1.8;
  }

  .claims__head,
  .rulings__head {
    text-align: left;
  }

  .claims-card {
    padding: 1.9rem 1.15rem 1.15rem;
  }

  .claims-card__tag {
    top: 0.7rem;
    right: 0.9rem;
    font-size: 0.64rem;
    letter-spacing: 0.08em;
  }

  .claims-card p {
    font-size: 0.98rem;
    line-height: 1.95;
    text-align: left;
  }

  .facts__lead {
    font-size: 1rem;
    line-height: 1.95;
  }

  .compare {
    max-width: none;
  }

  .compare__label {
    font-size: 0.74rem;
    padding: 0.24rem 0.42rem;
  }

  .compare__handle {
    width: 2.4rem;
    height: 2.4rem;
  }

  .compare__caption {
    max-width: none;
    padding: 0.8rem 0.85rem;
    font-size: 0.82rem;
    line-height: 1.9;
  }

  .facts__social {
    padding: 1rem;
  }

  .facts__social p {
    font-size: 0.98rem;
    line-height: 1.95;
    text-align: left;
  }

  .dialogue__title {
    font-size: clamp(1.5rem, 7vw, 2rem);
  }

  .dialogue__sheet {
    padding: 1.05rem;
  }

  .dialogue__line {
    grid-template-columns: 1fr;
    gap: 0.3rem;
    padding: 0.85rem 0;
  }

  .dialogue__speaker {
    padding-top: 0;
  }

  .dialogue__text {
    font-size: 1rem;
    line-height: 1.95;
  }

  .manual__title {
    font-size: clamp(1.3rem, 5.4vw, 1.75rem);
    line-height: 1.55;
  }

  .manual__count {
    font-size: 0.72rem;
  }

  .court-law {
    grid-template-columns: 1.7rem minmax(0, 1fr);
    gap: 0.5rem;
    padding: 1rem;
  }

  .court-law__no {
    font-size: 0.84rem;
  }

  .court-law__p {
    font-size: 0.98rem;
    line-height: 1.95;
    text-align: left;
  }

  .ruling-step {
    padding: 1.1rem;
  }

  .ruling-step__statement {
    font-size: 1.05rem;
    line-height: 1.8;
  }

  .ruling-step__q {
    font-size: 1.22rem;
    line-height: 1.55;
  }

  .ruling__options {
    grid-template-columns: 1fr;
    max-width: none;
  }

  .ruling__answer {
    padding: 1rem;
  }

  .ruling__answer p {
    font-size: 1rem;
    line-height: 1.9;
  }

  .rulings__bridge {
    padding: 0.95rem 1rem;
  }

  .rulings__bridge p {
    font-size: 0.98rem;
    line-height: 1.95;
  }

  .verdict__title {
    font-size: clamp(1.9rem, 9vw, 2.6rem);
  }

  .verdict__paper {
    padding: 3rem 1.05rem 1.35rem;
  }

  .verdict__stamp {
    top: 0.75rem;
    right: 0.75rem;
    padding: 0.28rem 0.5rem;
  }

  .verdict__p {
    font-size: 1rem;
    line-height: 2;
    text-align: left;
  }
}

@media (max-width: 380px) {
  .court__count {
    display: none;
  }

  .court__foot {
    font-size: 0.68rem;
  }

  .brief__section {
    grid-template-columns: 1fr;
    gap: 0.35rem;
  }

  .brief__no {
    font-size: 1rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .ruling__answer .ruling__feedback {
    animation: none;
  }
}
</style>
