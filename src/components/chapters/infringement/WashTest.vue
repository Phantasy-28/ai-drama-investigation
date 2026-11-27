<script setup>
/**
 * 证物 1-4 · 洗稿鉴定台（五组检材）
 *
 * 数据：src/data/wash.js（检材、比对要点、选项、答案、法院结论章）。
 * 交互沿用原页面：逐组判定 → 五组判完才可提交 → 法院结论章 + 得分；
 * 判定后不可改判，提交后 complete 只发一次。
 * active=false，或 reduced/static（HUB 静态降级仍传 active=true）时，
 * 五组默认全部展开，不播放入场时间线。
 */
import { computed, nextTick, onBeforeUnmount, reactive, ref, useId, watch } from 'vue'
import { WASH_COPY, WASH_GROUPS } from '@/data/wash.js'
import { useActReveal } from '@/composables/useActReveal.js'
import { useReducedMotion } from '@/composables/useReducedMotion.js'

const props = defineProps({
  active: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['complete'])

const copy = WASH_COPY
const groups = WASH_GROUPS
const uid = useId()
const headingId = `${uid}-title`

const { isReducedMotion } = useReducedMotion()

const root = ref(null)
const resultRef = ref(null)

const picks = reactive(groups.map(() => null))
const judged = reactive(groups.map(() => false))
// HUB 的静态降级页同样传 active=true（靠 data-motion 关闭动画），
// 因此 reduced / static 时五组直接全部展开，不能只依赖 active。
const open = reactive(
  groups.map((_, index) => isReducedMotion.value || !props.active || index === 0),
)
const submitted = ref(false)

let completeSent = false
let disposed = false

const judgedCount = computed(() => judged.filter(Boolean).length)
const remaining = computed(() => groups.length - judgedCount.value)
const canSubmit = computed(() => remaining.value === 0 && !submitted.value)
const agreeCount = computed(() =>
  groups.reduce(
    (total, group, index) => total + (picks[index] === group.answer ? 1 : 0),
    0,
  ),
)

const submitLabel = computed(() => {
  if (submitted.value) return copy.submitDone
  if (remaining.value > 0) {
    return copy.submitRemainingTemplate.replace('{left}', String(remaining.value))
  }
  return copy.submitReady
})

/* 富文本白名单：wash.js 只用到 <b>，仍按契约清洗。 */
const RICH_TAGS = new Set(['B', 'STRONG', 'EM', 'I', 'SPAN', 'BR'])

function sanitizeRichText(value) {
  if (!value || typeof document === 'undefined') return ''
  const template = document.createElement('template')
  template.innerHTML = String(value)

  const clean = (parent) => {
    Array.from(parent.childNodes).forEach((node) => {
      if (node.nodeType === 3) return
      if (node.nodeType !== 1) {
        node.remove()
        return
      }
      if (!RICH_TAGS.has(node.tagName)) {
        clean(node)
        const fragment = document.createDocumentFragment()
        while (node.firstChild) fragment.appendChild(node.firstChild)
        node.replaceWith(fragment)
        return
      }
      Array.from(node.attributes).forEach((attribute) => node.removeAttribute(attribute.name))
      if (node.tagName !== 'BR') clean(node)
    })
  }

  clean(template.content)
  return template.innerHTML
}

const leadHtml = sanitizeRichText(copy.leadHtml)
const verdictHtml = sanitizeRichText(copy.verdictHtml)
const scoreHtml = computed(() =>
  sanitizeRichText(
    copy.scoreTemplate
      .replace('{agree}', String(agreeCount.value))
      .replace('{total}', String(groups.length)),
  ),
)

/* ---------------- 检材交互 ---------------- */

function panelId(index) {
  return `${uid}-panel-${index}`
}

function toggle(index) {
  open[index] = !open[index]
}

function choose(index, value) {
  if (judged[index]) return
  picks[index] = value
  judged[index] = true
  // 判完一组，自动展开下一组未判的检材，保持“逐组比对”的节奏。
  const next = groups.findIndex((_, groupIndex) => groupIndex > index && !judged[groupIndex])
  if (next !== -1) open[next] = true
}

function submit() {
  if (!canSubmit.value || submitted.value) return
  submitted.value = true

  nextTick(() => {
    if (disposed) return

    // 结论 / 得分就地展开；只把焦点交给结果供读屏播报，
    // 不再自动滚动，完成按钮由子幕底部托盘提供，不遮挡结论。
    if (resultRef.value) {
      try {
        resultRef.value.focus({ preventScroll: true })
      } catch (error) {
        /* 不支持 focus options 时忽略 */
      }
    }

    if (completeSent) return
    completeSent = true
    emit('complete')
  })
}

/* ---------------- 入场时间线（只在 active 时播放） ---------------- */

let entrance = null
let resetEntrance = null

useActReveal(root, ({ gsap, root: rootEl, registerCleanup }) => {
  const q = gsap.utils.selector(rootEl)
  const timeline = gsap.timeline({
    paused: true,
    defaults: { ease: 'power3.out' },
  })

  timeline
    .from(q('.wt-head'), { y: 16, autoAlpha: 0, duration: 0.5 })
    .from(q('.wt-bench'), { y: 22, autoAlpha: 0, duration: 0.6 }, '-=0.3')
    .from(q('.wt-card'), { y: 16, autoAlpha: 0, duration: 0.42, stagger: 0.08 }, '-=0.34')
    .from(q('.wt-submit-row'), { y: 10, autoAlpha: 0, duration: 0.4 }, '-=0.16')

  entrance = timeline
  resetEntrance = () => {
    timeline.pause()
    gsap.set(q('.wt-head, .wt-bench, .wt-card, .wt-submit-row'), { clearProps: 'all' })
  }

  registerCleanup(() => {
    if (entrance === timeline) {
      entrance = null
      resetEntrance = null
    }
  })

  if (props.active) timeline.play(0)

  return () => {
    timeline.kill()
    if (entrance === timeline) {
      entrance = null
      resetEntrance = null
    }
  }
})

watch(
  () => props.active,
  (value) => {
    if (value) {
      if (entrance) entrance.play(0)
      return
    }
    // 静态降级：内容完整展开，动画状态复位。
    resetEntrance?.()
    open.fill(true)
  },
)

watch(isReducedMotion, (value) => {
  if (value) open.fill(true)
})

onBeforeUnmount(() => {
  disposed = true
})
</script>

<template>
  <section
    ref="root"
    class="wt"
    :class="{ 'is-active': active }"
    :aria-labelledby="headingId"
  >
    <header class="wt-head">
      <span class="wt-head-seal" aria-hidden="true"></span>
      <h3 :id="headingId" class="wt-title">{{ copy.evidenceTitle }}</h3>
      <p class="wt-lead" v-html="leadHtml"></p>
    </header>

    <div class="wt-bench">
      <div class="wt-groups">
        <article
          v-for="(group, index) in groups"
          :key="group.id"
          class="wt-card"
          :class="{
            'is-open': open[index],
            'is-judged': judged[index],
            'is-submitted': submitted,
          }"
        >
          <h4 class="wt-card-title">
            <button
              class="wt-card-head"
              type="button"
              :aria-expanded="open[index]"
              :aria-controls="panelId(index)"
              @click="toggle(index)"
            >
              <span class="wt-head-main">
                <span class="wt-no">检材 {{ group.no }}</span>
                <span class="wt-name">{{ group.name }}</span>
                <span class="wt-toggle" aria-hidden="true"><i></i><i></i></span>
              </span>
              <span class="wt-head-sub">
                <span class="wt-hint">{{ group.hint }}</span>
                <span v-if="judged[index]" class="wt-status">
                  <span v-if="submitted" class="wt-court-stamp">
                    法院认定：{{ group.courtLabel }}
                  </span>
                  <span v-else class="wt-judged">{{ copy.judgedMark }}</span>
                </span>
              </span>
            </button>
          </h4>

          <div
            v-show="open[index]"
            :id="panelId(index)"
            class="wt-panel"
            role="region"
            :aria-label="`检材 ${group.no} ${group.name}`"
          >
            <div class="wt-materials">
              <div class="wt-material is-a">
                <span class="wt-side">{{ group.left.side }}</span>
                <p>{{ group.left.text }}</p>
              </div>
              <div class="wt-material is-b">
                <span class="wt-side">{{ group.right.side }}</span>
                <p>{{ group.right.text }}</p>
              </div>
            </div>

            <p class="wt-key">{{ group.keyPoint }}</p>

            <div class="wt-judge">
              <span class="wt-question">{{ group.question }}</span>
              <button
                v-for="option in group.options"
                :key="option.value"
                class="wt-option"
                :class="{
                  'is-on': picks[index] === option.value,
                  'is-dim': judged[index] && picks[index] !== option.value,
                }"
                type="button"
                :disabled="judged[index]"
                :aria-pressed="picks[index] === option.value"
                @click="choose(index, option.value)"
              >
                {{ option.label }}
              </button>
            </div>
          </div>
        </article>
      </div>

      <div class="wt-submit-row">
        <button
          class="wt-submit"
          type="button"
          :disabled="!canSubmit"
          @click="submit"
        >
          {{ submitLabel }}
        </button>
      </div>

      <div
        v-if="submitted"
        ref="resultRef"
        class="wt-result"
        tabindex="-1"
        role="status"
        aria-live="polite"
      >
        <p class="wt-stamp">{{ copy.stamp }}</p>
        <p class="wt-verdict" v-html="verdictHtml"></p>
        <p class="wt-score" v-html="scoreHtml"></p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.wt {
  --wt-wine: color-mix(in srgb, var(--alert) 62%, var(--ink));
  --wt-wine-deep: color-mix(in srgb, var(--alert) 78%, #120806);
  --wt-cream: #fbf6ea;
  --wt-dim-strong: color-mix(in srgb, var(--ink-dim) 78%, var(--ink));
  position: relative;
  width: 100%;
  max-width: 64rem;
  margin-inline: auto;
  color: var(--ink);
  font-family: var(--font-serif);
}

.wt *,
.wt *::before,
.wt *::after {
  box-sizing: border-box;
}

/* ---------- 台头 ---------- */

.wt-head {
  position: relative;
  padding-right: 3.25rem;
  padding-bottom: 1.25rem;
  border-bottom: 1px solid var(--line);
}

.wt-head::after {
  content: "";
  position: absolute;
  bottom: -1px;
  left: 0;
  width: clamp(3rem, 8vw, 7rem);
  height: 2px;
  background: var(--gold);
}

.wt-head-seal {
  position: absolute;
  top: 0.1rem;
  right: 0;
  width: 2.65rem;
  height: 2.65rem;
  border: 1px solid color-mix(in srgb, var(--gold) 70%, transparent);
  border-radius: 50%;
  opacity: 0.8;
}

.wt-head-seal::before {
  content: "";
  position: absolute;
  inset: 0.3rem;
  border: 1px dashed color-mix(in srgb, var(--gold) 55%, transparent);
  border-radius: 50%;
}

.wt-head-seal::after {
  content: "";
  position: absolute;
  top: 50%;
  left: 50%;
  width: 0.42rem;
  height: 0.42rem;
  border: 1px solid var(--wt-wine);
  transform: translate(-50%, -50%) rotate(45deg);
}

.wt-title {
  max-width: 100%;
  color: var(--ink);
  font-size: clamp(1.05rem, 0.98rem + 0.5vw, 1.35rem);
  font-weight: 600;
  line-height: 1.55;
  letter-spacing: 0.01em;
  text-wrap: balance;
  overflow-wrap: anywhere;
}

.wt-lead {
  max-width: 54rem;
  margin-top: 0.9rem;
  color: var(--wt-dim-strong);
  font-size: clamp(0.94rem, 0.9rem + 0.18vw, 1.04rem);
  line-height: 1.95;
  text-wrap: pretty;
}

.wt-lead :deep(b),
.wt-lead :deep(strong) {
  color: var(--wt-wine);
  font-weight: 700;
}

/* ---------- 法院检材台 ---------- */

.wt-bench {
  position: relative;
  margin-top: 1.75rem;
  padding: clamp(0.9rem, 0.6rem + 1.4vw, 1.6rem);
  border: 1px solid var(--line);
  border-radius: var(--radius-panel);
  background:
    linear-gradient(
      180deg,
      color-mix(in srgb, var(--paper) 96%, var(--gold) 4%) 0%,
      var(--paper) 42%,
      color-mix(in srgb, var(--paper) 94%, var(--bg) 6%) 100%
    );
  box-shadow: var(--shadow-1);
}

.wt-bench::before {
  content: "";
  position: absolute;
  inset: 0.4rem;
  border: 1px solid color-mix(in srgb, var(--gold) 20%, transparent);
  border-radius: calc(var(--radius-panel) - 8px);
  pointer-events: none;
}

.wt-groups {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
}

/* ---------- 检材卡 ---------- */

.wt-card {
  position: relative;
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: var(--radius-md);
  background:
    linear-gradient(
      180deg,
      color-mix(in srgb, var(--paper-2) 96%, var(--accent) 4%) 0%,
      var(--paper-2) 100%
    );
  transition:
    border-color var(--duration-base) var(--ease-out),
    box-shadow var(--duration-base) var(--ease-out);
}

.wt-card.is-judged {
  border-color: color-mix(in srgb, var(--alert) 38%, var(--line));
}

.wt-card.is-submitted {
  border-color: color-mix(in srgb, var(--alert) 48%, var(--line));
}

.wt-card-title {
  margin: 0;
  font-size: inherit;
  font-weight: inherit;
  line-height: inherit;
  letter-spacing: normal;
}

.wt-card-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.35rem 0.7rem;
  width: 100%;
  padding: 0.9rem 1rem;
  color: var(--ink);
  text-align: left;
  transition: background-color var(--duration-fast) var(--ease-out);
}

/* 桌面端把两段包层压平，让子项直接参与按钮的 flex 排版；
   移动端再恢复成两行（编号/名称/折叠钮 + 提示/法院章）。 */
.wt-head-main,
.wt-head-sub {
  display: contents;
}

.wt-card-head:hover {
  background: var(--ink-soft);
}

.wt-no {
  order: 1;
  flex: 0 0 auto;
  padding: 0.12rem 0.45rem;
  border: 1px solid color-mix(in srgb, var(--gold) 55%, transparent);
  border-radius: var(--radius-tag);
  color: color-mix(in srgb, var(--gold) 62%, var(--ink));
  font-family: var(--font-mono);
  font-size: 0.68rem;
  letter-spacing: 0.08em;
  line-height: 1.6;
  white-space: nowrap;
}

.wt-name {
  order: 2;
  flex: 0 0 auto;
  color: var(--ink);
  font-size: 1.04rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  line-height: 1.6;
}

.wt-hint {
  order: 3;
  flex: 1 1 12rem;
  min-width: 0;
  color: var(--wt-dim-strong);
  font-size: 0.8rem;
  letter-spacing: 0.01em;
  line-height: 1.7;
}

.wt-status {
  order: 4;
  flex: 0 0 auto;
  margin-left: auto;
}

.wt-toggle {
  order: 5;
  position: relative;
  flex: 0 0 auto;
  width: 1.45rem;
  height: 1.45rem;
  border: 1px solid var(--line);
  border-radius: var(--radius-sm);
}

.wt-toggle i {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 0.7rem;
  height: 1px;
  background: var(--ink-dim);
  transform: translate(-50%, -50%);
  transition: transform var(--duration-fast) var(--ease-out);
}

.wt-toggle i:last-child {
  transform: translate(-50%, -50%) rotate(90deg);
}

.wt-card.is-open .wt-toggle i:last-child {
  transform: translate(-50%, -50%) rotate(0deg);
}

.wt-judged {
  display: inline-block;
  padding: 0.05rem 0.42rem;
  border: 1px solid color-mix(in srgb, var(--alert) 55%, transparent);
  border-radius: var(--radius-stamp);
  color: var(--wt-wine);
  font-family: var(--font-kai);
  font-size: 0.74rem;
  letter-spacing: 0.06em;
  line-height: 1.7;
  white-space: nowrap;
  transform: rotate(-3deg);
  animation: wt-stamp-in 0.32s var(--ease-out) both;
}

.wt-court-stamp {
  display: inline-block;
  padding: 0.05rem 0.45rem;
  border: 1.5px solid color-mix(in srgb, var(--alert) 62%, transparent);
  border-radius: var(--radius-stamp);
  color: var(--wt-wine);
  font-family: var(--font-kai);
  font-size: 0.72rem;
  letter-spacing: 0.04em;
  line-height: 1.65;
  white-space: nowrap;
  transform: rotate(-2deg);
  animation: wt-stamp-in 0.36s var(--ease-out) both;
}

@keyframes wt-stamp-in {
  from {
    opacity: 0;
    transform: rotate(-8deg) scale(1.12);
  }

  to {
    opacity: 1;
  }
}

/* ---------- 展开的检材 ---------- */

.wt-panel {
  padding: 0 1rem 1.05rem;
  border-top: 1px dashed color-mix(in srgb, var(--line) 82%, transparent);
  animation: wt-panel-in 0.26s var(--ease-out) both;
}

@keyframes wt-panel-in {
  from {
    opacity: 0;
    transform: translateY(-4px);
  }

  to {
    opacity: 1;
    transform: none;
  }
}

.wt-materials {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
  padding-top: 1rem;
}

.wt-material {
  min-width: 0;
  padding: 0.8rem 0.9rem;
  border: 1px solid color-mix(in srgb, var(--line) 88%, transparent);
  border-radius: var(--radius-sm);
  background: var(--paper);
}

.wt-material.is-a {
  border-left: 2px solid color-mix(in srgb, var(--accent) 58%, transparent);
}

.wt-material.is-b {
  border-style: dashed;
  background: color-mix(in srgb, var(--paper) 85%, var(--bg) 15%);
}

.wt-side {
  display: block;
  margin-bottom: 0.35rem;
  color: var(--accent);
  font-family: var(--font-mono);
  font-size: 0.66rem;
  letter-spacing: 0.1em;
  line-height: 1.6;
}

.wt-material.is-b .wt-side {
  color: var(--wt-wine);
}

.wt-material p {
  color: var(--ink);
  font-size: 0.9rem;
  line-height: 1.85;
  text-wrap: pretty;
}

.wt-key {
  margin-top: 0.85rem;
  padding: 0.5rem 0 0.5rem 0.7rem;
  border-left: 2px solid color-mix(in srgb, var(--gold) 55%, transparent);
  color: var(--wt-dim-strong);
  font-size: 0.82rem;
  line-height: 1.85;
  text-wrap: pretty;
}

.wt-judge {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.55rem 0.65rem;
  margin-top: 0.85rem;
  padding-top: 0.8rem;
  border-top: 1px dashed color-mix(in srgb, var(--line) 78%, transparent);
}

.wt-question {
  margin-right: 0.15rem;
  color: var(--wt-dim-strong);
  font-size: 0.88rem;
  line-height: 1.7;
}

.wt-option {
  min-height: 2.25rem;
  padding: 0.35rem 0.9rem;
  border: 1px solid color-mix(in srgb, var(--gold) 45%, var(--line));
  border-radius: var(--radius-button);
  color: var(--ink);
  font-size: 0.84rem;
  letter-spacing: 0.02em;
  line-height: 1.4;
  transition:
    border-color var(--duration-fast) var(--ease-out),
    color var(--duration-fast) var(--ease-out),
    background-color var(--duration-fast) var(--ease-out);
}

.wt-option:hover:not(:disabled) {
  border-color: var(--accent);
  color: var(--accent);
}

.wt-option.is-on {
  border-color: var(--wt-wine-deep);
  background: var(--wt-wine-deep);
  color: var(--wt-cream);
  font-weight: 700;
}

.wt-option.is-dim {
  opacity: 0.42;
}

.wt-option:disabled {
  cursor: default;
}

/* ---------- 提交 ---------- */

.wt-submit-row {
  position: relative;
  margin-top: 1.2rem;
  text-align: center;
}

.wt-submit {
  min-height: 2.85rem;
  padding: 0.7rem 1.5rem;
  border: 1px solid color-mix(in srgb, var(--gold) 48%, transparent);
  border-radius: var(--radius-button);
  background: var(--wt-wine-deep);
  color: var(--wt-cream);
  font-size: clamp(0.82rem, 0.8rem + 0.2vw, 0.98rem);
  letter-spacing: 0.08em;
  line-height: 1.5;
  text-align: center;
  transition:
    filter var(--duration-fast) var(--ease-out),
    opacity var(--duration-fast) var(--ease-out);
}

.wt-submit:disabled {
  border-color: color-mix(in srgb, var(--gold) 26%, var(--line));
  background: color-mix(in srgb, var(--ink) 5%, transparent);
  color: var(--wt-dim-strong);
  opacity: 1;
  cursor: not-allowed;
}

.wt-submit:not(:disabled):hover {
  filter: brightness(1.1);
}

/* ---------- 法院结论 ---------- */

.wt-result {
  position: relative;
  margin-top: 1.9rem;
  padding-top: 1.6rem;
  border-top: 1px solid var(--line);
  text-align: center;
  animation: wt-rise 0.55s var(--ease-out) both;
}

.wt-result:focus-visible {
  outline-offset: 6px;
}

.wt-stamp {
  display: inline-block;
  max-width: 100%;
  padding: 0.5rem 1.35rem;
  border: 2px solid var(--wt-wine);
  border-radius: var(--radius-stamp);
  box-shadow:
    inset 0 0 0 2px var(--paper),
    inset 0 0 0 3px var(--wt-wine);
  color: var(--wt-wine);
  font-family: var(--font-kai);
  font-size: clamp(1.5rem, 1.05rem + 2.2vw, 2.35rem);
  font-weight: 700;
  letter-spacing: 0.12em;
  line-height: 1.35;
  transform: rotate(-4deg);
  animation: wt-stamp-drop 0.6s cubic-bezier(0.2, 0.9, 0.3, 1.12) both;
  overflow-wrap: anywhere;
}

@keyframes wt-stamp-drop {
  from {
    opacity: 0;
    transform: rotate(-4deg) scale(1.35);
  }

  to {
    opacity: 1;
    transform: rotate(-4deg) scale(1);
  }
}

.wt-verdict {
  max-width: 50rem;
  margin: 1.4rem auto 0;
  padding: 1.1rem 1.2rem;
  border: 1px solid color-mix(in srgb, var(--line) 90%, transparent);
  border-radius: var(--radius-md);
  background: color-mix(in srgb, var(--paper) 92%, var(--bg) 8%);
  color: var(--ink);
  font-size: 0.92rem;
  line-height: 2;
  text-align: left;
  text-wrap: pretty;
}

.wt-verdict :deep(b),
.wt-verdict :deep(strong) {
  color: var(--wt-wine);
  font-weight: 700;
}

.wt-score {
  max-width: 50rem;
  margin: 1rem auto 0;
  color: var(--ink);
  font-family: var(--font-kai);
  font-size: 1.05rem;
  line-height: 1.9;
}

.wt-score :deep(b),
.wt-score :deep(strong) {
  color: var(--wt-wine);
  font-family: var(--font-mono);
  font-size: 1.16rem;
  font-weight: 700;
}

@keyframes wt-rise {
  from {
    opacity: 0;
    transform: translateY(10px);
  }

  to {
    opacity: 1;
    transform: none;
  }
}

/* ---------- 响应式 ---------- */

@media (max-width: 720px) {
  .wt-materials {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 640px) {
  .wt-head {
    padding-right: 2.9rem;
  }

  .wt-head-seal {
    width: 2.2rem;
    height: 2.2rem;
  }

  .wt-card-head {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: 0.4rem;
    padding: 0.85rem 0.8rem;
  }

  .wt-head-main,
  .wt-head-sub {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.35rem 0.6rem;
    width: 100%;
    min-width: 0;
  }

  .wt-toggle {
    margin-left: auto;
  }

  .wt-hint {
    flex: 1 1 auto;
    min-width: 0;
  }

  .wt-status {
    margin-left: auto;
  }

  .wt-panel {
    padding-inline: 0.8rem;
  }

  .wt-question {
    flex: 1 1 100%;
  }

  .wt-option {
    flex: 1 1 0;
    min-width: 0;
    text-align: center;
  }

  .wt-stamp {
    letter-spacing: 0.08em;
  }
}
</style>
