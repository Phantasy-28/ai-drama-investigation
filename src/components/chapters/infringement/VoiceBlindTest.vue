<script setup>
/**
 * 证物 1-3 · 声音盲测（证物袋 · 双音轨对照）
 *
 * 数据：src/data/voice.js；音频：src/assets/media.js 的 voice.a / voice.b。
 * 交互沿用原页面：点击 A/B 即揭晓结果与鉴定注记；允许重听、改选，但 complete 只发一次。
 * 内容不依赖外层容器：active=false 或 reduced/static（HUB 静态降级仍传 active=true）
 * 时也完整渲染，只是不播放入场时间线。
 */
import {
  computed,
  nextTick,
  onBeforeUnmount,
  reactive,
  ref,
  useId,
  watch,
} from 'vue'
import { media } from '@/assets/media.js'
import { VOICE_ANSWER, VOICE_COPY, VOICE_TRACKS } from '@/data/voice.js'
import { useActReveal } from '@/composables/useActReveal.js'
import { useReducedMotion } from '@/composables/useReducedMotion.js'

const props = defineProps({
  active: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['complete'])

const copy = VOICE_COPY
const tracks = VOICE_TRACKS
const answer = VOICE_ANSWER
const titleId = `${useId()}-title`
const guessLabelId = `${useId()}-guess`

const { isReducedMotion } = useReducedMotion()

const root = ref(null)
const resultRef = ref(null)
const guess = ref(null)
const resultVisible = ref(false)
const playingId = ref(null)
const ended = reactive(new Set())
const failed = reactive(new Set())

let completeSent = false
let disposed = false

const audioFailed = computed(() => failed.size > 0)
const isRight = computed(() => guess.value != null && guess.value === answer)
const resultPrefix = computed(() => {
  if (guess.value == null) return ''
  return isRight.value ? copy.resultRight : copy.resultWrong
})

/* 富文本白名单：voice.js 只含 <b>，这里仍按契约清洗。 */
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

const prompt2Html = sanitizeRichText(copy.prompt2Html || copy.prompt2)

/* ---------------- 音频 ---------------- */

const audioEls = new Map()

function bindAudio(id, element) {
  if (element) audioEls.set(id, element)
  else audioEls.delete(id)
}

function audioSource(track) {
  const key = String(track.audioKey || '').replace(/^voice-/, '')
  return media.voice?.[key]?.mp3 || ''
}

function trackButtonLabel(track) {
  if (failed.has(track.id)) return track.play
  if (playingId.value === track.id) return track.pause
  if (ended.has(track.id)) return track.replay
  return track.play
}

function identityLabel(track) {
  // 揭晓标签取自原页面 .v-real / .v-ai 的可见文案，不是新写。
  return track.id === answer ? '演员原声' : 'AI 语音克隆'
}

function pauseAll(reset = true) {
  audioEls.forEach((element) => {
    try {
      element.pause()
      if (reset) element.currentTime = 0
    } catch (error) {
      /* 媒体尚未就绪时忽略 */
    }
  })
  playingId.value = null
}

function markFailed(id) {
  failed.add(id)
  if (playingId.value === id) playingId.value = null
  const element = audioEls.get(id)
  if (element) {
    try {
      element.pause()
    } catch (error) {
      /* 忽略 */
    }
  }
}

function togglePlay(track) {
  const element = audioEls.get(track.id)
  if (!element || failed.has(track.id)) return

  const isCurrent = playingId.value === track.id && !element.paused
  if (isCurrent) {
    try {
      element.pause()
      element.currentTime = 0
    } catch (error) {
      /* 忽略 */
    }
    ended.delete(track.id)
    playingId.value = null
    return
  }

  // 同时只播一条：先停掉另一条，并回到起点。
  audioEls.forEach((other, id) => {
    if (id === track.id) return
    if (other.paused) return
    try {
      other.pause()
      other.currentTime = 0
    } catch (error) {
      /* 忽略 */
    }
  })

  playingId.value = null
  try {
    if (element.ended) element.currentTime = 0
    const started = element.play()
    if (started && typeof started.catch === 'function') {
      started.catch((error) => {
        if (error && error.name === 'AbortError') return
        // 播放失败按降级处理：不新写提示，复用鉴定注记。
        markFailed(track.id)
      })
    }
  } catch (error) {
    markFailed(track.id)
  }
}

function onAudioPlay(id) {
  const previous = playingId.value
  if (previous && previous !== id) {
    const element = audioEls.get(previous)
    if (element) {
      try {
        element.pause()
      } catch (error) {
        /* 忽略 */
      }
    }
  }
  playingId.value = id
  ended.delete(id)
}

function onAudioPause(id) {
  if (playingId.value === id) playingId.value = null
}

function onAudioEnded(id) {
  if (playingId.value === id) playingId.value = null
  ended.add(id)
}

function onAudioError(id) {
  markFailed(id)
}

/* ---------------- 判定 ---------------- */

function selectGuess(id) {
  guess.value = id
  if (resultVisible.value) return

  resultVisible.value = true
  if (completeSent) return
  completeSent = true
  nextTick(() => {
    if (disposed) return
    // 子幕由父级在 complete 后自动收束：把结果滚进视野，避免手机上只看到选择区。
    if (resultRef.value) {
      try {
        resultRef.value.scrollIntoView({
          behavior: isReducedMotion.value ? 'auto' : 'smooth',
          block: 'nearest',
        })
      } catch (error) {
        /* 不支持 scrollIntoView options 时忽略 */
      }
    }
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
    .from(q('.vt-head'), { y: 18, autoAlpha: 0, duration: 0.55 })
    .from(q('.vt-bag'), { y: 24, autoAlpha: 0, duration: 0.65 }, '-=0.3')
    .from(q('.vt-prompt'), { y: 10, autoAlpha: 0, duration: 0.4, stagger: 0.07 }, '-=0.4')
    .from(q('.vt-track'), { y: 16, autoAlpha: 0, duration: 0.45, stagger: 0.1 }, '-=0.25')
    .from(q('.vt-guess'), { y: 10, autoAlpha: 0, duration: 0.4 }, '-=0.2')

  entrance = timeline
  resetEntrance = () => {
    timeline.pause()
    gsap.set(q('.vt-head, .vt-bag, .vt-prompt, .vt-track, .vt-guess'), {
      clearProps: 'all',
    })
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
    resetEntrance?.()
    pauseAll(true)
    ended.clear()
  },
)

onBeforeUnmount(() => {
  disposed = true
  pauseAll(false)
  audioEls.clear()
})
</script>

<template>
  <section
    ref="root"
    class="vt"
    :class="{ 'is-active': active }"
    :aria-labelledby="titleId"
  >
    <header class="vt-head">
      <h3 :id="titleId" class="vt-title">{{ copy.evidenceTitle }}</h3>
    </header>

    <div class="vt-bag">
      <p class="vt-stamp">{{ copy.stamp }}</p>

      <div class="vt-copy">
        <p class="vt-prompt">{{ copy.prompt1 }}</p>
        <p class="vt-prompt vt-ask" v-html="prompt2Html"></p>
        <p class="vt-prompt">{{ copy.prompt3 }}</p>
      </div>

      <div class="vt-tracks">
        <div
          v-for="track in tracks"
          :key="track.id"
          class="vt-track"
          :class="{
            'is-playing': playingId === track.id,
            'is-ended': ended.has(track.id),
            'is-picked': guess === track.id,
            'is-revealed': resultVisible,
            'is-real': resultVisible && track.id === answer,
            'is-fake': resultVisible && track.id !== answer,
            'is-failed': failed.has(track.id),
          }"
        >
          <div class="vt-track-top">
            <span class="vt-no" aria-hidden="true">{{ track.label }}</span>
            <span class="vt-wave" aria-hidden="true">
              <i v-for="bar in 12" :key="bar"></i>
            </span>
            <button
              class="vt-play"
              type="button"
              :disabled="failed.has(track.id)"
              :aria-label="`音轨 ${track.label} ${trackButtonLabel(track)}`"
              @click="togglePlay(track)"
            >
              {{ trackButtonLabel(track) }}
            </button>
            <span class="vt-dur">{{ track.duration }}</span>
          </div>

          <audio
            :ref="(element) => bindAudio(track.id, element)"
            class="vt-audio"
            :src="audioSource(track)"
            preload="metadata"
            aria-hidden="true"
            tabindex="-1"
            @play="onAudioPlay(track.id)"
            @pause="onAudioPause(track.id)"
            @ended="onAudioEnded(track.id)"
            @error="onAudioError(track.id)"
          ></audio>

          <span v-if="resultVisible" class="vt-tag">{{ identityLabel(track) }}</span>
        </div>
      </div>

      <p v-if="audioFailed && !resultVisible" class="vt-note vt-note--fallback" role="status">
        {{ copy.note }}
      </p>

      <div class="vt-guess">
        <span :id="guessLabelId" class="vt-guess-label">{{ copy.guessLabel }}</span>
        <div class="vt-guess-btns" role="group" :aria-labelledby="guessLabelId">
          <button
            v-for="track in tracks"
            :key="`guess-${track.id}`"
            class="vt-guess-btn"
            :class="{ 'is-on': guess === track.id }"
            type="button"
            :aria-pressed="guess === track.id"
            @click="selectGuess(track.id)"
          >
            {{ track.label }}
          </button>
        </div>
      </div>

      <div v-if="resultVisible" ref="resultRef" class="vt-result" role="status" aria-live="polite">
        <p class="vt-result-line" :class="isRight ? 'is-right' : 'is-wrong'">
          <strong>{{ resultPrefix }}</strong>{{ copy.resultShared }}
        </p>
        <p class="vt-note">{{ copy.note }}</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.vt {
  --vt-wine: color-mix(in srgb, var(--alert) 62%, var(--ink));
  --vt-wine-deep: color-mix(in srgb, var(--alert) 78%, #120806);
  --vt-cream: #fbf6ea;
  --vt-dim-strong: color-mix(in srgb, var(--ink-dim) 78%, var(--ink));
  position: relative;
  width: 100%;
  max-width: 62rem;
  margin-inline: auto;
  color: var(--ink);
  font-family: var(--font-serif);
}

.vt *,
.vt *::before,
.vt *::after {
  box-sizing: border-box;
}

/* ---------- 标题 ---------- */

.vt-head {
  padding-left: clamp(0.75rem, 2vw, 1.15rem);
  border-left: 2px solid var(--gold);
}

.vt-title {
  max-width: 100%;
  color: var(--ink);
  font-size: clamp(1.05rem, 0.98rem + 0.5vw, 1.35rem);
  font-weight: 600;
  line-height: 1.55;
  letter-spacing: 0.01em;
  text-wrap: balance;
  overflow-wrap: anywhere;
}

/* ---------- 证物袋 ---------- */

.vt-bag {
  position: relative;
  margin-top: clamp(2.25rem, 4vw, 3.25rem);
  padding:
    clamp(2rem, 3.4vw, 2.9rem)
    clamp(1rem, 0.6rem + 2.4vw, 2.6rem)
    clamp(2.6rem, 4vw, 3.2rem);
  border: 2px dashed color-mix(in srgb, var(--alert) 46%, transparent);
  border-radius: 3px;
  background:
    linear-gradient(
      158deg,
      color-mix(in srgb, var(--paper) 96%, var(--accent) 4%) 0%,
      var(--paper) 48%,
      color-mix(in srgb, var(--paper) 92%, var(--bg) 8%) 100%
    );
  box-shadow: var(--shadow-2), inset 0 0 0 1px color-mix(in srgb, var(--ink) 4%, transparent);
}

.vt-bag::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  background:
    linear-gradient(
      118deg,
      transparent 0 34%,
      color-mix(in srgb, var(--ink) 4%, transparent) 34% 42%,
      transparent 42% 100%
    );
}

.vt-bag::after {
  content: "";
  position: absolute;
  right: clamp(1rem, 2.4vw, 2.2rem);
  bottom: 0.85rem;
  width: 5.4rem;
  height: 1.15rem;
  opacity: 0.24;
  pointer-events: none;
  background: repeating-linear-gradient(
    90deg,
    var(--ink) 0 2px,
    transparent 2px 4px,
    var(--ink) 4px 7px,
    transparent 7px 9px,
    var(--ink) 9px 10px,
    transparent 10px 14px
  );
}

.vt-stamp {
  position: absolute;
  top: 0;
  left: 50%;
  z-index: 2;
  width: max-content;
  max-width: calc(100% - 1rem);
  padding: 0.38rem 1rem;
  border: 1px solid color-mix(in srgb, var(--gold) 62%, transparent);
  background: var(--vt-wine-deep);
  color: var(--vt-cream);
  box-shadow: 0 10px 24px -18px #000;
  font-family: var(--font-mono);
  font-size: clamp(0.68rem, 0.64rem + 0.25vw, 0.84rem);
  font-weight: 700;
  letter-spacing: 0.2em;
  line-height: 1.45;
  text-align: center;
  transform: translate(-50%, -50%) rotate(-1.4deg);
}

.vt-copy {
  position: relative;
  z-index: 1;
  max-width: 46rem;
  margin-inline: auto;
  text-align: center;
}

.vt-prompt {
  color: var(--ink-dim);
  font-size: clamp(0.94rem, 0.9rem + 0.18vw, 1.04rem);
  line-height: 1.95;
  text-wrap: pretty;
}

.vt-prompt + .vt-prompt {
  margin-top: 0.35rem;
}

.vt-ask {
  margin: 0.9rem 0 0.7rem;
  color: var(--ink);
  font-size: clamp(1.05rem, 0.98rem + 0.35vw, 1.22rem);
  letter-spacing: 0.04em;
}

.vt-ask :deep(b),
.vt-ask :deep(strong) {
  color: var(--ink);
  font-weight: 700;
}

.vt-prompt :deep(b),
.vt-prompt :deep(strong) {
  color: var(--ink);
}

/* ---------- 双音轨 ---------- */

.vt-tracks {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.9rem;
  margin-top: 2rem;
}

.vt-track {
  position: relative;
  min-width: 0;
  padding: 0.95rem 1rem;
  border: 1px solid var(--line);
  border-radius: 4px;
  background:
    linear-gradient(
      180deg,
      color-mix(in srgb, var(--paper-2) 96%, var(--accent) 4%) 0%,
      var(--paper-2) 100%
    );
  transition:
    border-color var(--duration-fast) var(--ease-out),
    box-shadow var(--duration-fast) var(--ease-out);
}

.vt-track:hover {
  border-color: color-mix(in srgb, var(--accent) 42%, var(--line));
}

.vt-track.is-playing {
  border-color: color-mix(in srgb, var(--accent) 68%, var(--line));
  box-shadow: 0 0 0 1px var(--accent-soft);
}

.vt-track.is-picked {
  border-color: color-mix(in srgb, var(--alert) 68%, var(--line));
  box-shadow: 0 0 0 1px color-mix(in srgb, var(--alert) 22%, transparent);
}

.vt-track.is-failed {
  border-style: dashed;
}

.vt-track.is-failed .vt-wave i {
  opacity: 0.35;
}

.vt-track.is-failed .vt-play {
  text-decoration: line-through;
}

.vt-track-top {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  min-width: 0;
}

.vt-no {
  display: grid;
  place-items: center;
  flex: 0 0 auto;
  width: 2rem;
  height: 2rem;
  border: 1px solid color-mix(in srgb, var(--gold) 58%, transparent);
  color: color-mix(in srgb, var(--gold) 62%, var(--ink));
  font-family: var(--font-mono);
  font-size: 1.02rem;
  font-weight: 700;
  line-height: 1;
}

.vt-wave {
  display: flex;
  align-items: center;
  gap: 2px;
  flex: 1 1 auto;
  min-width: 2.5rem;
  height: 1.9rem;
}

.vt-wave i {
  flex: 1 1 0;
  min-width: 1px;
  height: 32%;
  border-radius: 1px;
  background: color-mix(in srgb, var(--accent) 48%, var(--ink-dim));
  transform-origin: center;
}

.vt-wave i:nth-child(2n) {
  height: 64%;
}

.vt-wave i:nth-child(3n) {
  height: 46%;
}

.vt-wave i:nth-child(5n) {
  height: 86%;
}

.vt-wave i:nth-child(7n) {
  height: 54%;
}

.vt-track.is-playing .vt-wave i {
  animation: vt-wave 0.52s ease-in-out infinite alternate;
}

.vt-wave i:nth-child(2n) {
  animation-delay: 0.1s;
}

.vt-wave i:nth-child(3n) {
  animation-delay: 0.2s;
}

.vt-wave i:nth-child(5n) {
  animation-delay: 0.3s;
}

@keyframes vt-wave {
  from {
    transform: scaleY(0.42);
  }

  to {
    transform: scaleY(1);
  }
}

.vt-play {
  flex: 0 0 auto;
  min-height: 2.15rem;
  padding: 0.35rem 0.7rem;
  border: 1px solid color-mix(in srgb, var(--gold) 52%, transparent);
  color: var(--ink);
  background: color-mix(in srgb, var(--gold) 9%, transparent);
  font-family: var(--font-mono);
  font-size: 0.72rem;
  letter-spacing: 0.03em;
  line-height: 1.3;
  white-space: nowrap;
  transition:
    border-color var(--duration-fast) var(--ease-out),
    color var(--duration-fast) var(--ease-out),
    background-color var(--duration-fast) var(--ease-out);
}

.vt-play:hover:not(:disabled) {
  border-color: var(--accent);
  color: var(--accent);
  background: var(--accent-soft);
}

.vt-play:disabled {
  opacity: 0.45;
}

.vt-dur {
  flex: 0 0 auto;
  color: var(--vt-dim-strong);
  font-family: var(--font-mono);
  font-size: 0.68rem;
  letter-spacing: 0.04em;
  white-space: nowrap;
}

.vt-audio {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  border: 0;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  opacity: 0;
  pointer-events: none;
}

.vt-tag {
  position: absolute;
  top: -0.62rem;
  right: 0.7rem;
  padding: 0.1rem 0.5rem;
  border-radius: 2px;
  background: var(--vt-wine-deep);
  color: var(--vt-cream);
  font-family: var(--font-mono);
  font-size: 0.66rem;
  letter-spacing: 0.08em;
  line-height: 1.6;
  box-shadow: 0 4px 12px -8px #000;
  animation: vt-tag-in 0.35s var(--ease-out) both;
}

.vt-track.is-real .vt-tag {
  background: var(--accent);
  color: var(--accent-contrast);
}

@keyframes vt-tag-in {
  from {
    opacity: 0;
    transform: translateY(-4px);
  }

  to {
    opacity: 1;
    transform: none;
  }
}

/* ---------- 选择 ---------- */

.vt-guess {
  position: relative;
  z-index: 1;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.7rem 1rem;
  margin-top: 1.9rem;
  padding-top: 1.2rem;
  border-top: 1px dashed color-mix(in srgb, var(--line) 85%, transparent);
}

.vt-guess-label {
  color: var(--ink-dim);
  font-size: 0.92rem;
  letter-spacing: 0.02em;
}

.vt-guess-btns {
  display: flex;
  gap: 0.65rem;
}

.vt-guess-btn {
  width: 2.7rem;
  height: 2.7rem;
  border: 1.5px solid color-mix(in srgb, var(--gold) 55%, var(--line));
  border-radius: 50%;
  color: var(--ink);
  font-family: var(--font-mono);
  font-size: 0.98rem;
  font-weight: 700;
  line-height: 1;
  transition:
    border-color var(--duration-fast) var(--ease-out),
    color var(--duration-fast) var(--ease-out),
    background-color var(--duration-fast) var(--ease-out);
}

.vt-guess-btn:hover {
  border-color: var(--accent);
  color: var(--accent);
}

.vt-guess-btn.is-on {
  border-color: var(--vt-wine-deep);
  background: var(--vt-wine-deep);
  color: var(--vt-cream);
}

/* ---------- 结果与注记 ---------- */

.vt-result {
  position: relative;
  z-index: 1;
  margin-top: 1.5rem;
  padding-top: 1.2rem;
  border-top: 1px dashed color-mix(in srgb, var(--line) 85%, transparent);
  animation: vt-rise 0.5s var(--ease-out) both;
}

.vt-result-line {
  max-width: 48rem;
  margin-inline: auto;
  color: var(--ink);
  font-size: clamp(0.96rem, 0.9rem + 0.2vw, 1.06rem);
  line-height: 1.95;
  text-align: center;
  text-wrap: pretty;
}

.vt-result-line strong {
  color: var(--vt-wine);
  font-weight: 700;
}

.vt-result-line.is-right strong {
  color: var(--accent);
}

.vt-note {
  max-width: 48rem;
  margin: 1.1rem auto 0;
  padding-top: 0.95rem;
  border-top: 1px dashed color-mix(in srgb, var(--line) 78%, transparent);
  color: var(--ink-dim);
  font-size: 0.9rem;
  line-height: 1.95;
  text-wrap: pretty;
}

.vt-note--fallback {
  position: relative;
  z-index: 1;
  max-width: 46rem;
  margin-top: 1.2rem;
  animation: vt-rise 0.4s var(--ease-out) both;
}

@keyframes vt-rise {
  from {
    opacity: 0;
    transform: translateY(8px);
  }

  to {
    opacity: 1;
    transform: none;
  }
}

/* ---------- 响应式 ---------- */

@media (max-width: 760px) {
  .vt-tracks {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 430px) {
  .vt-bag {
    padding-inline: 0.9rem;
  }

  .vt-track-top {
    flex-wrap: wrap;
    gap: 0.55rem;
  }

  .vt-wave {
    order: 5;
    flex-basis: 100%;
    margin-top: 0.1rem;
  }

  .vt-dur {
    margin-left: auto;
  }
}
</style>
