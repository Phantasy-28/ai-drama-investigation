<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { BOOT } from '@/data/boot.js'
import CoverRichText from './CoverRichText.vue'

/**
 * CrtGenerator —— 开屏 CRT 生成器。
 * 逻辑逐行复刻 _analysis/js/script-2.js 1–330：
 * 打字机 → 关键词 / 模板 → 进度日志 → 四拍结果 → 同源剧目 → 闸门 → 再生成。
 *
 * 所有 setTimeout / setInterval 都在 onBeforeUnmount 与重新生成时清理。
 * instant（reduced / static）模式不跑打字机与假进度，直接给最终结果。
 */
const props = defineProps({
  instant: {
    type: Boolean,
    default: false,
  },
  flash: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['gate'])

const crt = BOOT.crt
const generator = BOOT.generator

const phase = ref('idle') // idle | generating | result
const typeDone = ref(false)
const typing = ref(false)
const typedCount = ref(0)

const selectedKw = ref(null)
const selectedTpl = ref(null)

const progress = ref(0)
const logText = ref('')

const titleVisible = ref(false)
const resultTitle = ref('')
const metaVisible = ref(false)
const resultMeta = ref('')
const scanVisible = ref(false)
const scanText = ref(generator.scanStart)
const kinVisible = ref(false)
const kinHeadVisible = ref(false)
const kinNames = ref([])
const kinNamesAll = ref([])
const kinFootVisible = ref(false)
const gateVisible = ref(false)
const againVisible = ref(false)
const floodTags = ref([])

const outputRef = ref(null)
const generateRef = ref(null)

const typedText = computed(() => crt.typeText.slice(0, typedCount.value))
const typedLines = computed(() => typedText.value.split('\n'))
const formVisible = computed(() => typeDone.value && phase.value === 'idle')
const isTall = computed(() => phase.value !== 'idle')
const ready = computed(() => Boolean(selectedKw.value && selectedTpl.value))
const hint = computed(() => {
  if (!ready.value) return crt.hintIdle
  return crt.hintReady.replace('{kw}', selectedKw.value).replace('{tpl}', selectedTpl.value)
})
const progressValue = computed(() => Math.round(progress.value))

let disposed = false
let typeTimer = 0
let genTimer = 0
const resultTimers = new Set()

function later(fn, ms) {
  const id = window.setTimeout(() => {
    resultTimers.delete(id)
    if (!disposed) fn()
  }, ms)
  resultTimers.add(id)
  return id
}

function clearResultTimers() {
  for (const id of resultTimers) window.clearTimeout(id)
  resultTimers.clear()
  if (genTimer) {
    window.clearInterval(genTimer)
    genTimer = 0
  }
}

function clearTypeTimer() {
  if (!typeTimer) return
  window.clearTimeout(typeTimer)
  typeTimer = 0
}

function finishTyping() {
  clearTypeTimer()
  typedCount.value = crt.typeText.length
  typeDone.value = true
  typing.value = false
}

function startTyping() {
  clearTypeTimer()
  typedCount.value = 0
  typeDone.value = false
  typing.value = true

  let index = 0
  const step = () => {
    if (disposed) return
    if (index <= crt.typeText.length) {
      typedCount.value = index
      index += 1
      typeTimer = window.setTimeout(step, 85)
      return
    }
    typeTimer = window.setTimeout(() => {
      typeTimer = 0
      if (disposed) return
      typeDone.value = true
      typing.value = false
    }, 420)
  }

  step()
}

function resetResult() {
  titleVisible.value = false
  resultTitle.value = ''
  metaVisible.value = false
  resultMeta.value = ''
  scanVisible.value = false
  scanText.value = generator.scanStart
  kinVisible.value = false
  kinHeadVisible.value = false
  kinNames.value = []
  kinNamesAll.value = []
  kinFootVisible.value = false
  gateVisible.value = false
  againVisible.value = false
  floodTags.value = []
}

function focusOutput() {
  nextTick(() => {
    if (!disposed) outputRef.value?.focus({ preventScroll: true })
  })
}

function selectKw(keyword) {
  if (phase.value !== 'idle') return
  selectedKw.value = keyword
}

function selectTpl(template) {
  if (phase.value !== 'idle') return
  selectedTpl.value = template
}

function flushResult() {
  metaVisible.value = true
  scanVisible.value = false
  kinVisible.value = true
  kinHeadVisible.value = true
  kinNames.value = kinNamesAll.value.slice()
  kinFootVisible.value = true
  gateVisible.value = true
  againVisible.value = true
}

function revealKin(index) {
  if (index >= kinNamesAll.value.length) {
    later(() => {
      kinFootVisible.value = true
    }, 560)
    later(() => {
      gateVisible.value = true
      againVisible.value = true
    }, 1400)
    return
  }

  kinNames.value.push(kinNamesAll.value[index])
  later(() => revealKin(index + 1), 320)
}

function showResult(fast = false) {
  if (!selectedKw.value || !selectedTpl.value) return

  const templateIndex = crt.tpl.indexOf(selectedTpl.value)
  const keywordIndex = crt.kw.indexOf(selectedKw.value)
  const index = ((templateIndex * 6 + keywordIndex * 7) % crt.realPool.length + crt.realPool.length) % crt.realPool.length
  const resultName = crt.realPool[index]

  kinNamesAll.value = Array.from({ length: generator.kinCount }, (_, step) => {
    const kinIndex = (index + step + 1) % crt.realPool.length
    return crt.realPool[kinIndex]
  })

  floodTags.value = Array.from({ length: generator.kinCount + 1 }, (_, step) => {
    const tagIndex = (index + step) % crt.realPool.length
    return generator.floodTagTemplate.replace('{name}', crt.realPool[tagIndex])
  })

  resultTitle.value = generator.titleTemplate.replace('{name}', resultName)
  resultMeta.value = generator.metaTemplate
    .replace('{kw}', selectedKw.value)
    .replace('{tpl}', selectedTpl.value)

  phase.value = 'result'
  progress.value = 100
  titleVisible.value = true

  if (fast) {
    flushResult()
    return
  }

  later(() => {
    metaVisible.value = true
  }, 900)

  later(() => {
    scanText.value = generator.scanStart
    scanVisible.value = true
  }, 2000)

  later(() => {
    scanText.value = generator.scanHit
  }, 3100)

  later(() => {
    scanVisible.value = false
    kinVisible.value = true
    kinHeadVisible.value = true
    revealKin(0)
  }, 4200)
}

function generate() {
  if (!ready.value || phase.value === 'generating') return

  clearResultTimers()
  resetResult()
  phase.value = 'generating'
  progress.value = 0
  logText.value = ''
  focusOutput()

  if (props.instant) {
    progress.value = 100
    logText.value = `${generator.logs.join('\n')}\n`
    showResult(true)
    return
  }

  let percent = 0
  let logIndex = 0

  genTimer = window.setInterval(() => {
    percent += Math.random() * 9 + 4
    if (percent > 100) percent = 100
    progress.value = percent

    const needed = Math.floor(percent / 20)
    while (logIndex < needed && logIndex < generator.logs.length) {
      logIndex += 1
      logText.value = `${generator.logs.slice(0, logIndex).join('\n')}\n`
    }

    if (percent >= 100) {
      window.clearInterval(genTimer)
      genTimer = 0
      later(() => showResult(false), 320)
    }
  }, 130)
}

function regenerate() {
  clearResultTimers()
  resetResult()
  phase.value = 'idle'
  progress.value = 0
  logText.value = ''

  nextTick(() => {
    if (!disposed) generateRef.value?.focus({ preventScroll: true })
  })
}

function handleGate() {
  if (!gateVisible.value) return
  gateVisible.value = false
  againVisible.value = false
  focusOutput()
  emit('gate', floodTags.value.slice())
}

watch(
  () => props.instant,
  (instant) => {
    if (!instant) return
    finishTyping()
    if (phase.value === 'generating') {
      clearResultTimers()
      showResult(true)
    } else if (phase.value === 'result') {
      clearResultTimers()
      flushResult()
    }
  },
)

onMounted(() => {
  if (props.instant) {
    finishTyping()
    // 静态 / reduced：直接呈现一次生成完成的结果，不跑打字机与假进度。
    if (crt.kw?.length && crt.tpl?.length) {
      selectKw(crt.kw[0])
      selectTpl(crt.tpl[0])
      showResult(true)
    }
    return
  }
  startTyping()
})

onBeforeUnmount(() => {
  disposed = true
  clearTypeTimer()
  clearResultTimers()
})
</script>

<template>
  <div
    class="crt"
    :class="{ 'is-flashing': props.flash }"
    role="group"
    aria-label="AI 短剧生成器 · 取证复现演示"
  >
    <div class="crt-screen" :class="{ 'is-tall': isTall }">
      <p class="crt-exhibit">
        <span class="crt-exhibit__dot" aria-hidden="true"></span>
        <span>{{ crt.exhibitPrefix }}<b>{{ crt.exhibitStrong }}</b></span>
      </p>

      <div class="crt-topline">
        <span>{{ crt.topline[0] }}</span>
        <span>{{ crt.topline[1] }}</span>
      </div>

      <p class="sr-only">{{ crt.typeText }}</p>
      <div class="typewriter" aria-hidden="true">
        <template v-for="(line, index) in typedLines" :key="index">
          <br v-if="index > 0" />
          <span>{{ line }}</span>
        </template>
        <span v-if="typing" class="typewriter__caret"></span>
      </div>

      <div v-if="formVisible" class="generator">
        <p :id="'crt-step-kw'" class="gen-step">
          <span class="gen-step__no">{{ crt.steps[0].no }}</span>{{ crt.steps[0].label }}
        </p>
        <div class="chip-row" role="group" aria-labelledby="crt-step-kw">
          <button
            v-for="keyword in crt.kw"
            :key="keyword"
            type="button"
            class="chip"
            :class="{ 'is-on': selectedKw === keyword }"
            :aria-pressed="selectedKw === keyword"
            @click="selectKw(keyword)"
          >
            {{ keyword }}
          </button>
        </div>

        <p :id="'crt-step-tpl'" class="gen-step">
          <span class="gen-step__no">{{ crt.steps[1].no }}</span>{{ crt.steps[1].label }}
        </p>
        <div class="chip-row" role="group" aria-labelledby="crt-step-tpl">
          <button
            v-for="template in crt.tpl"
            :key="template"
            type="button"
            class="chip"
            :class="{ 'is-on': selectedTpl === template }"
            :aria-pressed="selectedTpl === template"
            @click="selectTpl(template)"
          >
            {{ template }}
          </button>
        </div>

        <button
          ref="generateRef"
          type="button"
          class="gen-btn"
          :disabled="!ready"
          @click="generate"
        >
          {{ crt.generate }}
        </button>
        <p class="gen-hint" aria-live="polite">{{ hint }}</p>
      </div>

      <div
        v-if="phase !== 'idle'"
        ref="outputRef"
        class="gen-output"
        tabindex="-1"
      >
        <template v-if="phase === 'generating'">
          <div
            class="gen-progress"
            role="progressbar"
            aria-label="生成进度"
            aria-valuemin="0"
            aria-valuemax="100"
            :aria-valuenow="progressValue"
            :aria-valuetext="`${progressValue}%`"
          >
            <div class="gen-progress__bar" :style="{ width: `${progress}%` }"></div>
          </div>
          <div class="gen-log" role="log" aria-live="polite">{{ logText }}</div>
        </template>

        <template v-if="phase === 'result'">
          <p v-if="titleVisible" class="gen-title" aria-live="polite">{{ resultTitle }}</p>
          <CoverRichText v-if="metaVisible" class="gen-meta" :html="resultMeta" />

          <p v-if="scanVisible" class="gen-scan" role="status">
            <span class="gen-scan__dot" aria-hidden="true"></span>
            <span>{{ scanText }}</span>
          </p>

          <div v-if="kinVisible" class="gen-kin">
            <p v-if="kinHeadVisible" class="kin-head">{{ generator.kinHead }}</p>
            <ul v-if="kinNames.length" class="kin-list">
              <li
                v-for="(name, index) in kinNames"
                :key="`${name}-${index}`"
                class="kin-item"
              >
                {{ generator.kinTemplate.replace('{name}', name) }}
              </li>
            </ul>
            <CoverRichText v-if="kinFootVisible" class="kin-foot" :html="generator.kinFootHtml" />

            <div v-if="gateVisible" class="kin-gate">
              <button type="button" class="gate-btn" @click="handleGate">
                {{ generator.floodGate }}
              </button>
            </div>
          </div>

          <button
            v-if="againVisible"
            type="button"
            class="gen-again"
            @click="regenerate"
          >
            {{ generator.againAfterResult }}
          </button>
        </template>
      </div>
    </div>
    <div class="crt-base" aria-hidden="true"></div>
  </div>
</template>

<style scoped>
.crt {
  width: min(100%, 42.5rem);
  margin-inline: auto;
}

.crt-screen {
  /* 琥珀暗房 CRT：颜色全部来自双主题 token，暗屏在两套主题下都成立。 */
  --crt-bg: var(--crt-panel-bg, #090704);
  --crt-ink: var(--crt-panel-ink, #f4ead4);
  --crt-dim: var(--crt-panel-dim, #bfb090);
  --crt-accent: var(--crt-panel-accent, #e8b64c);
  --crt-alert: var(--crt-panel-alert, #d0523b);
  --crt-gold: var(--crt-panel-gold, #c9a15a);
  --crt-on: var(--crt-on-accent, #1a1206);

  position: relative;
  width: 100%;
  min-height: 20.5rem;
  padding: clamp(1rem, 2.6vw, 1.75rem);
  border: clamp(6px, 0.8vw, 10px) solid color-mix(in srgb, var(--ink-dim) 34%, var(--bg));
  border-radius: var(--radius-panel);
  background:
    radial-gradient(ellipse at 50% -20%, rgba(255, 255, 255, 0.055), transparent 56%),
    var(--crt-bg);
  box-shadow:
    inset 0 0 64px rgba(0, 0, 0, 0.55),
    0 0 0 2px var(--line),
    0 18px 42px -18px var(--shadow-color);
  color: var(--crt-ink);
  font-family: var(--font-mono);
  text-align: left;
  overflow: hidden;
  transition: min-height var(--duration-base) var(--ease-out);
}

.crt-screen::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 2;
  background: radial-gradient(ellipse at 50% -24%, rgba(255, 255, 255, 0.07), transparent 56%);
  pointer-events: none;
}

.crt-screen::after {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 2;
  background: repeating-linear-gradient(
    0deg,
    rgba(0, 0, 0, 0.16) 0 2px,
    transparent 2px 4px
  );
  pointer-events: none;
}

.crt-screen > * {
  position: relative;
  /* 内容压在扫描线 / 弧面反光之上，避免文字被再次压暗。 */
  z-index: 3;
}

.crt-screen :focus-visible {
  outline-color: var(--crt-accent);
}

.crt-exhibit {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.95rem;
  padding: 0.42rem 0.7rem;
  border: 1px dashed color-mix(in srgb, var(--crt-gold) 52%, transparent);
  border-radius: var(--radius-tag);
  background: color-mix(in srgb, var(--crt-gold) 8%, transparent);
  color: color-mix(in srgb, var(--crt-gold) 82%, var(--crt-ink));
  font-size: 0.64rem;
  letter-spacing: 0.05em;
  line-height: 1.6;
}

.crt-exhibit__dot {
  flex: 0 0 auto;
  width: 0.4rem;
  height: 0.4rem;
  border-radius: 50%;
  background: var(--crt-alert);
  box-shadow: 0 0 0.5rem color-mix(in srgb, var(--crt-alert) 85%, transparent);
  animation: crt-pulse 1.6s ease-in-out infinite;
}

.crt-exhibit b {
  color: var(--crt-gold);
}

.crt-topline {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 0.35rem 1rem;
  margin-bottom: 0.9rem;
  color: var(--crt-dim);
  font-size: 0.68rem;
  letter-spacing: 0.08em;
  line-height: 1.5;
}

.typewriter {
  min-height: 3.6rem;
  color: var(--crt-ink);
  font-size: clamp(0.94rem, 1.5vw, 1.08rem);
  line-height: 2;
  letter-spacing: 0.03em;
  white-space: pre-wrap;
}

.typewriter__caret {
  display: inline-block;
  width: 0.5em;
  height: 1.05em;
  margin-left: 0.12em;
  background: var(--crt-gold);
  vertical-align: -0.14em;
  animation: crt-blink 1s steps(1) infinite;
}

.generator {
  margin-top: 0.9rem;
  animation: crt-fade-up 0.9s ease both;
}

.gen-step {
  display: flex;
  align-items: baseline;
  gap: 0.38rem;
  margin: 0.85rem 0 0.5rem;
  color: var(--crt-dim);
  font-size: 0.77rem;
  letter-spacing: 0.12em;
  line-height: 1.5;
}

.gen-step__no {
  color: var(--crt-gold);
  font-size: 0.66rem;
  letter-spacing: 0.08em;
}

.chip-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.chip {
  min-height: 2.05rem;
  padding: 0.28rem 0.8rem;
  border: 1px solid color-mix(in srgb, var(--crt-accent) 72%, transparent);
  border-radius: var(--radius-tag);
  background: color-mix(in srgb, var(--crt-accent) 14%, var(--crt-bg));
  color: var(--crt-ink);
  font-family: var(--font-mono);
  font-size: 0.8rem;
  font-weight: 500;
  line-height: 1.4;
  transition:
    color var(--duration-fast) var(--ease-out),
    background-color var(--duration-fast) var(--ease-out),
    border-color var(--duration-fast) var(--ease-out);
}

.chip:hover {
  border-color: var(--crt-accent);
  background: color-mix(in srgb, var(--crt-accent) 26%, var(--crt-bg));
}

.chip.is-on {
  border-color: var(--crt-accent);
  background: var(--crt-accent);
  color: var(--crt-on);
  font-weight: 700;
}

/* 基础形态只给圆角/配色；hover 横线纹理与抬升由 interactions.css 统一负责。 */
.gen-btn {
  margin-top: 1rem;
  padding: 0.55rem 2rem;
  border: 1px solid color-mix(in srgb, var(--crt-accent) 55%, #ffffff);
  border-radius: var(--radius-button);
  background: var(--crt-accent);
  color: var(--crt-on);
  font-family: var(--font-mono);
  font-size: 0.88rem;
  font-weight: 700;
  letter-spacing: 0.28em;
  text-indent: 0.28em;
  box-shadow: 0 0 1.1rem color-mix(in srgb, var(--crt-accent) 22%, transparent);
}

.gen-btn:disabled {
  opacity: 0.28;
}

.gen-hint {
  margin-top: 0.55rem;
  color: var(--crt-dim);
  font-size: 0.77rem;
  line-height: 1.8;
}

.gen-output:focus {
  outline: none;
}

.gen-progress {
  height: 0.5rem;
  margin: 1.1rem 0 0.85rem;
  border: 1px solid color-mix(in srgb, var(--crt-gold) 40%, transparent);
  border-radius: var(--radius-pill);
  background: var(--crt-bg);
  overflow: hidden;
}

.gen-progress__bar {
  width: 0;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, var(--crt-accent), var(--crt-gold));
  transition: width 0.28s linear;
}

.gen-log {
  min-height: 5.5rem;
  color: var(--crt-dim);
  font-size: 0.8rem;
  line-height: 1.9;
  white-space: pre-wrap;
}

.gen-title {
  margin: 0.65rem 0 0.35rem;
  color: var(--crt-ink);
  font-family: var(--font-serif);
  font-size: clamp(1.3rem, 4.8vw, 2rem);
  font-weight: 600;
  line-height: 1.35;
  overflow-wrap: anywhere;
  text-shadow: 0 0 1.4rem color-mix(in srgb, var(--crt-accent) 26%, transparent);
  animation: crt-fade-up 0.9s ease both;
}

.gen-meta {
  display: block;
  color: var(--crt-dim);
  font-size: 0.8rem;
  line-height: 2;
  animation: crt-fade-up 0.9s ease both;
}

.gen-meta :deep(b),
.kin-foot :deep(b) {
  color: var(--crt-gold);
}

.gen-scan {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  margin-top: 0.9rem;
  color: var(--crt-dim);
  font-size: 0.8rem;
  letter-spacing: 0.06em;
  line-height: 1.7;
  animation: crt-fade-up 0.6s ease both;
}

.gen-scan__dot {
  flex: 0 0 auto;
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 50%;
  background: var(--crt-accent);
  box-shadow: 0 0 0.6rem color-mix(in srgb, var(--crt-accent) 80%, transparent);
  animation: crt-blink 0.8s steps(2, end) infinite;
}

.gen-kin {
  margin-top: 0.95rem;
  padding-top: 0.75rem;
  border-top: 1px dashed color-mix(in srgb, var(--crt-gold) 38%, transparent);
  animation: crt-fade-up 0.6s ease both;
}

.kin-head {
  margin-bottom: 0.6rem;
  color: var(--crt-dim);
  font-size: 0.78rem;
  letter-spacing: 0.1em;
  line-height: 1.7;
}

.kin-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin-bottom: 0.65rem;
}

.kin-item {
  padding: 0.1rem 0.55rem;
  border: 1px solid color-mix(in srgb, var(--crt-gold) 42%, transparent);
  border-radius: var(--radius-tag);
  background: color-mix(in srgb, var(--crt-gold) 7%, transparent);
  color: var(--crt-ink);
  font-family: var(--font-serif);
  font-size: 0.82rem;
  line-height: 1.9;
  white-space: nowrap;
  animation: crt-fade-up 0.55s ease both;
}

.kin-foot {
  display: block;
  color: var(--crt-dim);
  font-size: 0.8rem;
  line-height: 2;
}

.kin-gate {
  margin-top: 0.95rem;
  text-align: center;
  animation: crt-fade-up 0.6s ease both;
}

.gate-btn {
  padding: 0.58rem 1.4rem;
  border: 1px solid var(--crt-alert);
  border-radius: var(--radius-button);
  background: transparent;
  color: var(--crt-alert);
  font-family: var(--font-serif);
  font-size: 0.88rem;
  letter-spacing: 0.12em;
  line-height: 1.5;
  transition:
    background-color var(--duration-fast) var(--ease-out),
    color var(--duration-fast) var(--ease-out);
}

.gate-btn:hover {
  background: var(--crt-alert);
  color: var(--crt-bg);
}

.gen-again {
  margin-top: 0.8rem;
  padding: 0.38rem 1.1rem;
  border: 1px solid color-mix(in srgb, var(--crt-dim) 55%, transparent);
  border-radius: var(--radius-button);
  background: transparent;
  color: var(--crt-dim);
  font-family: var(--font-mono);
  font-size: 0.78rem;
  line-height: 1.5;
  transition:
    color var(--duration-fast) var(--ease-out),
    border-color var(--duration-fast) var(--ease-out);
}

.gen-again:hover {
  border-color: var(--crt-accent);
  color: var(--crt-accent);
}

.crt-base {
  width: 6.5rem;
  height: 0.8rem;
  margin: 0 auto;
  border-radius: 0 0 0.55rem 0.55rem;
  background: color-mix(in srgb, var(--ink-dim) 26%, var(--bg));
  box-shadow: 0 0.7rem 1.6rem -0.7rem var(--shadow-color);
}

.crt.is-flashing .crt-screen {
  animation: crt-flash 0.5s steps(2, end) 3;
}

@keyframes crt-flicker {
  0%,
  100% {
    opacity: 1;
  }
  93% {
    opacity: 0.84;
  }
  96% {
    opacity: 0.92;
  }
}

@keyframes crt-flash {
  0%,
  100% {
    filter: brightness(1);
  }
  50% {
    filter: brightness(2.4);
  }
}

@keyframes crt-blink {
  50% {
    opacity: 0;
  }
}

@keyframes crt-pulse {
  50% {
    opacity: 0.35;
    transform: scale(0.78);
  }
}

@keyframes crt-fade-up {
  from {
    transform: translateY(0.6rem);
  }
  to {
    transform: none;
  }
}

@media (max-width: 720px) {
  .crt-screen {
    min-height: 18rem;
    padding: 0.95rem;
    border-width: 6px;
    border-radius: var(--radius-lg);
  }

  .crt-exhibit {
    font-size: 0.58rem;
    padding: 0.35rem 0.5rem;
  }

  .crt-topline {
    font-size: 0.6rem;
    margin-bottom: 0.7rem;
  }

  .typewriter {
    min-height: 3rem;
    font-size: 0.92rem;
  }

  .gen-step {
    margin-top: 0.7rem;
    font-size: 0.72rem;
  }

  .chip {
    min-height: 2rem;
    padding: 0.24rem 0.66rem;
    font-size: 0.76rem;
  }

  .kin-item {
    font-size: 0.76rem;
  }

  .gen-title {
    font-size: clamp(1.25rem, 6vw, 1.65rem);
  }
}

@media (prefers-reduced-motion: reduce) {
  .crt-exhibit__dot,
  .typewriter__caret,
  .gen-scan__dot,
  .crt.is-flashing .crt-screen {
    animation: none;
  }

  .generator,
  .gen-title,
  .gen-meta,
  .gen-scan,
  .gen-kin,
  .kin-item,
  .kin-gate {
    animation: none;
  }

  .gen-progress__bar {
    transition: none;
  }
}

html[data-motion="reduced"] .crt-exhibit__dot,
html[data-motion="reduced"] .typewriter__caret,
html[data-motion="reduced"] .gen-scan__dot,
html[data-motion="static"] .crt-exhibit__dot,
html[data-motion="static"] .typewriter__caret,
html[data-motion="static"] .gen-scan__dot {
  animation: none;
}

@media (max-height: 780px) and (min-width: 900px) {
  .crt-screen {
    min-height: 17rem;
  }

  .typewriter {
    min-height: 2.8rem;
  }
}
</style>
