<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { BOOT } from '@/data/boot.js'
import CoverRichText from './CoverRichText.vue'
import { useFocusTrap } from '@/composables/useFocusTrap.js'

/**
 * FloodOverlay —— 热搜病毒式涌入。
 * 复刻 _analysis/js/script-2.js 227–281：
 * 话题池 = 生成结果 + 同源剧名 + 12 条热搜；桌面 120 条 / 移动 56 条；
 * 随机落点（移动端收窄）、爆/热/新角标、每 14 条屏震一次、末尾问句与立案按钮。
 *
 * 所有 timeout 都在 onBeforeUnmount / instant 切换时清理；不自动进入正文。
 */
const props = defineProps({
  extraTags: {
    type: Array,
    default: () => [],
  },
  instant: {
    type: Boolean,
    default: false,
  },
  trapFocus: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['enter'])

const flood = BOOT.flood

const rootRef = ref(null)
const enterRef = ref(null)
const tags = ref([])
const total = ref(flood.totalDesktop)
const isFull = ref(false)
const questionVisible = ref(false)
const shivering = ref(false)

let pool = []
let nextIndex = 0
let nextDelay = 300
let popTimer = 0
let finishTimer = 0
let shiverTimer = 0
let disposed = false

const finalStatHtml = computed(() => flood.statHtml.replace('{total}', String(total.value)))

const { deactivate } = useFocusTrap(rootRef, {
  active: computed(() => props.trapFocus),
  onEscape: () => emit('enter'),
  initialFocus: () => rootRef.value,
  restoreFocus: false,
})

function isMobileViewport() {
  return typeof window !== 'undefined' && window.innerWidth < 720
}

function makeTag(index) {
  const mobile = isMobileViewport()
  const maxX = mobile ? 58 : 82
  const style = {
    left: `${Math.round(Math.random() * maxX)}%`,
    top: `${Math.round(Math.random() * 88)}%`,
    fontSize: `${(mobile ? 11 : 12) + Math.round(Math.random() * 9)}px`,
    opacity: (0.5 + Math.random() * 0.5).toFixed(2),
    '--rot': `${(Math.random() * 6 - 3).toFixed(1)}deg`,
  }

  return {
    id: index,
    text: pool[index % pool.length],
    heat: flood.heat[index % flood.heat.length],
    style,
  }
}

function triggerShiver() {
  shivering.value = true
  if (shiverTimer) window.clearTimeout(shiverTimer)
  shiverTimer = window.setTimeout(() => {
    shiverTimer = 0
    if (!disposed) shivering.value = false
  }, 520)
}

function focusEnter() {
  nextTick(() => {
    if (!disposed) enterRef.value?.focus({ preventScroll: true })
  })
}

function buildInstant() {
  if (disposed) return
  if (tags.value.length < total.value) {
    tags.value = Array.from({ length: total.value }, (_, index) => makeTag(index))
  }
  nextIndex = total.value
  isFull.value = true
  questionVisible.value = true
  focusEnter()
}

function finishFlood() {
  if (disposed || isFull.value) return
  isFull.value = true
  finishTimer = window.setTimeout(() => {
    finishTimer = 0
    if (disposed) return
    questionVisible.value = true
    focusEnter()
  }, 900)
}

function appendNext() {
  if (disposed) return

  tags.value.push(makeTag(nextIndex))
  nextIndex += 1

  if (tags.value.length % 14 === 0) triggerShiver()

  if (nextIndex >= total.value) {
    finishTimer = window.setTimeout(finishFlood, 360)
    return
  }

  nextDelay = Math.max(30, nextDelay * 0.93)
  popTimer = window.setTimeout(appendNext, nextDelay)
}

function clearTimers() {
  if (popTimer) {
    window.clearTimeout(popTimer)
    popTimer = 0
  }
  if (finishTimer) {
    window.clearTimeout(finishTimer)
    finishTimer = 0
  }
  if (shiverTimer) {
    window.clearTimeout(shiverTimer)
    shiverTimer = 0
  }
  shivering.value = false
}

function badgeLabel(heat) {
  return flood.badgeLabels[heat] || ''
}

watch(
  () => props.instant,
  (instant) => {
    if (!instant) return
    clearTimers()
    buildInstant()
  },
)

onMounted(() => {
  const mobile = isMobileViewport()
  total.value = mobile ? flood.totalMobile : flood.totalDesktop
  pool = [...(props.extraTags || []), ...flood.hotTags]

  rootRef.value?.focus({ preventScroll: true })

  if (props.instant) {
    buildInstant()
    return
  }

  popTimer = window.setTimeout(appendNext, 300)
})

onBeforeUnmount(() => {
  disposed = true
  clearTimers()
  deactivate({ restore: false })
})
</script>

<template>
  <section
    ref="rootRef"
    class="flood"
    :class="{
      'flood--full': isFull,
      'flood--instant': props.instant,
      'flood--modal': !props.trapFocus,
    }"
    :role="props.trapFocus ? 'dialog' : 'region'"
    :aria-modal="props.trapFocus ? 'true' : undefined"
    aria-label="热搜话题涌入演示"
    tabindex="-1"
  >
    <p class="flood__warning">{{ flood.warning }}</p>

    <div class="flood__tags" :class="{ 'is-shivering': shivering }" aria-hidden="true">
      <span v-for="tag in tags" :key="tag.id" class="hot-tag" :style="tag.style">
        <i v-if="tag.heat" class="hot-badge" :class="`b-${tag.heat}`">{{ badgeLabel(tag.heat) }}</i>
        <span>{{ tag.text }}</span>
      </span>
    </div>

    <p class="flood__stat">
      <CoverRichText v-if="isFull" :html="finalStatHtml" />
      <template v-else>热搜位已被攻占 <b>{{ tags.length }}</b> 条 ｜ 相关话题全网阅读量 <b>2 亿+</b></template>
    </p>

    <div
      v-if="questionVisible"
      class="flood__question"
      role="group"
      aria-labelledby="flood-question"
    >
      <span class="fq-mark" aria-hidden="true">?</span>
      <p id="flood-question" class="fq-text">
        <CoverRichText :html="flood.questionHtml" />
      </p>
      <p class="fq-sub">{{ flood.sub }}</p>
      <p class="fq-stance">
        <CoverRichText :html="flood.stanceHtml" />
      </p>
      <button
        ref="enterRef"
        type="button"
        class="enter-btn"
        aria-describedby="flood-question"
        @click="emit('enter')"
      >
        {{ flood.enter }}
      </button>
    </div>
  </section>
</template>

<style scoped>
/* 热搜洪水：保持酒红警报，但底子回到暗房琥珀/焦棕，不再是一整块纯红黑。 */
.flood {
  position: fixed;
  inset: 0;
  z-index: 40;
  background:
    radial-gradient(ellipse 74% 46% at 50% -10%, rgba(232, 182, 76, 0.16), transparent 66%),
    radial-gradient(ellipse 60% 40% at 50% 112%, rgba(179, 59, 50, 0.22), transparent 72%),
    radial-gradient(ellipse at 50% 48%, #2a0f07 0 26%, #180906 62%, #0e0503 100%);
  color: #f4e7d3;
  overflow: hidden;
}

.flood :focus-visible {
  outline-color: #f0c98a;
}

.flood::before {
  content: "";
  position: absolute;
  inset: 0;
  background: radial-gradient(ellipse at 50% 50%, transparent 38%, rgba(150, 30, 10, 0.24) 100%);
  pointer-events: none;
  animation: flood-alarm 1.1s infinite;
}

.flood__warning {
  position: absolute;
  top: env(safe-area-inset-top, 0px);
  right: 0;
  left: 0;
  z-index: 3;
  padding: 0.55rem 0.5rem;
  border-bottom: 1px solid rgba(224, 54, 43, 0.42);
  border-radius: 0 0 var(--radius-sm) var(--radius-sm);
  background: rgba(58, 9, 4, 0.88);
  color: #ff7d63;
  font-family: var(--font-mono);
  font-size: clamp(0.62rem, 1.5vw, 0.76rem);
  letter-spacing: 0.1em;
  line-height: 1.6;
  text-align: center;
  animation: flood-marquee 0.7s steps(2) infinite;
}

/* 主题开关固定在右上、不占布局；桌面/平板只在模态开屏里为它让出右侧文字宽度。 */
.flood--modal .flood__warning {
  padding-right: clamp(8rem, 16vw, 14rem);
  padding-left: clamp(8rem, 16vw, 14rem);
}

/* 721–899 宽度不足以同时容纳居中文案与右侧开关，压缩到开关左侧并收小字号。 */
@media (min-width: 721px) and (max-width: 899px) {
  .flood--modal .flood__warning {
    padding: 0.3rem 18.5rem 0.3rem 0.5rem;
    font-size: 0.58rem;
    letter-spacing: 0.02em;
    line-height: 1.3;
  }
}

.flood__tags {
  position: absolute;
  inset: calc(env(safe-area-inset-top, 0px) + 3rem) 0 6.1rem;
  overflow: hidden;
}

.flood__tags.is-shivering {
  animation: flood-shake 0.16s linear 3;
}

.flood--full .flood__tags {
  opacity: 0.26;
  transition: opacity 1s ease;
}

.hot-tag {
  position: absolute;
  max-width: 74vw;
  padding: 0.12rem 0.68rem;
  border: 1px solid rgba(224, 113, 90, 0.42);
  border-radius: 999px;
  background: rgba(158, 47, 32, 0.18);
  color: #ffe6c8;
  font-family: var(--font-serif);
  font-size: 0.8rem;
  line-height: 1.8;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  pointer-events: none;
  text-shadow: 0 0 8px rgba(224, 90, 60, 0.26);
  animation: flood-tag-in 0.38s cubic-bezier(0.2, 1.6, 0.4, 1) both;
}

.hot-badge {
  display: inline-block;
  margin-right: 0.32em;
  padding: 0 0.36em;
  border-radius: var(--radius-pill);
  color: #fff8ed;
  font-family: var(--font-mono);
  font-size: 0.64em;
  font-style: normal;
  line-height: 1.7;
  vertical-align: 0.12em;
}

.b-1 {
  background: #b93a2e;
}

.b-2 {
  background: #8a5d22;
}

.b-3 {
  background: #226e66;
}

.flood__stat {
  position: absolute;
  inset: auto 0 0 0;
  z-index: 3;
  padding: 1.2rem 0.8rem max(1.6rem, calc(env(safe-area-inset-bottom) + 1rem));
  background: linear-gradient(transparent, rgba(19, 7, 5, 0.96) 46%);
  color: #e4c58a;
  font-family: var(--font-serif);
  font-size: 0.86rem;
  letter-spacing: 0.04em;
  line-height: 1.8;
  text-align: center;
}

.flood__stat b {
  margin: 0 0.12em;
  color: #ff937b;
  font-size: 1.35rem;
}

.flood__stat :deep(b) {
  color: #ff937b;
  font-size: 1.2rem;
}

.flood__question {
  position: absolute;
  inset: 0;
  z-index: 4;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: clamp(3rem, 7vh, 5rem) clamp(1.1rem, 4vw, 2rem)
    max(clamp(3rem, 8vh, 5rem), calc(env(safe-area-inset-bottom) + 2rem));
  background: radial-gradient(
    ellipse at 50% 46%,
    rgba(14, 5, 3, 0.92) 0%,
    rgba(14, 5, 3, 0.72) 46%,
    rgba(14, 5, 3, 0.18) 80%,
    transparent 100%
  );
  text-align: center;
  overflow-y: auto;
  overscroll-behavior: contain;
  animation: flood-fade-up 0.8s ease both;
}

.fq-mark {
  color: #e0543f;
  font-family: var(--font-serif);
  font-size: clamp(3.4rem, 10vw, 6.4rem);
  font-weight: 900;
  line-height: 1;
  margin-bottom: 0.1em;
  text-shadow: 0 0 26px rgba(179, 32, 31, 0.48);
  animation: flood-pulse 2s ease-in-out infinite;
}

.fq-text {
  max-width: 42rem;
  margin-bottom: 0.8rem;
  color: #fff3df;
  font-family: var(--font-serif);
  font-size: clamp(1.12rem, 2.6vw, 1.55rem);
  font-weight: 700;
  letter-spacing: 0.06em;
  line-height: 1.9;
  text-shadow: 0 2px 20px rgba(24, 6, 3, 0.95), 0 0 46px rgba(0, 0, 0, 0.6);
}

.fq-sub {
  margin-bottom: clamp(1.2rem, 3vh, 2rem);
  color: #d7c09e;
  font-size: clamp(0.85rem, 1.7vw, 1rem);
  letter-spacing: 0.08em;
  line-height: 1.8;
}

.fq-stance {
  max-width: 40rem;
  margin-bottom: clamp(1.1rem, 3vh, 1.8rem);
  padding: 0.9rem 1rem;
  border: 1px dashed color-mix(in srgb, var(--gold) 30%, rgba(224, 113, 90, 0.24));
  border-radius: var(--radius-md);
  background: color-mix(in srgb, var(--paper) 18%, transparent);
  color: #d8c4a2;
  font-size: clamp(0.78rem, 1.5vw, 0.9rem);
  line-height: 1.9;
  text-align: left;
}

.fq-stance :deep(b) {
  color: #f2ddb8;
}

.enter-btn {
  padding: 0.68rem 2rem;
  border: 1px solid #e0543f;
  border-radius: var(--radius-button);
  background: transparent;
  color: #f0b29e;
  font-family: var(--font-serif);
  font-size: clamp(0.9rem, 1.8vw, 1.04rem);
  letter-spacing: 0.28em;
  line-height: 1.6;
  text-indent: 0.28em;
  animation: flood-breath 2.4s ease-in-out infinite;
  transition:
    background-color var(--duration-fast) var(--ease-out),
    color var(--duration-fast) var(--ease-out);
}

.enter-btn:hover {
  background: #e0543f;
  color: #1a0805;
}

.flood--instant .hot-tag,
.flood--instant .fq-mark,
.flood--instant .enter-btn,
.flood--instant .flood__warning,
.flood--instant::before {
  animation: none;
}

@keyframes flood-tag-in {
  0% {
    transform: scale(2.4) rotate(var(--rot, 0deg));
    opacity: 0;
    filter: brightness(3);
  }
  62% {
    transform: scale(0.92) rotate(var(--rot, 0deg));
    opacity: 1;
    filter: brightness(1.8);
  }
  100% {
    transform: scale(1) rotate(var(--rot, 0deg));
    filter: brightness(1);
  }
}

@keyframes flood-shake {
  0%,
  100% {
    transform: none;
  }
  25% {
    transform: translate(4px, -3px);
  }
  50% {
    transform: translate(-4px, 3px);
  }
  75% {
    transform: translate(2px, 2px);
  }
}

@keyframes flood-alarm {
  50% {
    opacity: 0.45;
  }
}

@keyframes flood-marquee {
  50% {
    color: #ffd9a0;
  }
}

@keyframes flood-fade-up {
  from {
    opacity: 0;
    transform: translateY(0.8rem);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

@keyframes flood-pulse {
  50% {
    transform: scale(1.08);
    text-shadow: 0 0 52px rgba(179, 32, 31, 0.74);
  }
}

@keyframes flood-breath {
  50% {
    box-shadow: 0 0 22px rgba(224, 84, 63, 0.34);
  }
}

@media (max-width: 720px) {
  /* 小屏让警告文案占满整行；主题开关下移规则在 BootCover 的 scoped 样式里。 */
  .flood__warning {
    padding: 0.55rem 0.5rem 0.5rem;
    font-size: 0.6rem;
    letter-spacing: 0.04em;
  }

  /* 手机自然重排，不强制桌面的两行断点。 */
  .fq-text br {
    display: none;
  }

  .flood--modal .flood__warning {
    padding: 0.55rem 0.5rem 0.5rem;
  }

  .flood__tags {
    inset: calc(env(safe-area-inset-top, 0px) + 7.2rem) 0 5.6rem;
  }

  .flood__stat {
    padding: 1rem 0.7rem 1.2rem;
    font-size: 0.78rem;
  }

  .flood__question {
    padding: 2.4rem 1rem 2.6rem;
  }

  .fq-text {
    font-size: clamp(1.05rem, 4.6vw, 1.35rem);
  }

  .fq-text :deep(br) {
    display: none;
  }

  .fq-stance {
    font-size: 0.76rem;
    line-height: 1.85;
  }

  .enter-btn {
    padding: 0.6rem 1.5rem;
    letter-spacing: 0.2em;
    text-indent: 0.2em;
  }
}

@media (prefers-reduced-motion: reduce) {
  .flood::before,
  .flood__warning,
  .hot-tag,
  .fq-mark,
  .enter-btn,
  .flood__question {
    animation: none;
  }

  .flood--full .flood__tags {
    transition: none;
  }
}

html[data-motion="reduced"] .flood::before,
html[data-motion="reduced"] .flood__warning,
html[data-motion="reduced"] .hot-tag,
html[data-motion="reduced"] .fq-mark,
html[data-motion="reduced"] .enter-btn,
html[data-motion="reduced"] .flood__question,
html[data-motion="static"] .flood::before,
html[data-motion="static"] .flood__warning,
html[data-motion="static"] .hot-tag,
html[data-motion="static"] .fq-mark,
html[data-motion="static"] .enter-btn,
html[data-motion="static"] .flood__question {
  animation: none;
}
</style>
