<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import SectionHead from '@/components/ui/SectionHead.vue'
import Pin3D from '@/components/design/Pin3D.vue'
import EndingSection from '@/components/ending/EndingSection.vue'
import { useReducedMotion } from '@/composables/useReducedMotion.js'
import { media } from '@/assets/media.js'
import { BOARD_COPY, BOARD_GROUPS, BOARD_SVG, CLUES, INTAKE_CARD, THREADS } from '@/data/board.js'
import { state } from '@/stores/progress.js'

/**
 * EvidenceBoard —— 结案拼板（board 主幕）。
 *
 * 数据：9 条 CLUES + 1 张 INTAKE_CARD = 10 张视觉卡；BOARD_GROUPS 6 组；
 * THREADS 9 条红丝线。卡片位置 / 旋转 / 宽度 / 图片 key 全部来自 board.js，
 * 不在组件里写死坐标。
 *
 * 坐标系：桌面用 1200 × 1070（脚本 drawStrings 的实际计算尺寸），
 * corkboard 用 1200 / 1070 的 aspect-ratio，卡片百分比定位与 SVG 百分比
 * 坐标共享同一缩放，红线端点与卡片一一对齐；移动端 < 1000px 改为卡片流
 * 并隐藏 SVG。
 *
 * 幕式约束：
 * - 滚动由 SceneStage 的 .scene-scroll 提供，本组件不创建 ScrollTrigger / pin；
 * - 到达拼板前，intake / infringement / pleasure / creator / capacity /
 *   boundary 六组已由各幕页脚（或法庭）钉上，scene 内按 6/6 展示，
 *   静态 / 减弱模式同样直接呈现完整拼板；
 * - 点击卡片：scene 模式回跳到对应主幕的 #scene-*（交给 scene store 的
 *   hashchange），静态阅读保留旧证物锚点；坐标 / 红线 / 文案 / 6/6 不变；
 * - 数据只读：Board 不调用 pinGroup，不写 store。
 */

const { isReducedMotion } = useReducedMotion()

/* 幕式舞台没有长滚动 pin，拼板直接作为已完成的结案版面。 */
const sceneMode =
  typeof document !== 'undefined' &&
  document.documentElement.getAttribute('data-scene-mode') === '1'

/**
 * scene 模式的回跳表：按证据组落到对应主幕。
 * 1-1（ev21）的锚点已随证物迁进导览，但仍属 infringement 组；
 * 面孔 / 声音 / 洗稿三张卡回主幕后直接打开对应实验。
 */
const SCENE_HASH_BY_GROUP = {
  intake: 'scene-intake',
  infringement: 'scene-homogeneous',
  pleasure: 'scene-contentEcology',
  vulgar: 'scene-vulgar',
  creator: 'scene-creator',
  capacity: 'scene-capacity',
  quality: 'scene-quality',
  boundary: 'scene-boundary',
}

const SCENE_HASH_OVERRIDES = {
  ev22: 'scene-vulgar',
}

const HOMOGENEOUS_OPEN_KEY = 'homogeneous-open-card'
const HOMOGENEOUS_OPEN_BY_CLUE = {
  ev21: 'face',
  ev23: 'voice',
  ev24: 'wash',
}

function clueHref(card) {
  if (!sceneMode) return `#${card.anchor}`
  const hash = SCENE_HASH_OVERRIDES[card.id] || SCENE_HASH_BY_GROUP[card.g]
  return hash ? `#${hash}` : `#${card.anchor}`
}

function intakeCardHref() {
  if (!sceneMode) return INTAKE_CARD.href
  const hash = SCENE_HASH_BY_GROUP[INTAKE_CARD.g]
  return hash ? `#${hash}` : INTAKE_CARD.href
}

const rootRef = ref(null)

/* 首帧后加 class，让 CSS stagger / 红线描边入场一次；reduced 直接显示。 */
const revealed = ref(false)
let revealFrame = 0

const groupIds = BOARD_GROUPS.map((group) => group.id)

/**
 * 数据里的 imageKey 是素材文件名（board-ev21），media.clues 的键是 ev21。
 * 兼容旧命名 clue-*；找不到素材时组件静默降级，不阻塞整板渲染。
 */
function clueAsset(key) {
  return media.clues[String(key || '').replace(/^(?:clue|board)-/, '')] || null
}

const cards = CLUES.map((clue, index) => ({
  ...clue,
  asset: clueAsset(clue.imageKey),
  stagger: index + 1,
}))

const intakeAsset = clueAsset(INTAKE_CARD.imageKey)

const leadParts = computed(() => splitBold(BOARD_COPY.leadHtml))
const stampLines = computed(() => BOARD_COPY.stamp.split('<br>'))

/** 只把数据里现成的 <b> 拆成片段，不引入 v-html。 */
function splitBold(html) {
  const parts = []
  let rest = String(html || '')
  const pattern = /<b>(.*?)<\/b>/s
  let match = pattern.exec(rest)
  while (match) {
    if (match.index > 0) parts.push({ text: rest.slice(0, match.index), strong: false })
    parts.push({ text: match[1], strong: true })
    rest = rest.slice(match.index + match[0].length)
    match = pattern.exec(rest)
  }
  if (rest) parts.push({ text: rest, strong: false })
  return parts
}

/** 六组证据在到达拼板时已经全部钉上，scene / reduced / static 直接 6/6。 */
const forceAll = computed(() => sceneMode || isReducedMotion.value)

/** 只有非幕式的长滚动回退才回读 progress；正常舞台一律完整呈现。 */
const pinnedIds = computed(() => {
  if (forceAll.value) return groupIds
  return groupIds.filter((id) => state.pinned.includes(id))
})

const pinnedCount = computed(() => pinnedIds.value.length)
const complete = computed(() => pinnedCount.value >= BOARD_COPY.total)
const stageRevealed = computed(() => revealed.value || isReducedMotion.value)

const note = computed(() => {
  if (complete.value) return BOARD_COPY.noteComplete
  if (pinnedCount.value === 0) return BOARD_COPY.noteEmpty
  return BOARD_COPY.noteTemplate.replace('{n}', String(BOARD_COPY.total - pinnedCount.value))
})

function isPinned(group) {
  return forceAll.value || state.pinned.includes(group)
}

const intakeStyle = {
  left: INTAKE_CARD.style.left,
  top: INTAKE_CARD.style.top,
  width: INTAKE_CARD.style.width,
  '--rot': INTAKE_CARD.style.rot,
  '--ar': INTAKE_CARD.ar || '16 / 9',
  '--stagger': '0s',
}

/* 卡面比例优先用数据里的 ar，其次按素材实际宽高；不再用统一的 3 / 4 裁切。 */
function clueAspect(card) {
  if (card.ar) return card.ar
  if (card.asset?.width && card.asset?.height) {
    return `${card.asset.width} / ${card.asset.height}`
  }
  return '16 / 9'
}

function clueStyle(card) {
  return {
    left: `${card.x}%`,
    top: `${card.y}%`,
    width: `${card.w}%`,
    '--rot': `${card.rot}deg`,
    '--ar': clueAspect(card),
    '--stagger': `${(card.stagger * 0.09).toFixed(2)}s`,
  }
}

/** 红线路径：按九块推理链取点；-1 表示案由导览卡。 */
function threadNode(index) {
  if (index === -1) {
    return {
      id: INTAKE_CARD.id,
      x: Number.parseFloat(INTAKE_CARD.style.left),
      y: Number.parseFloat(INTAKE_CARD.style.top),
      w: Number.parseFloat(INTAKE_CARD.style.width),
    }
  }
  return CLUES[index]
}

const stringLines = computed(() =>
  THREADS.map(([from, to], index) => {
    const a = threadNode(from)
    const b = threadNode(to)
    if (!a || !b) return null
    const x1 = ((a.x + a.w / 2) / 100) * BOARD_SVG.width
    const y1 = ((a.y + 2.5) / 100) * BOARD_SVG.height
    const x2 = ((b.x + b.w / 2) / 100) * BOARD_SVG.width
    const y2 = ((b.y + 2.5) / 100) * BOARD_SVG.height
    const mx = (x1 + x2) / 2
    const my = (y1 + y2) / 2 + 34
    return {
      id: `${a.id}-${b.id}`,
      d: `M${x1.toFixed(1)},${y1.toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`,
      delay: `${(index * 0.16).toFixed(2)}s`,
    }
  }).filter(Boolean),
)

const stringDots = computed(() => [
  {
    id: INTAKE_CARD.id,
    cx: (((Number.parseFloat(INTAKE_CARD.style.left) + Number.parseFloat(INTAKE_CARD.style.width) / 2) / 100) * BOARD_SVG.width).toFixed(1),
    cy: (((Number.parseFloat(INTAKE_CARD.style.top) + 2.5) / 100) * BOARD_SVG.height).toFixed(1),
  },
  ...CLUES.map((clue) => ({
    id: clue.id,
    cx: (((clue.x + clue.w / 2) / 100) * BOARD_SVG.width).toFixed(1),
    cy: (((clue.y + 2.5) / 100) * BOARD_SVG.height).toFixed(1),
  })),
])

function handleCardClick(event, pinned, card) {
  if (!pinned) {
    event.preventDefault()
    return
  }
  const target = HOMOGENEOUS_OPEN_BY_CLUE[card?.id]
  if (sceneMode && target) {
    try {
      sessionStorage.setItem(HOMOGENEOUS_OPEN_KEY, target)
    } catch (error) {
      /* 隐私模式禁用 storage 时退回普通主幕。 */
    }
  }
  /* 让原生 hash 跳转处理，不在这里改 URL。 */
}

function markRevealed() {
  if (revealed.value) return
  revealed.value = true
}

onMounted(() => {
  if (isReducedMotion.value) {
    markRevealed()
    return
  }

  // 不依赖 IntersectionObserver：拼板作为整幕出现，首帧后再放 stagger。
  revealFrame = window.requestAnimationFrame(() => {
    revealFrame = 0
    markRevealed()
  })
})

onBeforeUnmount(() => {
  if (revealFrame) {
    window.cancelAnimationFrame(revealFrame)
    revealFrame = 0
  }
})
</script>

<template>
  <section
    id="board"
    ref="rootRef"
    class="chapter board-final"
    aria-labelledby="board-title"
    data-chapter="board"
  >
    <div class="board-wrap">
      <SectionHead
        class="eb-head"
        heading-id="board-title"
        no="八"
        title="八、结语"
      />

      <p class="section-lead eb-lead">
        <template v-for="(part, index) in leadParts" :key="`lead-${index}`">
          <b v-if="part.strong">{{ part.text }}</b>
          <template v-else>{{ part.text }}</template>
        </template>
      </p>

      <div class="eb-meter" role="group" aria-labelledby="board-meter-label">
        <span id="board-meter-label" class="eb-meter__label">{{ BOARD_COPY.meterLabel }}</span>
        <b class="eb-meter__count">{{ pinnedCount }}</b>
        <span class="eb-meter__total">{{ BOARD_COPY.meterTotal }}</span>
        <span class="eb-meter__dots" aria-hidden="true">
          <i
            v-for="n in BOARD_COPY.total"
            :key="`dot-${n}`"
            :class="{ 'is-on': n <= pinnedCount }"
          ></i>
        </span>
        <span class="eb-meter__note" role="status" aria-live="polite">{{ note }}</span>
      </div>

      <div
        class="eb-frame felt-board"
        :class="{ 'is-revealed': stageRevealed, 'is-complete': complete }"
        :data-complete="complete ? 'true' : 'false'"
        :data-clues="cards.length"
        :data-groups="groupIds.length"
        :data-threads="stringLines.length"
        :data-pinned="pinnedCount"
      >
        <svg
          class="eb-strings"
          :class="{ 'is-on': complete && stageRevealed }"
          :viewBox="`0 0 ${BOARD_SVG.width} ${BOARD_SVG.height}`"
          preserveAspectRatio="none"
          aria-hidden="true"
          focusable="false"
        >
          <path
            v-for="line in stringLines"
            :key="line.id"
            class="eb-line"
            :style="{ '--d': line.delay }"
            :d="line.d"
            pathLength="1"
          />
          <circle
            v-for="dot in stringDots"
            :key="`knot-${dot.id}`"
            class="eb-dot"
            :cx="dot.cx"
            :cy="dot.cy"
            r="7"
          />
        </svg>

        <a
          :href="intakeCardHref()"
          class="eb-card eb-card--intake"
          :class="{ 'is-pinned': isPinned(INTAKE_CARD.g) }"
          :style="intakeStyle"
          :tabindex="isPinned(INTAKE_CARD.g) ? undefined : -1"
          :aria-disabled="isPinned(INTAKE_CARD.g) ? undefined : 'true'"
          :data-group="INTAKE_CARD.g"
          :data-clue="INTAKE_CARD.id"
          @click="handleCardClick($event, isPinned(INTAKE_CARD.g), INTAKE_CARD)"
        >
          <Pin3D class="eb-card__pin pin-3d--pin-top" tone="brass" />
          <!-- 名称就在右侧文字里，缩略图对读屏是重复信息，故 alt 留空。 -->
          <img
            v-if="intakeAsset"
            class="eb-intake__thumb"
            :src="intakeAsset.webp"
            alt=""
            :width="intakeAsset.width"
            :height="intakeAsset.height"
            loading="lazy"
            decoding="async"
          />
          <span class="eb-intake__body">
            <span class="eb-intake__no">{{ INTAKE_CARD.no }}</span>
            <span class="eb-intake__title">{{ INTAKE_CARD.cap }}</span>
          </span>
        </a>

        <a
          v-for="card in cards"
          :key="card.id"
          :href="clueHref(card)"
          class="eb-card"
          :class="[
            { 'is-pinned': isPinned(card.g) },
            card.person ? 'eb-card--person' : 'eb-card--photo',
          ]"
          :style="clueStyle(card)"
          :tabindex="isPinned(card.g) ? undefined : -1"
          :aria-disabled="isPinned(card.g) ? undefined : 'true'"
          :data-group="card.g"
          :data-clue="card.id"
          @click="handleCardClick($event, isPinned(card.g), card)"
        >
          <Pin3D class="eb-card__pin pin-3d--pin-top" tone="brass" />
          <template v-if="card.person">
            <span class="eb-person__stamp" aria-hidden="true">人证</span>
            <span class="eb-person__no">HUMAN EVIDENCE · {{ card.no }}</span>
            <span class="eb-person__photo">
              <img
                v-if="card.asset"
                :src="card.asset.webp"
                :alt="card.asset.alt"
                :width="card.asset.width"
                :height="card.asset.height"
                :style="{ objectPosition: card.pos || '50% 20%' }"
                loading="lazy"
                decoding="async"
              />
            </span>
            <span class="eb-person__quote">{{ card.quote }}</span>
            <span class="eb-person__meta">{{ card.name }} ｜ {{ card.meta }}</span>
            <span class="eb-card__cap" aria-hidden="true">{{ card.cap }}</span>
          </template>

          <template v-else>
            <img
              v-if="card.asset"
              class="eb-card__img"
              :src="card.asset.webp"
              :alt="card.asset.alt"
              :width="card.asset.width"
              :height="card.asset.height"
              loading="lazy"
              decoding="async"
            />
            <span class="eb-card__cap" aria-hidden="true">{{ card.cap }}</span>
          </template>
        </a>

        <div
          class="eb-stamp stamp-3d"
          :class="{ 'is-shown': complete && stageRevealed }"
          aria-hidden="true"
        >
          <span>
            <template v-for="(line, index) in stampLines" :key="`stamp-${index}`">
              {{ line }}<br v-if="index < stampLines.length - 1" />
            </template>
          </span>
        </div>
      </div>
    </div>

    <EndingSection embedded />
  </section>
</template>

<style scoped>
html[data-scene-mode="1"] .board-final {
  padding-top: clamp(2.25rem, 6vh, 3.5rem);
  padding-bottom: clamp(2.5rem, 7vh, 4rem);
}

.board-final {
  padding-bottom: clamp(3.5rem, 8vw, 7rem);
}

.board-wrap {
  width: min(100%, var(--content-max));
  margin-inline: auto;
}

.eb-head {
  width: 100%;
  max-width: var(--content-max);
  margin-bottom: var(--space-4);
}

.eb-lead {
  max-width: 66rem;
  margin-top: var(--space-4);
  margin-bottom: clamp(1.5rem, 3.2vw, 2.4rem);
  white-space: pre;
}

.eb-lead b {
  color: var(--ink);
}

/* ---------------- meter ---------------- */

.eb-meter {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.55rem 0.8rem;
  width: 100%;
  margin-bottom: clamp(1rem, 2.2vw, 1.6rem);
  padding: 0.7rem 1rem;
  border: var(--border-width) solid var(--line);
  background: color-mix(in srgb, var(--paper) 74%, transparent);
}

.eb-meter__label {
  color: var(--gold);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: var(--tracking-wider);
}

.eb-meter__count {
  color: var(--alert);
  font-family: var(--font-mono);
  font-size: 1.55rem;
  font-weight: 700;
  line-height: 1;
}

.eb-meter__total {
  color: var(--ink-dim);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.08em;
}

.eb-meter__dots {
  display: inline-flex;
  gap: 0.32rem;
  margin-left: 0.15rem;
}

.eb-meter__dots i {
  width: 0.48rem;
  height: 0.48rem;
  border: 1px solid color-mix(in srgb, var(--gold) 62%, transparent);
  border-radius: 50%;
  transition:
    background-color var(--duration-base) var(--ease-out),
    border-color var(--duration-base) var(--ease-out),
    box-shadow var(--duration-base) var(--ease-out);
}

.eb-meter__dots i.is-on {
  border-color: var(--alert);
  background: var(--alert);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--alert) 16%, transparent);
}

.eb-meter__note {
  margin-left: auto;
  color: var(--ink-dim);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.05em;
  line-height: 1.5;
}

/* ---------------- 软木板 ---------------- */

/* 毛毡材质、大圆角、外框与灯晕由全局 .felt-board（layout.css）提供；
   这里只负责 1200 × 1070 的版心与层次，不再按视口高度收缩（无 pin）。 */
.eb-frame {
  position: relative;
  width: 100%;
  max-width: 960px;
  margin: clamp(0.9rem, 2vw, 1.4rem) auto 0;
  aspect-ratio: 1200 / 1250;
  overflow: visible;
}

/* ---------------- 红丝线 ---------------- */

.eb-strings {
  position: absolute;
  inset: 0;
  z-index: 1;
  width: 100%;
  height: 100%;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.8s ease;
}

.eb-strings.is-on {
  opacity: 1;
}

.eb-line {
  fill: none;
  stroke: var(--string);
  stroke-width: 2.6;
  stroke-linecap: round;
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  opacity: 0.85;
  transition: stroke-dashoffset 1.05s var(--ease-out);
  transition-delay: var(--d, 0s);
  filter: drop-shadow(0 2px 2px rgba(0, 0, 0, 0.35));
}

.eb-strings.is-on .eb-line {
  stroke-dashoffset: 0;
  animation: eb-thread-breathe 7s ease-in-out infinite;
}

@keyframes eb-thread-breathe {
  0%,
  100% {
    opacity: 0.82;
    filter: drop-shadow(0 2px 2px rgba(0, 0, 0, 0.35));
  }
  50% {
    opacity: 1;
    filter: drop-shadow(0 2px 4px rgba(126, 25, 20, 0.24));
  }
}

.eb-dot {
  fill: var(--alert);
  stroke: color-mix(in srgb, var(--string) 70%, #000);
  stroke-width: 2;
  opacity: 0;
  transition: opacity 0.4s ease 0.9s;
}

.eb-strings.is-on .eb-dot {
  opacity: 1;
}

/* ---------------- 卡片 ---------------- */

.eb-card {
  /* 主题化旧报纸纸色：暗房暖灰旧纸，档案纸棕黄旧纸；文字始终用深墨 */
  --eb-card-1: #d8ccb4;
  --eb-card-2: #c4b79d;
  --eb-card-ink: #241d12;
  --eb-card-dim: #4b3d2a;
  --eb-card-red: #7c1b12;
  --eb-card-photo: #cdc0a6;
  --eb-card-rule: rgba(58, 46, 28, 0.3);
  position: absolute;
  z-index: 2;
  display: block;
  padding: clamp(5px, 0.5vw, 7px) clamp(5px, 0.5vw, 7px) clamp(30px, 2.6vw, 34px);
  color: var(--eb-card-ink);
  background: linear-gradient(168deg, var(--eb-card-1), var(--eb-card-2));
  border-radius: var(--radius-md);
  box-shadow:
    0 2px 0 color-mix(in srgb, var(--eb-card-1) 88%, #fff 12%),
    0 4px 0 color-mix(in srgb, var(--eb-card-2) 86%, #000 14%),
    0 12px 26px rgba(0, 0, 0, 0.45),
    inset 0 1px 0 rgba(255, 255, 255, 0.35);
  text-decoration: none;
  transform: rotate(var(--rot, 0deg));
  transition:
    opacity 0.55s var(--ease-out),
    filter 0.5s var(--ease-out),
    transform 0.3s var(--ease-out),
    box-shadow 0.3s var(--ease-out);
  isolation: isolate;
}

/* 图钉高光 / 金属圈 / 钉纸凹痕由 E 的 Pin3D 提供，这里只贴到卡顶 */
.eb-card__pin {
  top: -0.66rem;
  z-index: 4;
}

/* 档案纸主题：旧纸棕黄，比暗房再暖一档；深墨字保持高对比 */
html[data-theme="light"] .eb-frame .eb-card {
  --eb-card-1: #e2d3b0;
  --eb-card-2: #ccb991;
  --eb-card-ink: #241d12;
  --eb-card-dim: #4e3f2a;
  --eb-card-red: #7a1710;
  --eb-card-photo: #d5c6a9;
  --eb-card-rule: rgba(74, 58, 34, 0.3);
}

/* 卡片纸边圆角：压过 layout.css 的兼容层，统一证据卡的旧纸厚度 */
.eb-frame .eb-card {
  border-radius: var(--radius-md);
}

.eb-frame .eb-card__img {
  border-radius: calc(var(--radius-md) - 6px);
}

.eb-frame .eb-person__photo {
  overflow: hidden;
  border-radius: calc(var(--radius-md) - 6px);
}

.eb-frame .eb-person__photo img {
  border-radius: inherit;
}

/* 未钉：灰化、不可点，信息仍在板上 */
.eb-card:not(.is-pinned) {
  opacity: 0.2;
  filter: grayscale(1) contrast(0.92) brightness(0.92);
  pointer-events: none;
}

/* 钉上但尚未进入视口：先隐藏，进入后再 stagger 浮现 */
html[data-motion="full"] .eb-frame:not(.is-revealed) .eb-card.is-pinned {
  opacity: 0;
}

.eb-frame.is-revealed .eb-card.is-pinned {
  animation: eb-clue-in 0.55s var(--ease-out) both;
  animation-delay: var(--stagger, 0s);
}

@keyframes eb-clue-in {
  from {
    opacity: 0;
  }

  to {
    opacity: 1;
  }
}

.eb-card.is-pinned:hover,
.eb-card.is-pinned:focus-visible {
  z-index: 6;
  box-shadow:
    0 2px 0 color-mix(in srgb, var(--eb-card-1) 88%, #fff 12%),
    0 4px 0 color-mix(in srgb, var(--eb-card-2) 86%, #000 14%),
    0 24px 46px rgba(0, 0, 0, 0.5);
  transform: rotate(0deg) translateY(-6px) scale(1.03);
}

.eb-card__img {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: var(--ar, 16 / 9);
  border: 1px solid var(--eb-card-rule);
  background: var(--eb-card-photo);
  object-fit: cover;
  object-position: center;
}

.eb-card__cap {
  position: absolute;
  right: 0;
  bottom: 5px;
  left: 0;
  color: var(--eb-card-dim);
  font-family: var(--font-serif);
  font-size: clamp(10px, 0.82vw, 13px);
  font-weight: 700;
  letter-spacing: 0.02em;
  line-height: 1.2;
  text-align: center;
}

/* 人证档案卡 */
.eb-card--person {
  padding: clamp(5px, 0.55vw, 9px) clamp(5px, 0.55vw, 9px) clamp(30px, 2.6vw, 34px);
  background:
    radial-gradient(circle at 12% 8%, color-mix(in srgb, var(--accent) 10%, transparent), transparent 42%),
    radial-gradient(circle at 90% 95%, color-mix(in srgb, var(--accent-2) 10%, transparent), transparent 45%),
    linear-gradient(172deg, var(--eb-card-1), var(--eb-card-2));
}

.eb-person__stamp {
  position: absolute;
  top: 10px;
  right: 8px;
  z-index: 3;
  padding: 3px 5px;
  border: 2px solid color-mix(in srgb, var(--eb-card-red) 82%, transparent);
  border-radius: 4px;
  color: var(--eb-card-red);
  background: color-mix(in srgb, var(--eb-card-1) 78%, transparent);
  font-family: var(--font-kai);
  font-size: clamp(9px, 0.85vw, 13px);
  font-weight: 900;
  letter-spacing: 0.14em;
  writing-mode: vertical-rl;
  transform: rotate(7deg);
}

.eb-person__no {
  display: block;
  margin: 0 2px 6px;
  color: var(--eb-card-dim);
  font-family: var(--font-mono);
  font-size: clamp(8px, 0.6vw, 9.5px);
  letter-spacing: 0.12em;
  line-height: 1.3;
}

.eb-person__photo {
  display: block;
  border: 1px solid var(--eb-card-rule);
  background: var(--eb-card-photo);
}

.eb-person__photo img {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: var(--ar, 4 / 3);
  object-fit: cover;
}

.eb-person__quote {
  display: block;
  margin: 6px 2px 5px;
  color: var(--eb-card-ink);
  font-family: var(--font-kai);
  font-size: clamp(10px, 0.78vw, 12.5px);
  line-height: 1.65;
  text-align: justify;
}

.eb-person__meta {
  display: block;
  margin: 0 2px;
  padding-top: 5px;
  border-top: 1px dashed color-mix(in srgb, var(--eb-card-ink) 26%, transparent);
  color: var(--eb-card-dim);
  font-size: clamp(9px, 0.6vw, 11.5px);
  letter-spacing: 0.02em;
  line-height: 1.4;
}

/* 导览图卡：小图 + 名称，保持原位置与纸卡风格 */
.eb-card--intake {
  z-index: 4;
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 0.5rem;
  padding: 7px 13px;
  border: 1px solid color-mix(in srgb, var(--eb-card-red) 46%, transparent);
  background: linear-gradient(170deg, var(--eb-card-1), var(--eb-card-2));
  white-space: nowrap;
}

.eb-intake__thumb {
  display: block;
  flex: none;
  width: clamp(64px, 6.4vw, 86px);
  height: auto;
  aspect-ratio: var(--ar, 16 / 9);
  border: 1px solid var(--eb-card-rule);
  border-radius: calc(var(--radius-md) - 8px);
  background: var(--eb-card-photo);
  object-fit: cover;
  object-position: center;
}

.eb-intake__body {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.eb-intake__no {
  color: var(--eb-card-dim);
  font-family: var(--font-mono);
  font-size: clamp(8px, 0.62vw, 9.5px);
  letter-spacing: 0.12em;
  white-space: nowrap;
}

.eb-intake__title {
  color: var(--eb-card-red);
  font-family: var(--font-serif);
  font-size: clamp(10px, 0.95vw, 14.5px);
  font-weight: 900;
  letter-spacing: 0.02em;
  line-height: 1.25;
  white-space: normal;
  text-wrap: balance;
}

/* ---------------- 拼合完毕印章 ---------------- */

.eb-stamp {
  --stamp-angle: -12deg;
  position: absolute;
  /* 印章旋转 -12° 后四角向外扩 ~1.8–11.5px；在 1rem 基础上再收 2px，
     static 下 .eb-frame 的 scrollWidth 不再越界，印章本身完整不裁切。 */
  right: calc(var(--space-4) + 2px);
  bottom: 2.5%;
  z-index: 6;
  display: grid;
  width: clamp(84px, 10.5vw, 124px);
  aspect-ratio: 1;
  place-items: center;
  border: 3px double rgba(179, 59, 50, 0.85);
  border-radius: 50%;
  color: var(--string);
  background: color-mix(in srgb, var(--paper) 22%, transparent);
  font-family: var(--font-kai);
  font-size: clamp(14px, 1.65vw, 22px);
  font-weight: 900;
  letter-spacing: 0.12em;
  line-height: 1.5;
  text-align: center;
  opacity: 0;
  pointer-events: none;
  transform: rotate(-12deg) scale(0.6);
  transition:
    opacity 0.5s ease,
    transform 0.5s cubic-bezier(0.2, 1.5, 0.4, 1);
}

/* 3d.css 的墨章内圈是矩形；拼板印章是圆形，改成同心圆压痕 */
.eb-stamp::before {
  inset: 9%;
  border-radius: 50%;
  opacity: 0.34;
}

.eb-stamp.is-shown {
  opacity: 0.92;
  transform: rotate(-12deg) scale(1);
}

/* ---------------- 减弱 / 静态模式：不做延时动画 ---------------- */

html[data-motion="reduced"] .eb-card,
html[data-motion="static"] .eb-card {
  animation: none !important;
}

html[data-motion="reduced"] .eb-line,
html[data-motion="static"] .eb-line,
html[data-motion="reduced"] .eb-dot,
html[data-motion="static"] .eb-dot {
  transition-delay: 0s !important;
  transition-duration: 0s;
}

html[data-motion="reduced"] .eb-strings.is-on .eb-line,
html[data-motion="static"] .eb-strings.is-on .eb-line {
  animation: none !important;
}

/* ---------------- 移动端卡片流（< 1000px） ---------------- */

@media (max-width: 1199px) {
  .eb-lead {
    max-width: none;
    white-space: normal;
  }
}

@media (max-width: 999px) {
  .eb-lead {
    max-width: none;
    white-space: normal;
  }
  .eb-frame {
    aspect-ratio: auto;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1.15rem;
    padding: 1.15rem;
  }

  /* 拼合完毕时给印章留一行，避免盖住最后一张卡的标签 */
  .eb-frame.is-complete {
    padding-bottom: 7rem;
  }

  .eb-strings {
    display: none;
  }

  .eb-card {
    position: relative;
    left: auto !important;
    top: auto !important;
    width: auto !important;
    padding: 6px 6px 38px;
    transform: rotate(-1.6deg) !important;
  }

  .eb-card:nth-of-type(2n) {
    transform: rotate(1.6deg) !important;
  }

  .eb-card--intake {
    grid-column: 1 / -1;
    justify-self: start;
    padding: 7px 12px;
    white-space: normal;
  }

  .eb-card__cap {
    font-size: 12px;
    line-height: 1.3;
  }

  .eb-person__no {
    font-size: 9px;
  }

  .eb-person__stamp {
    font-size: 12px;
  }

  .eb-person__quote {
    font-size: 12.5px;
  }

  .eb-person__meta {
    font-size: 10.5px;
  }

  .eb-intake__no {
    font-size: 9px;
  }

  .eb-intake__title {
    font-size: 13.5px;
    white-space: normal;
  }

  .eb-stamp {
    right: auto;
    bottom: 1rem;
    left: 50%;
    width: 86px;
    margin-left: -43px;
    font-size: 13px;
  }

  .eb-meter__note {
    width: 100%;
    margin-left: 0;
  }
}

@media (max-width: 560px) {
  .eb-card--person {
    grid-column: 1 / -1;
  }

  .eb-person__quote {
    font-size: 13px;
  }

  .eb-person__meta {
    font-size: 11px;
  }

  .eb-card--intake {
    justify-self: stretch;
  }
}
</style>
