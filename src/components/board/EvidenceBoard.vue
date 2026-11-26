<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import SectionHead from '@/components/ui/SectionHead.vue'
import { useActReveal } from '@/composables/useActReveal.js'
import { useReducedMotion } from '@/composables/useReducedMotion.js'
import { media } from '@/assets/media.js'
import { BOARD_COPY, BOARD_GROUPS, BOARD_SVG, CLUES, INTAKE_CARD, THREADS } from '@/data/board.js'
import { state } from '@/stores/progress.js'

/**
 * EvidenceBoard —— 结案拼板。
 *
 * 数据：8 条 CLUES + 1 张 INTAKE_CARD = 9 张视觉卡；BOARD_GROUPS 6 组；
 * THREADS 10 条红丝线。卡片位置 / 旋转 / 宽度 / 图片 key 全部来自 board.js，
 * 不在组件里写死坐标。
 *
 * 坐标系：桌面用 1200 × 1070（脚本 drawStrings 的实际计算尺寸），
 * corkboard 用 1200 / 1070 的 aspect-ratio，卡片百分比定位与 SVG 百分比
 * 坐标共享同一缩放，红线端点与卡片一一对齐；移动端 < 1000px 改为卡片流
 * 并隐藏 SVG。
 *
 * 进度只读：Board 不调用 pinGroup，不写 store。
 */

const { isReducedMotion } = useReducedMotion()

const rootRef = ref(null)
const stageRef = ref(null)

/* 首屏进入时再放 stagger；reduced / static 直接视为已进入。 */
const revealed = ref(false)
let observer = null

const groupIds = BOARD_GROUPS.map((group) => group.id)

const cards = CLUES.map((clue, index) => ({
  ...clue,
  // 数据 key 为 clue-ev21 之类，media.clues 的键是 ev21。
  asset: media.clues[String(clue.imageKey || '').replace(/^clue-/, '')] || null,
  stagger: index + 1,
}))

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

/** reduced / static 下整块证据展开，与 ChapterShell 的静态降级一致。 */
const pinnedIds = computed(() => {
  if (isReducedMotion.value) return groupIds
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
  return isReducedMotion.value || state.pinned.includes(group)
}

const intakeStyle = {
  left: INTAKE_CARD.style.left,
  top: INTAKE_CARD.style.top,
  width: INTAKE_CARD.style.width,
  '--rot': INTAKE_CARD.style.rot,
  '--stagger': '0s',
}

function clueStyle(card) {
  return {
    left: `${card.x}%`,
    top: `${card.y}%`,
    width: `${card.w}%`,
    '--rot': `${card.rot}deg`,
    '--ar': card.ar || '3 / 4',
    '--stagger': `${(card.stagger * 0.09).toFixed(2)}s`,
  }
}

/** 红线路径：与 script-2.js 的 drawStrings 同算法，改用 1200 × 1070。 */
const stringLines = computed(() =>
  THREADS.map(([from, to], index) => {
    const a = CLUES[from]
    const b = CLUES[to]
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
  }),
)

const stringDots = computed(() =>
  CLUES.map((clue) => ({
    id: clue.id,
    cx: (((clue.x + clue.w / 2) / 100) * BOARD_SVG.width).toFixed(1),
    cy: (((clue.y + 2.5) / 100) * BOARD_SVG.height).toFixed(1),
  })),
)

function handleCardClick(event, pinned) {
  if (!pinned) {
    event.preventDefault()
    return
  }
  /* 让原生 hash 跳转处理，不在这里改 URL。 */
}

function markRevealed() {
  if (revealed.value) return
  revealed.value = true
  if (observer) {
    observer.disconnect()
    observer = null
  }
}

onMounted(() => {
  if (isReducedMotion.value || typeof IntersectionObserver === 'undefined') {
    markRevealed()
    return
  }

  observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) markRevealed()
    },
    { threshold: 0.08, rootMargin: '0px 0px 12% 0px' },
  )

  if (stageRef.value) observer.observe(stageRef.value)
  else markRevealed()
})

onBeforeUnmount(() => {
  if (observer) {
    observer.disconnect()
    observer = null
  }
})

useActReveal(rootRef, ({ gsap, ScrollTrigger, mm }) => {
  const root = rootRef.value
  const stage = stageRef.value
  if (!root || !stage) return undefined

  /* 首次进入：抬头、meter 轻微上浮；卡片用 CSS stagger，不动 transform。 */
  const intro = gsap.timeline({
    scrollTrigger: { trigger: root, start: 'top 72%', once: true },
  })
  intro.from(root.querySelectorAll('.eb-head, .eb-lead, .eb-meter'), {
    y: 16,
    autoAlpha: 0,
    duration: 0.55,
    stagger: 0.1,
    ease: 'power3.out',
  })

  /* 4 个关键 pin 之一：桌面 full-motion 下把拼板钉住约一屏，
     让红丝线画完、印章落下；移动端 / reduced / static 不走这里。 */
  mm.add('(min-width: 1000px) and (pointer: fine)', () => {
    const pin = ScrollTrigger.create({
      trigger: stage,
      start: 'top 40px',
      end: '+=100%',
      pin: stage,
      pinSpacing: true,
      anticipatePin: 1,
      invalidateOnRefresh: true,
    })

    return () => {
      pin.kill()
    }
  })

  return undefined
})
</script>

<template>
  <section
    id="board"
    ref="rootRef"
    class="chapter board-final"
    aria-labelledby="board-title"
  >
    <div class="board-wrap">
      <SectionHead
        class="eb-head"
        heading-id="board-title"
        :kicker="BOARD_COPY.kicker"
        :title="BOARD_COPY.title"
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
        ref="stageRef"
        class="eb-frame"
        :class="{ 'is-revealed': stageRevealed, 'is-complete': complete }"
        :data-complete="complete ? 'true' : 'false'"
        :data-clues="cards.length"
        :data-groups="groupIds.length"
        :data-threads="stringLines.length"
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
          :href="INTAKE_CARD.href"
          class="eb-card eb-card--intake"
          :class="{ 'is-pinned': isPinned(INTAKE_CARD.g) }"
          :style="intakeStyle"
          :tabindex="isPinned(INTAKE_CARD.g) ? undefined : -1"
          :aria-disabled="isPinned(INTAKE_CARD.g) ? undefined : 'true'"
          :data-group="INTAKE_CARD.g"
          :data-clue="INTAKE_CARD.id"
          @click="handleCardClick($event, isPinned(INTAKE_CARD.g))"
        >
          <span class="eb-intake__no">{{ INTAKE_CARD.no }}</span>
          <span class="eb-intake__title">{{ INTAKE_CARD.title }}</span>
        </a>

        <a
          v-for="card in cards"
          :key="card.id"
          :href="`#${card.anchor}`"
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
          @click="handleCardClick($event, isPinned(card.g))"
        >
          <template v-if="card.person">
            <span class="eb-person__stamp" aria-hidden="true">人证</span>
            <span class="eb-person__no">HUMAN EVIDENCE · {{ card.no }}</span>
            <span class="eb-person__photo">
              <picture v-if="card.asset">
                <source type="image/avif" :srcset="card.asset.avif" />
                <source type="image/webp" :srcset="card.asset.webp" />
                <img
                  :src="card.asset.webp"
                  :alt="card.asset.alt"
                  :width="card.asset.width"
                  :height="card.asset.height"
                  :style="{ objectPosition: card.pos || '50% 20%' }"
                  loading="lazy"
                  decoding="async"
                />
              </picture>
            </span>
            <span class="eb-person__quote">{{ card.quote }}</span>
            <span class="eb-person__meta">{{ card.name }} ｜ {{ card.meta }}</span>
            <span class="eb-card__cap" aria-hidden="true">{{ card.cap }}</span>
          </template>

          <template v-else>
            <picture v-if="card.asset">
              <source type="image/avif" :srcset="card.asset.avif" />
              <source type="image/webp" :srcset="card.asset.webp" />
              <img
                class="eb-card__img"
                :src="card.asset.webp"
                :alt="card.asset.alt"
                :width="card.asset.width"
                :height="card.asset.height"
                loading="lazy"
                decoding="async"
              />
            </picture>
            <span class="eb-card__cap" aria-hidden="true">{{ card.cap }}</span>
          </template>
        </a>

        <div class="eb-stamp" :class="{ 'is-shown': complete && stageRevealed }" aria-hidden="true">
          <span>
            <template v-for="(line, index) in stampLines" :key="`stamp-${index}`">
              {{ line }}<br v-if="index < stampLines.length - 1" />
            </template>
          </span>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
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
  max-width: 54rem;
  margin-top: var(--space-4);
  margin-bottom: clamp(1.5rem, 3.2vw, 2.4rem);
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

.eb-frame {
  position: relative;
  width: 100%;
  aspect-ratio: 1200 / 1070;
  border: 1px solid color-mix(in srgb, var(--gold) 24%, transparent);
  border-radius: 3px;
  background-image:
    radial-gradient(ellipse at 50% 6%, color-mix(in srgb, var(--accent) 12%, transparent), transparent 56%),
    radial-gradient(ellipse at 50% 68%, rgba(0, 0, 0, 0.3), transparent 76%),
    url("../../assets/textures/cork.svg"),
    linear-gradient(165deg, #1a3a33, #10261f 56%, #0a1915);
  background-repeat: no-repeat, no-repeat, repeat, no-repeat;
  background-position: center, center, center, center;
  background-size: auto, auto, 180px 180px, auto;
  box-shadow:
    inset 0 0 120px rgba(0, 0, 0, 0.5),
    0 24px 60px -32px var(--shadow-color),
    0 0 0 7px color-mix(in srgb, var(--bg) 72%, #000),
    0 0 0 8px color-mix(in srgb, var(--gold) 24%, transparent);
}

[data-theme="light"] .eb-frame {
  background-image:
    radial-gradient(ellipse at 50% 6%, color-mix(in srgb, var(--accent) 12%, transparent), transparent 58%),
    radial-gradient(ellipse at 50% 68%, rgba(30, 50, 45, 0.18), transparent 78%),
    url("../../assets/textures/cork.svg"),
    linear-gradient(165deg, #6aa392, #5a9b89 58%, #549582);
  box-shadow:
    inset 0 0 110px rgba(18, 58, 49, 0.26),
    0 24px 54px -34px var(--shadow-color),
    0 0 0 7px #6f8f84,
    0 0 0 8px color-mix(in srgb, var(--gold) 34%, transparent);
}

/* 桌面端把板子收进一屏：pin 从 40px 开始，板高 ≤ 视口 − 52px，
   底部留 12px 给板框的描边与阴影，pin 住时不裁切任何一张卡。 */
@media (min-width: 1000px) and (pointer: fine) {
  html[data-motion="full"] .eb-frame {
    width: min(100%, 1180px, calc((100svh - 52px) * 1200 / 1070));
    margin-inline: auto;
  }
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
  position: absolute;
  z-index: 2;
  display: block;
  padding: clamp(5px, 0.5vw, 7px) clamp(5px, 0.5vw, 7px) clamp(30px, 2.6vw, 34px);
  color: #2b322e;
  background: linear-gradient(168deg, #f4f5f1, #e3e8e2);
  box-shadow:
    0 12px 26px rgba(0, 0, 0, 0.45),
    inset 0 1px 0 rgba(255, 255, 255, 0.55);
  text-decoration: none;
  transform: rotate(var(--rot, 0deg));
  transition:
    opacity 0.55s var(--ease-out),
    filter 0.5s var(--ease-out),
    transform 0.3s var(--ease-out),
    box-shadow 0.3s var(--ease-out);
}

.eb-card::before {
  content: "";
  position: absolute;
  top: -9px;
  left: 50%;
  z-index: 3;
  width: 15px;
  height: 15px;
  border-radius: 50%;
  background: radial-gradient(circle at 34% 28%, #ffe6b8, var(--gold) 48%, #6f5120 100%);
  box-shadow:
    0 4px 7px rgba(0, 0, 0, 0.55),
    0 0 0 1px rgba(0, 0, 0, 0.22);
  transform: translateX(-50%);
}

/* 未钉：灰化、不可点，信息仍在板上 */
.eb-card:not(.is-pinned) {
  opacity: 0.2;
  filter: grayscale(1) contrast(0.92) brightness(0.92);
  pointer-events: none;
}

.eb-card:not(.is-pinned)::before {
  background: transparent;
  border: 1px solid color-mix(in srgb, var(--gold) 50%, transparent);
  box-shadow: none;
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
  box-shadow: 0 22px 44px rgba(0, 0, 0, 0.5);
  transform: rotate(0deg) translateY(-6px) scale(1.03);
}

.eb-card__img {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: var(--ar, 3 / 4);
  border: 1px solid rgba(43, 36, 24, 0.28);
  background: #d8ded8;
  object-fit: cover;
  object-position: top;
}

.eb-card__cap {
  position: absolute;
  right: 0;
  bottom: 5px;
  left: 0;
  color: #3f4a45;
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
    linear-gradient(172deg, #f4f5f1, #e4e9e4);
}

.eb-person__stamp {
  position: absolute;
  top: 10px;
  right: 8px;
  z-index: 3;
  padding: 3px 5px;
  border: 2px solid rgba(158, 27, 30, 0.82);
  border-radius: 4px;
  color: #9e1b1e;
  background: rgba(255, 252, 244, 0.4);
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
  color: #6f7c74;
  font-family: var(--font-mono);
  font-size: clamp(8px, 0.6vw, 9.5px);
  letter-spacing: 0.12em;
  line-height: 1.3;
}

.eb-person__photo {
  display: block;
  border: 1px solid #5f6e67;
  background: #fff;
}

.eb-person__photo img {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 4 / 3;
  object-fit: cover;
}

.eb-person__quote {
  display: block;
  margin: 6px 2px 5px;
  color: #3a2f1d;
  font-family: var(--font-kai);
  font-size: clamp(10px, 0.78vw, 12.5px);
  line-height: 1.65;
  text-align: justify;
}

.eb-person__meta {
  display: block;
  margin: 0 2px;
  padding-top: 5px;
  border-top: 1px dashed #c9b98f;
  color: #7a6746;
  font-size: clamp(9px, 0.6vw, 11.5px);
  letter-spacing: 0.02em;
  line-height: 1.4;
}

/* 导览文字卡 */
.eb-card--intake {
  z-index: 4;
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 0.5rem;
  padding: 7px 13px;
  border: 1px solid rgba(158, 27, 30, 0.45);
  background: linear-gradient(170deg, #f4f5f1, #e4e9e4);
  white-space: nowrap;
}

.eb-intake__no {
  color: #6f7c74;
  font-family: var(--font-mono);
  font-size: clamp(8px, 0.62vw, 9.5px);
  letter-spacing: 0.12em;
  white-space: nowrap;
}

.eb-intake__title {
  color: #8e1712;
  font-family: var(--font-serif);
  font-size: clamp(10px, 0.95vw, 14.5px);
  font-weight: 900;
  letter-spacing: 0.02em;
  white-space: nowrap;
}

/* ---------------- 拼合完毕印章 ---------------- */

.eb-stamp {
  position: absolute;
  right: 1%;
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
}

/* ---------------- 移动端卡片流（< 1000px） ---------------- */

@media (max-width: 999px) {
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
