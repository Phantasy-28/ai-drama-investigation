<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import Book3D from '@/components/design/Book3D.vue'
import { media } from '@/assets/media.js'
import { JUDGE, JUDGE_ENTRY } from '@/data/chapters/intake.js'
import { sanitizeHtml } from '@/components/chapters/intake/sanitizeHtml.js'
import { useReducedMotion } from '@/composables/useReducedMotion.js'
import { useScrollLock } from '@/composables/useScrollLock.js'
import { useFocusTrap } from '@/composables/useFocusTrap.js'
import { useSceneNav } from '@/composables/useSceneNav.js'

/**
 * 法官判案 · 全屏庭审。
 *
 * 文案、判决与按钮全部来自 src/data/chapters/intake.js 的 JUDGE / JUDGE_ENTRY；
 * 交互顺序复刻原脚本 script-2.js 1668–1832 行：
 * 阅卷（翻三条）→ 呈证（三份）→ 裁决一 → 裁决二 → 敲槌宣判 → 收槌。
 * 不做案外创作，也不新增判词。
 *
 * 完成路径（只此一条）：
 *   收槌 → 判决书打字 → 收槌段与“回到卷宗 →”出现 → 访问者点击
 *   → pinAndGo('intake', 'homogeneous')。
 * 提前 Esc / ✕ 只关 overlay，不钉证据、不推进；没有自动 close，
 * 也没有自动替访问者切幕。
 */

const { isReducedMotion } = useReducedMotion()
const { lock, unlock } = useScrollLock()
const { pinAndGo, transitioning } = useSceneNav()

const stageEl = ref(null)
const overlayEl = ref(null)
const endRef = ref(null)
const isOpen = ref(false)
const closing = ref(false)
const finishing = ref(false)
const verdictDone = ref(false)
const scene = ref('read')

const lawsRead = ref(0)
const placed = ref([])
const voiceText = ref('')
const rule1Pick = ref(null)
const rule2Pick = ref(null)

const gavelStruck = ref(false)
const shaking = ref(false)
const paperVisible = ref(false)
const stampSlam = ref(false)
const verdictLines = ref(0)

const read = JUDGE.scenes.read
const evidence = JUDGE.scenes.evidence
const rule1 = JUDGE.scenes.rule1
const rule2 = JUDGE.scenes.rule2
const verdict = JUDGE.scenes.verdict
const end = JUDGE.scenes.end

const rule1ReportHtml = sanitizeHtml(rule1.report.html)
const rule1MergeHtml = sanitizeHtml(rule1.mergeHtml)
const rule2ReportHtml = sanitizeHtml(rule2.report.html)
const rule2MergeHtml = sanitizeHtml(rule2.mergeHtml)
const endRulesHtml = sanitizeHtml(end.rulesHtml)

/** Book3D 的封面竖排文字直接取 read.cover.titleHtml（法/官/手/册），不另写文案。 */
const coverLines = computed(() => {
  const lines = String(read.cover.titleHtml || '')
    .split('<br>')
    .map((line) => line.trim())
    .filter(Boolean)
  return lines.length ? lines : [String(read.cover.titleHtml || '')]
})

const timers = new Set()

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

const tapText = computed(() => {
  if (lawsRead.value >= read.laws.length) return read.cover.tapDone
  if (lawsRead.value === 0) return read.cover.tap
  return read.cover.tapMore.replace('{n}', String(lawsRead.value))
})

/** 只给 Book3D 的读屏按钮名用；可见文案仍是 read.cover 里的原句。 */
const coverLabel = computed(() => `${coverLines.value.join('')}，${tapText.value}`)

const courtReady = computed(() => lawsRead.value >= read.laws.length)
const placedChips = computed(() =>
  placed.value.map((index) => evidence.deck[index]?.no).filter(Boolean),
)
const evidenceReady = computed(() => placed.value.length >= evidence.deck.length)
const rule1Response = computed(() => (rule1Pick.value ? rule1.responses[rule1Pick.value] : ''))
const rule2Response = computed(() => (rule2Pick.value ? rule2.responses[rule2Pick.value] : ''))
const verdictPaperLines = computed(() => [...verdict.paper, verdict.date, verdict.sign])

const { activate } = useFocusTrap(overlayEl, {
  active: isOpen,
  initialFocus: '.book3d__button',
  onEscape: () => closeCourt(),
})

function focusScene() {
  const stage = stageEl.value
  if (!stage) return
  const target =
    stage.querySelector('[data-autofocus]:not([disabled])') ||
    stage.querySelector('button:not([disabled])')
  if (target && typeof target.focus === 'function') {
    target.focus({ preventScroll: true })
  }
}

function goScene(name) {
  scene.value = name
  nextTick(focusScene)
}

function resetCourt() {
  clearTimers()
  scene.value = 'read'
  lawsRead.value = 0
  placed.value = []
  voiceText.value = ''
  rule1Pick.value = null
  rule2Pick.value = null
  gavelStruck.value = false
  shaking.value = false
  paperVisible.value = false
  stampSlam.value = false
  verdictLines.value = 0
  verdictDone.value = false
  finishing.value = false
  closing.value = false
}

function openCourt() {
  if (isOpen.value) return
  resetCourt()
  isOpen.value = true
  lock()
  nextTick(() => {
    if (isOpen.value) activate()
  })
}

/**
 * 提前退出：Esc / ✕ / overlay 关闭都走这里。
 * 不 pinGroup、不 completeAndGo，回到 intake 时停留在原滚动位置。
 */
function closeCourt() {
  if (!isOpen.value || closing.value || finishing.value) return
  clearTimers()

  const finish = () => {
    isOpen.value = false
    closing.value = false
    unlock()
  }

  if (isReducedMotion.value) {
    finish()
    return
  }

  closing.value = true
  schedule(finish, 420)
}

/**
 * 收槌完成：由访问者点击“回到卷宗 →”触发。
 * finishing / transitioning 双保险，转场中连点不会重复 pin 或重复切幕。
 */
function finishCourt() {
  if (finishing.value || transitioning.value) return
  if (!isOpen.value) return

  finishing.value = true
  clearTimers()
  // 先关层、解锁，再切幕；避免 overlay 的 fixed 层盖住 SceneStage 的纸页转场。
  isOpen.value = false
  closing.value = false
  unlock()

  pinAndGo('intake', 'homogeneous')
}

function flipLaw() {
  if (lawsRead.value >= read.laws.length) return
  lawsRead.value += 1
}

function placeEvidence(index) {
  if (placed.value.includes(index)) return
  placed.value = [...placed.value, index]
  voiceText.value = evidence.deck[index]?.voice || ''
}

function pickRule(which, option) {
  if (which === 1) {
    if (rule1Pick.value !== null) return
    rule1Pick.value = option.pick
    return
  }
  if (rule2Pick.value !== null) return
  rule2Pick.value = option.pick
}

function scrollEndIntoView() {
  const target = endRef.value
  if (!target) return
  try {
    target.scrollIntoView({
      behavior: isReducedMotion.value ? 'auto' : 'smooth',
      block: 'nearest',
    })
  } catch (error) {
    /* 老浏览器不支持 options 时保持当前滚动位置 */
  }
}

/**
 * 判决书打完后再露出收槌段，不自动切幕、不自动完成；
 * 最后一步必须由访问者点“回到卷宗 →”。
 */
function revealEnd() {
  if (finishing.value || !isOpen.value) return
  verdictDone.value = true
  nextTick(() => {
    focusScene()
    scrollEndIntoView()
  })
}

function strikeGavel() {
  if (gavelStruck.value || finishing.value) return

  gavelStruck.value = true
  paperVisible.value = true
  shaking.value = true
  schedule(() => {
    shaking.value = false
  }, 460)

  if (isReducedMotion.value) {
    stampSlam.value = true
    verdictLines.value = verdictPaperLines.value.length
    schedule(revealEnd, 320)
    return
  }

  schedule(() => {
    stampSlam.value = true
  }, 350)

  verdictPaperLines.value.forEach((_, index) => {
    schedule(() => {
      verdictLines.value = index + 1
    }, 900 + index * 620)
  })

  schedule(revealEnd, 900 + verdictPaperLines.value.length * 620 + 2600)
}

watch(evidenceReady, (ready) => {
  if (ready) nextTick(focusScene)
})

watch([rule1Pick, rule2Pick], ([first, second]) => {
  if (!first && !second) return
  nextTick(focusScene)
})

watch(courtReady, (ready) => {
  if (ready) nextTick(focusScene)
})

onBeforeUnmount(() => {
  clearTimers()
  if (isOpen.value) unlock()
})
</script>

<template>
  <section class="judge" aria-labelledby="judge-entry-title">
    <div class="judge-entry">
      <img class="judge-entry__gavel" :src="media.icons.gavel" alt="" aria-hidden="true" />
      <h3 id="judge-entry-title" class="judge-entry__title">{{ JUDGE_ENTRY.title }}</h3>
      <p v-for="line in JUDGE_ENTRY.lines" :key="line" class="judge-entry__line">
        {{ line }}
      </p>
      <button type="button" class="judge-entry__btn" @click="openCourt">
        {{ JUDGE_ENTRY.button }}
      </button>
      <p class="judge-entry__note">{{ JUDGE_ENTRY.note }}</p>
    </div>

    <Teleport to="body">
      <div
        v-if="isOpen"
        ref="overlayEl"
        class="judge-overlay"
        :class="{ 'is-closing': closing }"
        role="dialog"
        aria-modal="true"
        :aria-label="JUDGE_ENTRY.title"
      >
        <button type="button" class="judge-close" @click="closeCourt()">
          {{ JUDGE.close }}
        </button>

        <div class="judge-scroll">
          <div ref="stageEl" class="judge-stage" :class="{ 'is-shaking': shaking }">
            <!-- 阅卷 -->
            <section v-if="scene === 'read'" class="judge-scene" aria-labelledby="judge-read-k">
              <p id="judge-read-k" class="judge-k">{{ read.k }}</p>
              <p class="judge-lead">{{ read.lead }}</p>

              <div class="judge-book">
                <!-- 立体法官手册：竖排文字 / 动作提示 / 已读完 全部取 read.cover -->
                <Book3D
                  class="judge-book__manual"
                  :lines="coverLines"
                  :tap="tapText"
                  :done="courtReady"
                  :label="coverLabel"
                  @open="flipLaw"
                />

                <div
                  v-for="(law, index) in read.laws"
                  v-show="index < lawsRead"
                  :key="law.no"
                  class="judge-law"
                >
                  <span class="judge-law__no">{{ law.no }}</span>
                  <p>{{ law.fullText }}</p>
                </div>
              </div>

              <button
                type="button"
                class="judge-btn"
                :disabled="!courtReady"
                data-autofocus
                @click="goScene('evidence')"
              >
                {{ read.court }}
              </button>
            </section>

            <!-- 第一幕 · 呈证 -->
            <section
              v-else-if="scene === 'evidence'"
              class="judge-scene"
              aria-labelledby="judge-evidence-k"
            >
              <p id="judge-evidence-k" class="judge-k">{{ evidence.k }}</p>
              <p class="judge-lead">{{ evidence.lead }}</p>

              <div class="judge-stand">
                <span v-if="!placedChips.length" class="judge-stand__empty">
                  {{ evidence.standEmpty }}
                </span>
                <span v-for="chip in placedChips" :key="chip" class="judge-chip">{{ chip }}</span>
              </div>

              <div class="judge-deck">
                <button
                  v-for="(item, index) in evidence.deck"
                  :key="item.no"
                  type="button"
                  class="judge-ev"
                  :class="{ 'is-placed': placed.includes(index) }"
                  :disabled="placed.includes(index)"
                  @click="placeEvidence(index)"
                >
                  <span class="judge-ev__no">{{ item.no }}</span>
                  <span class="judge-ev__sub">{{ item.sub }}</span>
                </button>
              </div>

              <p class="judge-voice" :key="voiceText" aria-live="polite">{{ voiceText }}</p>

              <button
                v-if="evidenceReady"
                type="button"
                class="judge-btn"
                data-autofocus
                @click="goScene('rule1')"
              >
                {{ evidence.next }}
              </button>
            </section>

            <!-- 第二幕 · 裁决一 -->
            <section
              v-else-if="scene === 'rule1'"
              class="judge-scene"
              aria-labelledby="judge-rule1-k"
            >
              <p id="judge-rule1-k" class="judge-k">{{ rule1.k }}</p>

              <div class="judge-report">
                <span class="judge-report__tag">{{ rule1.report.tag }}</span>
                <p v-html="rule1ReportHtml"></p>
                <p class="judge-report__note">{{ rule1.report.note }}</p>
              </div>

              <h3 class="judge-question">{{ rule1.question }}</h3>

              <div class="judge-opts">
                <button
                  v-for="option in rule1.options"
                  :key="option.label"
                  type="button"
                  class="judge-opt"
                  :class="{ 'is-picked': rule1Pick === option.pick }"
                  :disabled="rule1Pick !== null"
                  @click="pickRule(1, option)"
                >
                  {{ option.label }}
                </button>
              </div>

              <div v-if="rule1Pick" class="judge-answer">
                <p class="judge-resp">{{ rule1Response }}</p>
                <p class="judge-merge" v-html="rule1MergeHtml"></p>
                <button type="button" class="judge-btn" data-autofocus @click="goScene('rule2')">
                  {{ rule1.next }}
                </button>
              </div>
            </section>

            <!-- 第二幕 · 裁决二 -->
            <section
              v-else-if="scene === 'rule2'"
              class="judge-scene"
              aria-labelledby="judge-rule2-k"
            >
              <p id="judge-rule2-k" class="judge-k">{{ rule2.k }}</p>

              <div class="judge-report">
                <span class="judge-report__tag">{{ rule2.report.tag }}</span>
                <p v-html="rule2ReportHtml"></p>
              </div>

              <h3 class="judge-question">{{ rule2.question }}</h3>

              <div class="judge-opts">
                <button
                  v-for="option in rule2.options"
                  :key="option.label"
                  type="button"
                  class="judge-opt"
                  :class="{ 'is-picked': rule2Pick === option.pick }"
                  :disabled="rule2Pick !== null"
                  @click="pickRule(2, option)"
                >
                  {{ option.label }}
                </button>
              </div>

              <div v-if="rule2Pick" class="judge-answer">
                <p class="judge-resp">{{ rule2Response }}</p>
                <p class="judge-merge" v-html="rule2MergeHtml"></p>
                <button
                  type="button"
                  class="judge-btn"
                  data-autofocus
                  @click="goScene('verdict')"
                >
                  {{ rule2.next }}
                </button>
              </div>
            </section>

            <!-- 第三幕 · 宣判 -->
            <section
              v-else-if="scene === 'verdict'"
              class="judge-scene"
              aria-labelledby="judge-verdict-k"
            >
              <p id="judge-verdict-k" class="judge-k">{{ verdict.k }}</p>

              <button
                type="button"
                class="judge-gavel"
                :class="{ 'is-struck': gavelStruck }"
                :disabled="gavelStruck"
                data-autofocus
                @click="strikeGavel"
              >
                <img
                  class="judge-gavel__img"
                  :src="media.icons.gavel"
                  alt=""
                  aria-hidden="true"
                />
                <span class="judge-gavel__label">{{ verdict.gavel }}</span>
              </button>

              <div v-if="paperVisible" class="judge-paper">
                <span class="judge-stamp" :class="{ 'is-slammed': stampSlam }">
                  {{ verdict.stamp }}
                </span>
                <p
                  v-for="(line, index) in verdictPaperLines"
                  :key="index"
                  class="judge-vl"
                  :class="{
                    'is-on': index < verdictLines,
                    'judge-vl--meta': index >= verdict.paper.length,
                    'judge-vl--sign': index === verdictPaperLines.length - 1,
                  }"
                >
                  {{ line }}
                </p>
              </div>

              <!-- 收槌：判决书打完后原地展开，不自动切幕；完成必须由访问者点击 -->
              <section v-if="verdictDone" ref="endRef" class="judge-end">
                <p class="judge-end__rules" v-html="endRulesHtml"></p>
                <p
                  v-for="(line, index) in end.lines"
                  :key="line"
                  class="judge-end__line"
                  :class="{ 'is-hook': index === end.lines.length - 1 }"
                >
                  {{ line }}
                </p>
                <button
                  type="button"
                  class="judge-btn judge-end__btn"
                  data-autofocus
                  :disabled="finishing || transitioning"
                  @click="finishCourt"
                >
                  {{ end.button }}
                </button>
              </section>
            </section>
          </div>
        </div>
      </div>
    </Teleport>
  </section>
</template>

<style scoped>
.judge {
  width: 100%;
  max-width: 56rem;
  min-width: 0;
  margin-inline: auto;
}

/* ============================================================
   法袍入口
   ============================================================ */

.judge-entry {
  position: relative;
  overflow: hidden;
  padding: clamp(2rem, 5.5vw, 3.4rem) clamp(1.2rem, 5vw, 2rem);
  border: 1px solid color-mix(in srgb, var(--alert) 38%, var(--line));
  border-radius: var(--radius-panel);
  background:
    radial-gradient(
      ellipse 80% 62% at 50% -18%,
      color-mix(in srgb, var(--accent) 10%, transparent),
      transparent 70%
    ),
    repeating-linear-gradient(
      90deg,
      transparent 0 26px,
      color-mix(in srgb, var(--bg) 32%, transparent) 26px 27px
    ),
    linear-gradient(165deg, var(--paper-2), var(--bg-2));
  text-align: center;
  box-shadow: var(--shadow-2);
}

.judge-entry::before {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: conic-gradient(
    from 0deg at 50% 46%,
    transparent 0deg 28deg,
    color-mix(in srgb, var(--alert) 42%, transparent) 28deg 28.8deg,
    transparent 28.8deg 331.2deg,
    color-mix(in srgb, var(--alert) 42%, transparent) 331.2deg 332deg,
    transparent 332deg 360deg
  );
  opacity: 0.85;
}

.judge-entry::after {
  content: "";
  position: absolute;
  top: 46%;
  bottom: 0;
  left: 50%;
  width: 1px;
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--alert) 34%, transparent),
    transparent 82%
  );
  pointer-events: none;
}

.judge-entry > * {
  position: relative;
  z-index: 1;
}

.judge-entry__gavel {
  width: clamp(4.4rem, 12vw, 6.2rem);
  height: auto;
  margin: 0 auto 0.6rem;
  filter: drop-shadow(0 12px 20px var(--shadow-color));
  transform: rotate(-4deg);
  opacity: 0.92;
}

.judge-entry__title {
  max-width: 34ch;
  margin: 0 auto;
  color: var(--ink);
  font-family: var(--font-kai);
  font-size: clamp(1.4rem, 3.6vw, 2rem);
  font-weight: 600;
  letter-spacing: 0.08em;
  line-height: 1.65;
}

.judge-entry__line {
  margin-top: 0.5rem;
  color: var(--ink-dim);
  font-size: var(--text-sm);
  letter-spacing: 0.04em;
  line-height: 1.85;
}

.judge-entry__btn {
  margin-top: clamp(1.4rem, 3.4vw, 2rem);
  padding: 0.8rem 1.9rem;
  border: 1px solid color-mix(in srgb, var(--gold) 52%, transparent);
  border-radius: var(--radius-button);
  background: var(--string);
  color: var(--selection-ink);
  font-family: var(--font-serif);
  font-size: var(--text-md);
  letter-spacing: 0.28em;
  text-indent: 0.28em;
  line-height: 1.5;
  box-shadow: 0 14px 30px -18px var(--shadow-color);
  transition:
    transform var(--duration-fast) var(--ease-out),
    background-color var(--duration-fast) var(--ease-out),
    box-shadow var(--duration-fast) var(--ease-out);
}

.judge-entry__btn:hover {
  background: color-mix(in srgb, var(--string) 84%, #000);
  box-shadow: 0 18px 34px -18px var(--shadow-color);
  transform: translateY(-2px);
}

.judge-entry__note {
  margin-top: var(--space-3);
  color: var(--ink-dim);
  font-size: var(--text-xs);
  letter-spacing: 0.06em;
  line-height: 1.7;
}

/* ============================================================
   全屏庭审
   ============================================================ */

.judge-overlay {
  position: fixed;
  inset: 0;
  z-index: var(--z-overlay);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background:
    radial-gradient(
      ellipse 92% 56% at 50% -8%,
      color-mix(in srgb, var(--paper-2) 88%, transparent),
      transparent 72%
    ),
    radial-gradient(ellipse 58% 38% at 50% 108%, var(--lamp-c), transparent 76%),
    var(--bg);
  color: var(--ink);
  opacity: 1;
  transition: opacity 0.4s var(--ease-out);
}

.judge-overlay::before {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: repeating-linear-gradient(
    0deg,
    transparent 0 3px,
    color-mix(in srgb, var(--ink) 4%, transparent) 3px 4px
  );
  opacity: 0.5;
}

/* 暗房四角压暗：让庭审纸/手册落在灯下，而不是悬浮在平涂背景上 */
.judge-overlay::after {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: radial-gradient(ellipse 78% 66% at 50% 44%, transparent 46%, var(--vignette) 100%);
  opacity: 0.72;
}

.judge-overlay.is-closing {
  opacity: 0;
  pointer-events: none;
}

.judge-close {
  position: absolute;
  top: max(0.9rem, env(safe-area-inset-top));
  right: max(0.9rem, env(safe-area-inset-right));
  z-index: 5;
  padding: 0.45rem 0.85rem;
  border: 1px solid var(--line);
  border-radius: var(--radius-button);
  background: color-mix(in srgb, var(--bg) 78%, transparent);
  color: var(--ink-dim);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.06em;
  line-height: 1.4;
  transition:
    border-color var(--duration-fast) var(--ease-out),
    color var(--duration-fast) var(--ease-out);
}

.judge-close:hover {
  border-color: var(--accent);
  color: var(--accent);
}

.judge-scroll {
  position: relative;
  z-index: 1;
  display: flex;
  flex: 1 1 auto;
  min-height: 0;
  padding: clamp(3.6rem, 9vh, 5.5rem) var(--gutter)
    max(var(--space-10), env(safe-area-inset-bottom));
  overflow-x: hidden;
  overflow-y: auto;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
}

.judge-stage {
  width: 100%;
  max-width: 44rem;
  margin: auto;
}

.judge-stage.is-shaking {
  animation: judge-shake 0.42s ease;
}

.judge-scene {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  animation: judge-scene-in 0.48s var(--ease-out) both;
}

.judge-k {
  margin-bottom: var(--space-3);
  color: var(--accent);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.24em;
  line-height: 1.6;
}

.judge-lead {
  max-width: 34rem;
  margin-bottom: var(--space-6);
  color: var(--ink-dim);
  font-size: var(--text-md);
  line-height: 1.9;
}

/* ---------- 阅卷 ---------- */

.judge-book {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-4);
  width: 100%;
}

/* E 的 Book3D 自带书脊/页块/烫金/投影；这里只留与法条卡的间距。 */
.judge-book__manual {
  margin-bottom: var(--space-2);
}

.judge-law {
  width: 100%;
  max-width: 36rem;
  padding: var(--space-4) var(--space-5);
  border: 1px solid color-mix(in srgb, var(--gold) 30%, var(--line));
  border-left: 3px solid var(--alert);
  border-radius: var(--radius-card);
  background:
    radial-gradient(ellipse at 18% 0%, var(--lamp-a), transparent 52%),
    color-mix(in srgb, var(--paper) 86%, transparent);
  text-align: left;
  animation: judge-flip 0.55s var(--ease-out) both;
}

.judge-law__no {
  color: color-mix(in srgb, var(--gold) 74%, var(--ink));
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.16em;
  line-height: 1.5;
}

.judge-law p {
  margin-top: var(--space-2);
  color: var(--ink);
  font-size: var(--text-sm);
  line-height: 1.95;
}

/* ---------- 按钮 ---------- */

.judge-btn {
  margin-top: clamp(1.5rem, 4vw, 2rem);
  padding: 0.75rem 1.7rem;
  border: 1px solid color-mix(in srgb, var(--gold) 50%, transparent);
  border-radius: var(--radius-button);
  background: var(--string);
  color: var(--selection-ink);
  font-family: var(--font-serif);
  font-size: var(--text-base);
  letter-spacing: 0.16em;
  line-height: 1.5;
  transition:
    transform var(--duration-fast) var(--ease-out),
    filter var(--duration-fast) var(--ease-out),
    opacity var(--duration-fast) var(--ease-out);
}

.judge-btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.judge-btn:not(:disabled):hover {
  filter: brightness(1.08);
  transform: translateY(-1px);
}

/* ---------- 呈证 ---------- */

.judge-stand {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.55rem;
  width: 100%;
  min-height: 5.5rem;
  padding: var(--space-4);
  border: 1.5px dashed color-mix(in srgb, var(--gold) 40%, transparent);
  border-radius: var(--radius-card);
  background: color-mix(in srgb, var(--paper) 55%, transparent);
}

.judge-stand__empty {
  color: var(--ink-dim);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.14em;
}

.judge-chip {
  max-width: 100%;
  padding: 0.4rem 0.7rem;
  border: 1px solid color-mix(in srgb, var(--gold) 50%, transparent);
  border-radius: var(--radius-tag);
  background: var(--gold-soft);
  color: var(--ink);
  font-size: var(--text-xs);
  line-height: 1.5;
  overflow-wrap: anywhere;
  animation: judge-chip-in 0.5s var(--ease-out) both;
}

.judge-deck {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 12.5rem), 1fr));
  gap: var(--space-3);
  width: 100%;
  margin-top: var(--space-5);
}

.judge-ev {
  min-width: 0;
  padding: var(--space-4);
  border: 1px solid color-mix(in srgb, var(--gold) 36%, var(--line));
  border-radius: var(--radius-card);
  background:
    radial-gradient(ellipse at 18% 0%, var(--lamp-a), transparent 56%),
    color-mix(in srgb, var(--paper) 78%, transparent);
  color: var(--ink);
  text-align: left;
  transition:
    border-color var(--duration-fast) var(--ease-out),
    transform var(--duration-fast) var(--ease-out),
    opacity var(--duration-fast) var(--ease-out);
}

.judge-ev:hover:not(:disabled) {
  border-color: var(--accent);
  transform: translateY(-2px);
}

.judge-ev.is-placed {
  opacity: 0.28;
  pointer-events: none;
}

.judge-ev__no {
  display: block;
  font-size: var(--text-sm);
  font-weight: 700;
  letter-spacing: 0.03em;
  line-height: 1.6;
  overflow-wrap: anywhere;
}

.judge-ev__sub {
  display: block;
  margin-top: 0.35rem;
  color: var(--ink-dim);
  font-size: var(--text-xs);
  line-height: 1.7;
}

.judge-voice {
  min-height: 2.6rem;
  margin-top: var(--space-4);
  color: color-mix(in srgb, var(--gold) 74%, var(--ink));
  font-family: var(--font-kai);
  font-size: var(--text-md);
  line-height: 1.8;
  animation: judge-fade-up 0.5s var(--ease-out) both;
}

/* ---------- 裁决 ---------- */

.judge-report {
  width: 100%;
  max-width: 36rem;
  padding: var(--space-4) var(--space-5);
  border: 1px solid color-mix(in srgb, var(--gold) 32%, var(--line));
  border-radius: var(--radius-card);
  background:
    radial-gradient(ellipse at 18% 0%, var(--lamp-a), transparent 56%),
    color-mix(in srgb, var(--paper) 82%, transparent);
  text-align: left;
}

.judge-report__tag {
  color: color-mix(in srgb, var(--gold) 74%, var(--ink));
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.14em;
  line-height: 1.5;
}

.judge-report p {
  margin-top: var(--space-2);
  color: var(--ink);
  font-size: var(--text-sm);
  line-height: 2;
}

.judge-report :deep(b) {
  color: var(--accent);
  font-family: var(--font-mono);
  font-size: 1.08em;
}

.judge-report > .judge-report__note {
  color: var(--ink-dim);
  font-size: var(--text-xs);
  line-height: 1.8;
}

.judge-question {
  margin: var(--space-5) 0 var(--space-4);
  max-width: 34rem;
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: clamp(1.05rem, 2.4vw, 1.3rem);
  font-weight: 600;
  line-height: 1.7;
}

.judge-opts {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--space-3);
}

.judge-opt {
  min-width: min(100%, 11rem);
  padding: 0.7rem 1.2rem;
  border: 1px solid color-mix(in srgb, var(--gold) 45%, var(--line));
  border-radius: var(--radius-button);
  background: transparent;
  color: var(--ink);
  font-size: var(--text-base);
  line-height: 1.5;
  transition:
    border-color var(--duration-fast) var(--ease-out),
    background-color var(--duration-fast) var(--ease-out),
    opacity var(--duration-fast) var(--ease-out);
}

.judge-opt:hover:not(:disabled) {
  border-color: var(--accent);
  background: var(--accent-soft);
}

.judge-opt:disabled {
  opacity: 0.4;
  cursor: default;
}

.judge-opt.is-picked {
  opacity: 1;
  border-color: var(--alert);
  background: var(--alert-soft);
}

.judge-answer {
  width: 100%;
  max-width: 36rem;
  margin-top: var(--space-5);
  animation: judge-fade-up 0.6s var(--ease-out) both;
}

.judge-resp {
  color: var(--ink-dim);
  font-size: var(--text-sm);
  line-height: 2;
  text-align: left;
}

.judge-merge {
  margin-top: var(--space-4);
  padding-left: var(--space-4);
  border-left: 3px solid var(--alert);
  color: var(--ink);
  font-size: var(--text-base);
  line-height: 1.95;
  text-align: left;
}

.judge-merge :deep(b) {
  color: color-mix(in srgb, var(--alert) 76%, var(--ink));
}

/* ---------- 宣判 ---------- */

.judge-gavel {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3);
  border-radius: var(--radius-button);
  transition: transform 0.2s var(--ease-out);
}

.judge-gavel:hover:not(:disabled) {
  transform: scale(1.04);
}

.judge-gavel:disabled {
  cursor: default;
}

.judge-gavel.is-struck {
  animation: judge-gavel-hit 0.5s var(--ease-out);
}

.judge-gavel__img {
  width: clamp(7.5rem, 30vw, 11rem);
  height: auto;
  filter: drop-shadow(0 16px 24px var(--shadow-color));
  transition: transform 0.2s var(--ease-out);
}

.judge-gavel.is-struck .judge-gavel__img {
  transform: translateY(6px) rotate(5deg);
}

.judge-gavel__label {
  color: var(--ink-dim);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.3em;
}

/* 判决书：旧纸页色而不是亮米白；圆角纸边 + 厚投影 */
.judge-paper {
  position: relative;
  width: 100%;
  max-width: 34rem;
  margin-top: var(--space-6);
  padding: clamp(2rem, 5vw, 2.75rem) clamp(1.25rem, 4vw, 2.5rem)
    clamp(1.75rem, 4vw, 2.25rem);
  border: 1px solid color-mix(in srgb, var(--gold) 38%, transparent);
  border-radius: var(--radius-md);
  background: linear-gradient(
    165deg,
    color-mix(in srgb, var(--book-page) 94%, #fff 6%),
    var(--book-page-2)
  );
  box-shadow:
    0 1px 0 rgba(255, 249, 231, 0.28),
    0 30px 60px -30px rgba(0, 0, 0, 0.7);
  color: #241d12;
  text-align: left;
  animation: judge-paper-in 0.7s var(--ease-out) both;
}

.judge-stamp {
  position: absolute;
  top: clamp(0.75rem, 2.5vw, 1.2rem);
  right: clamp(0.75rem, 2.5vw, 1.4rem);
  padding: 0.35rem 0.8rem;
  border: 3px double rgba(179, 32, 31, 0.9);
  border-radius: var(--radius-stamp);
  color: #b3201f;
  font-family: var(--font-kai);
  font-size: clamp(1rem, 2.6vw, 1.2rem);
  font-weight: 700;
  letter-spacing: 0.3em;
  line-height: 1.4;
  text-indent: 0.3em;
  opacity: 0;
  transform: rotate(-9deg) scale(2.4);
}

.judge-stamp.is-slammed {
  animation: judge-stamp-slam 0.45s cubic-bezier(0.2, 0.9, 0.3, 1.2) both;
}

.judge-vl {
  margin: 0;
  color: #2a241a;
  font-family: var(--font-kai);
  font-size: clamp(1rem, 2.6vw, 1.2rem);
  letter-spacing: 0.06em;
  line-height: 2.05;
  opacity: 0;
  transform: translateY(10px);
  transition:
    opacity 0.6s var(--ease-out),
    transform 0.6s var(--ease-out);
  overflow-wrap: anywhere;
}

.judge-vl.is-on {
  opacity: 1;
  transform: none;
}

.judge-vl--meta {
  margin-top: var(--space-3);
  color: #6e6250;
  font-size: var(--text-xs);
  letter-spacing: 0.02em;
  line-height: 1.9;
}

.judge-vl--sign {
  margin-top: var(--space-2);
  color: #9e1b1e;
  font-size: var(--text-base);
}

/* ---------- 收槌 ---------- */

.judge-end {
  width: 100%;
  margin-top: clamp(1.6rem, 4vw, 2.4rem);
  padding-top: clamp(1.2rem, 3vw, 1.8rem);
  border-top: 1px dashed color-mix(in srgb, var(--line) 92%, transparent);
  animation: judge-fade-up 0.6s var(--ease-out) both;
}

.judge-end__rules {
  max-width: 36rem;
  margin: 0 auto var(--space-8);
  color: var(--ink-dim);
  font-size: var(--text-sm);
  line-height: 2.2;
}

.judge-end__line {
  color: var(--ink);
  font-family: var(--font-kai);
  font-size: clamp(1.25rem, 3vw, 1.7rem);
  letter-spacing: 0.06em;
  line-height: 1.8;
}

.judge-end__line.is-hook {
  margin-top: var(--space-2);
  color: var(--gold);
}

/* ============================================================
   关键帧
   ============================================================ */

@keyframes judge-scene-in {
  from {
    opacity: 0;
    transform: translateY(14px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

@keyframes judge-flip {
  from {
    opacity: 0;
    transform: perspective(700px) rotateX(-30deg) translateY(12px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

@keyframes judge-fade-up {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

@keyframes judge-chip-in {
  from {
    opacity: 0;
    transform: translateY(18px) scale(0.9);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

@keyframes judge-shake {
  0%,
  100% {
    transform: none;
  }
  20% {
    transform: translate(-6px, 3px);
  }
  40% {
    transform: translate(5px, -3px);
  }
  55% {
    transform: translate(-3px, -2px);
  }
  80% {
    transform: translate(2px, 1px);
  }
}

@keyframes judge-gavel-hit {
  0% {
    transform: translateY(0);
  }
  35% {
    transform: translateY(10px) rotate(-2deg);
  }
  100% {
    transform: none;
  }
}

@keyframes judge-paper-in {
  from {
    opacity: 0;
    transform: translateY(-18px) scale(0.98);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

@keyframes judge-stamp-slam {
  from {
    opacity: 0;
    transform: rotate(-9deg) scale(2.4);
  }
  to {
    opacity: 1;
    transform: rotate(-9deg) scale(1);
  }
}

/* ============================================================
   移动端
   ============================================================ */

@media (max-width: 640px) {
  .judge-book__manual {
    margin-bottom: 0;
  }

  .judge-paper {
    padding: 2.2rem 1.15rem 1.5rem;
  }

  .judge-stamp {
    top: 0.7rem;
    right: 0.7rem;
    padding: 0.25rem 0.55rem;
  }

  .judge-ev {
    padding: var(--space-3);
  }

  .judge-close {
    padding: 0.35rem 0.65rem;
  }

  .judge-opts {
    flex-direction: column;
    width: 100%;
  }

  .judge-opt {
    width: 100%;
  }
}
</style>
