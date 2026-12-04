<script setup>
/**
 * 证物 1-4 · 被打劫的创意｜洗稿鉴定台
 *
 * 参考页的四组鉴定流程在这里重做：
 * ① 时间线 → ② 主线背景矩阵 → ③ 两张可点的人物关系网 → ④ 五段可前后切换的情节。
 * 每题记录一次选择，四题都答完才可提交；结论只按“与参考答案相同的题数”计分，
 * 四题全中才是 4 / 4。提交后再改答案会先收起结论，可重新提交。
 *
 * 视觉全部使用项目的纸卡 / 档案 / 字体 / 颜色变量，不引入外部 CSS。
 * 参考页左侧的旧档案块与导语由父级 infringement.js 的 caseFile 渲染；
 * 因任务限定只改本文件与 wash.js，这里在本组件挂载时把紧邻的旧导语隐藏起来，
 * 由本组件自带的标题、简介和鉴定台接管，避免编号、日期与重复导语出现在页面上。
 */
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  useId,
  watch,
} from 'vue'
import PaperCard from '@/components/design/PaperCard.vue'
import Pin3D from '@/components/design/Pin3D.vue'
import {
  WASH_COPY,
  WASH_PLOT_STEPS,
  WASH_RELATION,
  WASH_TABS,
  WASH_TOTAL,
} from '@/data/wash.js'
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
const tabs = WASH_TABS
const total = WASH_TOTAL
const relation = WASH_RELATION
const plotSteps = WASH_PLOT_STEPS
const relationSideKeys = ['a', 'b']

const uid = useId()
const headingId = `${uid}-title`
const panelId = `${uid}-panel`

const { isReducedMotion } = useReducedMotion()

const root = ref(null)
const verdictRef = ref(null)

const activeTab = ref(0)
const picks = ref(tabs.map(() => null))
const sceneIndex = ref(0)
const selectedRole = ref(null)
const verdictVisible = ref(false)

const currentTab = computed(() => tabs[activeTab.value] || tabs[0])
const currentScene = computed(() => plotSteps[sceneIndex.value] || plotSteps[0])
const reviewed = computed(() => picks.value.filter((value) => value !== null).length)
const remaining = computed(() => total - reviewed.value)
const progress = computed(() => (reviewed.value / total) * 100)
const canSubmit = computed(() => remaining.value === 0)
const correctCount = computed(() =>
  tabs.reduce(
    (count, tab, index) => count + (picks.value[index] === tab.answer ? 1 : 0),
    0,
  ),
)

const chosenOption = computed(() => {
  const value = picks.value[activeTab.value]
  return currentTab.value.options.find((option) => option.value === value) || null
})
const recordText = computed(() =>
  chosenOption.value
    ? copy.selectedTemplate.replace('{choice}', chosenOption.value.label)
    : '',
)
const roleDetail = computed(() =>
  selectedRole.value === null
    ? copy.relationHint
    : relation.roleDetails[selectedRole.value] || copy.relationHint,
)
const questionId = computed(() => `${uid}-question-${activeTab.value}`)
const submitLabel = computed(() => {
  if (verdictVisible.value) return copy.viewVerdict
  if (remaining.value > 0) {
    return copy.submitRemainingTemplate.replace('{left}', String(remaining.value))
  }
  return copy.submit
})

let completeSent = false
let disposed = false
let legacyLead = null

/* ------------------------------------------------------------------ */
/* Tab / 情节 / 关系节点                                               */
/* ------------------------------------------------------------------ */

function tabDomId(index) {
  return `${uid}-tab-${index}`
}

function setTab(index) {
  if (index < 0 || index >= tabs.length) return
  activeTab.value = index
}

function onTabKeydown(event) {
  let next = null
  if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
    next = (activeTab.value + 1) % tabs.length
  } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
    next = (activeTab.value - 1 + tabs.length) % tabs.length
  } else if (event.key === 'Home') {
    next = 0
  } else if (event.key === 'End') {
    next = tabs.length - 1
  }

  if (next === null) return
  event.preventDefault()
  activeTab.value = next
  nextTick(() => {
    document.getElementById(tabDomId(next))?.focus()
  })
}

function choose(index, value) {
  if (!tabs[index]) return
  picks.value[index] = value
  // 与参考页一致：改判后先收起旧结论，重新提交时再按新答案计分。
  if (verdictVisible.value) verdictVisible.value = false
}

function setScene(index) {
  if (index < 0 || index >= plotSteps.length) return
  sceneIndex.value = index
}

function selectRole(role) {
  if (!Number.isInteger(role) || !relation.roleDetails[role]) return
  selectedRole.value = role
}

/* ------------------------------------------------------------------ */
/* 提交 / 重置                                                        */
/* ------------------------------------------------------------------ */

function scrollBehavior() {
  return isReducedMotion.value ? 'auto' : 'smooth'
}

function focusVerdict() {
  const node = verdictRef.value
  if (!node) return
  try {
    node.focus({ preventScroll: true })
  } catch (error) {
    node.focus()
  }
  node.scrollIntoView({ behavior: scrollBehavior(), block: 'nearest' })
}

function submit() {
  if (!canSubmit.value) return

  if (verdictVisible.value) {
    focusVerdict()
    return
  }

  verdictVisible.value = true
  nextTick(() => {
    if (disposed) return
    focusVerdict()

    if (completeSent) return
    completeSent = true
    emit('complete')
  })
}

function reset() {
  picks.value = tabs.map(() => null)
  activeTab.value = 0
  sceneIndex.value = 0
  selectedRole.value = null
  verdictVisible.value = false

  nextTick(() => {
    if (disposed) return
    document.getElementById(tabDomId(0))?.focus({ preventScroll: true })
    root.value?.scrollIntoView({ behavior: scrollBehavior(), block: 'start' })
  })
}

/* ------------------------------------------------------------------ */
/* 旧版导语 / 档案块：只在 WashTest 旁隐藏                             */
/* ------------------------------------------------------------------ */

function hideLegacyLead() {
  const lead = root.value?.previousElementSibling
  if (!(lead instanceof HTMLElement)) return
  if (!lead.classList.contains('card-lead')) return
  legacyLead = lead
  lead.classList.add('wt-legacy-lead')
}

function restoreLegacyLead() {
  if (!legacyLead) return
  legacyLead.classList.remove('wt-legacy-lead')
  legacyLead = null
}

/* ------------------------------------------------------------------ */
/* 入场时间线（只在 full motion 且 active 时播放）                     */
/* ------------------------------------------------------------------ */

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
    .from(q('.wt-bench'), { y: 24, autoAlpha: 0, duration: 0.62 }, '-=0.32')
    .from(q('.wt-nav'), { y: 10, autoAlpha: 0, duration: 0.36 }, '-=0.38')
    .from(q('.wt-pane'), { y: 12, autoAlpha: 0, duration: 0.4 }, '-=0.26')

  entrance = timeline
  resetEntrance = () => {
    timeline.pause()
    gsap.set(q('.wt-head, .wt-bench, .wt-nav, .wt-pane'), { clearProps: 'all' })
  }

  registerCleanup(() => {
    if (entrance === timeline) {
      entrance = null
      resetEntrance = null
    }
  })

  if (props.active) timeline.play(0)
  else timeline.progress(1)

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
      entrance?.play(0)
      return
    }
    resetEntrance?.()
  },
)

onMounted(() => {
  hideLegacyLead()
})

onBeforeUnmount(() => {
  disposed = true
  restoreLegacyLead()
})
</script>

<template>
  <section
    ref="root"
    class="wt"
    :class="{ 'is-active': active, 'is-reduced': isReducedMotion }"
    :aria-labelledby="headingId"
  >
    <header class="wt-head">
      <p class="wt-eyebrow">{{ copy.eyebrow }}</p>
      <p class="wt-evidence">{{ copy.evidenceTitle }}</p>
      <h3 :id="headingId" class="wt-title">{{ copy.title }}</h3>
      <p class="wt-subtitle">{{ copy.subtitle }}</p>
      <div class="wt-intro">
        <p v-for="(paragraph, index) in copy.intro" :key="`intro-${index}`">
          {{ paragraph }}
        </p>
      </div>
    </header>

    <PaperCard class="wt-bench" as="div" tone="paper">
      <Pin3D class="wt-bench-pin pin-3d--pin-top" size="sm" />

      <div class="wt-nav">
        <div class="wt-nav-top">
          <p class="wt-kicker">{{ copy.benchKicker }}</p>
          <p class="wt-counter" aria-live="polite">
            {{ copy.countLabel }} <strong>{{ reviewed }}</strong> / {{ total }}
          </p>
        </div>

        <div class="wt-tabs" role="tablist" aria-label="洗稿鉴定四项">
          <button
            v-for="(tab, index) in tabs"
            :id="tabDomId(index)"
            :key="tab.id"
            type="button"
            role="tab"
            class="wt-tab"
            :class="{
              'is-active': activeTab === index,
              'is-checked': picks[index] !== null,
            }"
            :tabindex="activeTab === index ? 0 : -1"
            :aria-selected="activeTab === index"
            :aria-controls="panelId"
            @click="setTab(index)"
            @keydown="onTabKeydown"
          >
            <span class="wt-tab-no" aria-hidden="true">{{ tab.no }}</span>
            <span class="wt-tab-name">{{ tab.name }}</span>
            <span
              v-if="picks[index] !== null"
              class="wt-tab-check"
              aria-hidden="true"
            >
              ✓
            </span>
          </button>
        </div>

        <div
          class="wt-progress"
          role="progressbar"
          :aria-label="copy.progressLabel"
          aria-valuemin="0"
          :aria-valuemax="total"
          :aria-valuenow="reviewed"
        >
          <i :style="{ width: `${progress}%` }"></i>
        </div>
      </div>

      <div
        :id="panelId"
        :key="activeTab"
        class="wt-pane"
        role="tabpanel"
        :aria-labelledby="tabDomId(activeTab)"
        tabindex="0"
      >
        <header class="wt-pane-head">
          <h4 class="wt-pane-title">{{ currentTab.name }}</h4>
          <p class="wt-pane-sub">{{ currentTab.subtitle }}</p>
        </header>

        <!-- ① 时间线 -->
        <ol
          v-if="currentTab.kind === 'timeline'"
          class="wt-timeline"
          aria-label="原作与短剧的公开时间线"
        >
          <li
            v-for="event in currentTab.timeline"
            :key="event.side"
            class="wt-event"
          >
            <article class="wt-paper" :class="`is-${event.side}`">
              <span class="wt-paper-label">{{ event.label }}</span>
              <p class="wt-date">{{ event.date }}</p>
              <p class="wt-paper-text">{{ event.text }}</p>
              <p class="wt-paper-note">{{ event.note }}</p>
            </article>
          </li>
        </ol>

        <!-- ② 主线背景矩阵 -->
        <div v-else-if="currentTab.kind === 'matrix'" class="wt-matrix-wrap">
          <table class="wt-matrix">
            <caption class="sr-only">
              主线背景对照：原作与短剧的女主身世、父兄、变故与婚姻
            </caption>
            <thead>
              <tr>
                <th
                  v-for="(cell, index) in currentTab.matrix.head"
                  :key="`head-${index}`"
                  scope="col"
                >
                  {{ cell }}
                </th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="row in currentTab.matrix.rows"
                :key="row.label"
                :class="{ 'is-same': row.same }"
              >
                <th scope="row">{{ row.label }}</th>
                <td>
                  <mark v-if="!row.same">{{ row.a }}</mark>
                  <template v-else>{{ row.a }}</template>
                </td>
                <td>
                  <mark v-if="!row.same">{{ row.b }}</mark>
                  <template v-else>{{ row.b }}</template>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- ③ 两组人物关系网 -->
        <div v-else-if="currentTab.kind === 'relations'" class="wt-relations">
          <div class="wt-networks">
            <div
              v-for="sideKey in relationSideKeys"
              :key="sideKey"
              class="wt-network"
              :class="`is-${sideKey}`"
            >
              <p class="wt-net-label">{{ relation.sides[sideKey].label }}</p>

              <svg
                :viewBox="relation.viewBox"
                role="group"
                :aria-label="`${relation.sides[sideKey].label}，${relation.sides[sideKey].names.join('、')}的人物关系网`"
              >
                <g class="wt-links" aria-hidden="true">
                  <path
                    v-for="(path, linkIndex) in relation.links"
                    :key="`link-${linkIndex}`"
                    :d="path"
                  />
                  <path class="wt-support" :d="relation.supportPath" />
                  <g class="wt-edge-label">
                    <text
                      v-for="label in relation.labels"
                      :key="label.text"
                      :x="label.x"
                      :y="label.y"
                      :text-anchor="label.anchor || 'middle'"
                      :transform="
                        label.rotate
                          ? `rotate(${label.rotate} ${label.x} ${label.y})`
                          : undefined
                      "
                    >
                      {{ label.text }}
                    </text>
                  </g>
                </g>

                <g
                  v-for="(node, index) in relation.nodes"
                  :key="node.role"
                  class="wt-node"
                  :class="{
                    'is-match': selectedRole === node.role,
                    'is-dim': selectedRole !== null && selectedRole !== node.role,
                  }"
                  role="button"
                  tabindex="0"
                  :aria-pressed="selectedRole === node.role"
                  :aria-label="`${relation.sides[sideKey].names[index]}，${node.roleLabel}，查看角色说明`"
                  @click="selectRole(node.role)"
                  @keydown.enter.prevent="selectRole(node.role)"
                  @keydown.space.prevent="selectRole(node.role)"
                >
                  <rect
                    :x="node.x - 60"
                    :y="node.y - 27"
                    width="120"
                    height="54"
                    rx="8"
                  />
                  <text
                    :x="node.x"
                    :y="node.y - 2"
                    class="wt-node-name"
                  >
                    {{ relation.sides[sideKey].names[index] }}
                  </text>
                  <text
                    :x="node.x"
                    :y="node.y + 17"
                    class="wt-node-role"
                  >
                    {{ node.roleLabel }}
                  </text>
                </g>
              </svg>
            </div>
          </div>

          <div class="wt-roleinfo" aria-live="polite" aria-atomic="true">
            <span class="wt-roleinfo-label">{{ copy.relationRoleLabel }}</span>
            <p>{{ roleDetail }}</p>
          </div>
        </div>

        <!-- ④ 五段情节推进 -->
        <div v-else class="wt-plot">
          <div class="wt-scene-tabs" role="group" aria-label="五个情节点">
            <button
              v-for="(step, index) in plotSteps"
              :key="step.id"
              type="button"
              class="wt-scene-tab"
              :class="{ 'is-active': sceneIndex === index }"
              :aria-pressed="sceneIndex === index"
              @click="setScene(index)"
            >
              <span class="wt-scene-no">{{ step.no }}</span>
              <span class="wt-scene-name">{{ step.title }}</span>
            </button>
          </div>

          <h5 class="wt-scene-title">
            <span>{{ currentScene.no }}</span>
            {{ currentScene.title }}
          </h5>

          <div class="wt-pair">
            <article class="wt-paper is-a">
              <span class="wt-paper-label">{{ copy.sideA }}</span>
              <p class="wt-paper-text">{{ currentScene.a }}</p>
            </article>
            <article class="wt-paper is-b">
              <span class="wt-paper-label">{{ copy.sideB }}</span>
              <p class="wt-paper-text">{{ currentScene.b }}</p>
            </article>
          </div>

          <div class="wt-scene-controls">
            <button
              type="button"
              class="wt-scene-btn"
              :disabled="sceneIndex === 0"
              @click="setScene(sceneIndex - 1)"
            >
              {{ copy.scenePrev }}
            </button>
            <span class="wt-scene-count" aria-live="polite">
              {{ sceneIndex + 1 }} / {{ plotSteps.length }}
            </span>
            <button
              type="button"
              class="wt-scene-btn"
              :disabled="sceneIndex === plotSteps.length - 1"
              @click="setScene(sceneIndex + 1)"
            >
              {{ copy.sceneNext }}
            </button>
          </div>
        </div>

        <div class="wt-focus">
          <span class="wt-focus-label">{{ copy.focusLabel }}：</span>
          <p>{{ currentTab.focus }}</p>
        </div>

        <div class="wt-question">
          <p :id="questionId" class="wt-question-text">
            {{ currentTab.question }}
          </p>
          <div
            class="wt-options"
            role="group"
            :aria-labelledby="questionId"
          >
            <button
              v-for="option in currentTab.options"
              :key="option.value"
              type="button"
              class="wt-option"
              :class="{ 'is-on': picks[activeTab] === option.value }"
              :aria-pressed="picks[activeTab] === option.value"
              @click="choose(activeTab, option.value)"
            >
              <span
                v-if="picks[activeTab] === option.value"
                class="wt-option-check"
                aria-hidden="true"
              >
                ✓
              </span>
              <span>{{ option.label }}</span>
            </button>
          </div>
          <p v-if="recordText" class="wt-record" aria-live="polite">
            {{ recordText }}
          </p>
        </div>

        <div class="wt-stepnav">
          <button
            type="button"
            class="wt-stepbtn"
            :disabled="activeTab === 0"
            @click="setTab(activeTab - 1)"
          >
            {{ copy.prevTab }}
          </button>

          <button
            v-if="activeTab < total - 1"
            type="button"
            class="wt-stepbtn wt-stepbtn--next"
            @click="setTab(activeTab + 1)"
          >
            {{ copy.nextTab }}
          </button>
          <button
            v-else
            type="button"
            class="wt-submit"
            :disabled="!canSubmit"
            @click="submit"
          >
            {{ submitLabel }}
          </button>
        </div>
      </div>
    </PaperCard>

    <section
      v-if="verdictVisible"
      ref="verdictRef"
      class="wt-verdict"
      tabindex="-1"
      role="region"
      aria-label="鉴定结论"
    >
      <p class="wt-verdict-eyebrow">{{ copy.verdictEyebrow }}</p>
      <p class="wt-verdict-stamp">{{ copy.verdictStamp }}</p>
      <p class="wt-verdict-court">{{ copy.verdictHtml }}</p>
      <p class="wt-score">
        <span class="wt-score-label">{{ copy.scorePrefix }}</span
        ><span class="wt-score-value"
          ><strong>{{ correctCount }} / {{ total }}</strong
          >{{ copy.scoreSuffix }}</span
        >
      </p>
      <p class="wt-verdict-note">{{ copy.verdictNote }}</p>
      <button type="button" class="wt-reset" @click="reset">
        {{ copy.reset }}
      </button>
    </section>

    <footer class="wt-foot">
      <p class="wt-material">{{ copy.materialNote }}</p>
    </footer>
  </section>
</template>

<style scoped>
/* ---------- 台面 ---------- */

.wt {
  --wt-a: var(--gold);
  --wt-b: var(--alert-text);
  --wt-wine: color-mix(in srgb, var(--alert) 62%, var(--ink));
  --wt-wine-deep: color-mix(in srgb, var(--alert) 78%, #120806);
  --wt-cream: #fbf6ea;
  --wt-dim-strong: color-mix(in srgb, var(--ink-dim) 80%, var(--ink));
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

/* ---------- 标题与简介 ---------- */

.wt-head {
  position: relative;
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

.wt-eyebrow {
  color: var(--gold);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.18em;
  line-height: 1.6;
}

.wt-evidence {
  margin-top: 0.55rem;
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: clamp(1.22rem, 1.08rem + 0.5vw, 1.48rem);
  font-weight: 600;
  line-height: 1.55;
}

.wt-title {
  margin-top: 0.5rem;
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: clamp(1.45rem, 1.18rem + 1.1vw, 2.05rem);
  font-weight: 600;
  line-height: 1.32;
  letter-spacing: 0.01em;
  text-wrap: balance;
  overflow-wrap: anywhere;
}

.wt-subtitle {
  margin-top: 0.5rem;
  color: var(--ink);
  font-family: var(--font-kai);
  font-size: clamp(0.98rem, 0.92rem + 0.3vw, 1.14rem);
  letter-spacing: 0.03em;
  line-height: 1.65;
  text-wrap: pretty;
}

.wt-intro {
  max-width: 54rem;
  margin-top: 0.9rem;
}

.wt-intro p {
  color: var(--wt-dim-strong);
  font-size: clamp(0.92rem, 0.89rem + 0.15vw, 1rem);
  line-height: 1.95;
  text-wrap: pretty;
}

.wt-intro p + p {
  margin-top: 0.35rem;
}

/* ---------- 鉴定台 ---------- */

.wt-bench.paper-card-3d {
  --pc-radius: var(--radius-panel);
  position: relative;
  margin-top: clamp(1.5rem, 3vw, 2.25rem);
  padding: clamp(1rem, 0.72rem + 1.5vw, 1.6rem);
  box-shadow: var(--shadow-2);
}

.wt-bench-pin {
  z-index: 5;
}

.wt-nav {
  padding-bottom: 0.9rem;
  border-bottom: 1px dashed color-mix(in srgb, var(--line) 82%, transparent);
}

.wt-nav-top {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.35rem 1rem;
}

.wt-kicker {
  color: var(--ink-dim);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.1em;
  line-height: 1.6;
}

.wt-counter {
  color: var(--ink-dim);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.04em;
  line-height: 1.6;
  white-space: nowrap;
}

.wt-counter strong {
  color: var(--ink);
  font-size: 0.95rem;
}

.wt-tabs {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.4rem;
  margin-top: 0.8rem;
}

.wt-tab {
  display: flex;
  min-width: 0;
  align-items: baseline;
  gap: 0.42rem;
  padding: 0.58rem 0.65rem;
  border: 1px solid transparent;
  border-radius: var(--radius-sm);
  color: var(--ink-dim);
  background: transparent;
  text-align: left;
  line-height: 1.45;
  transition:
    color var(--duration-fast) var(--ease-out),
    border-color var(--duration-fast) var(--ease-out),
    background-color var(--duration-fast) var(--ease-out),
    box-shadow var(--duration-fast) var(--ease-out);
}

.wt-tab:hover {
  border-color: color-mix(in srgb, var(--gold) 38%, var(--line));
  color: var(--ink);
  background: var(--ink-soft);
}

.wt-tab.is-active {
  border-color: color-mix(in srgb, var(--gold) 56%, var(--line));
  background: var(--accent-soft);
  color: var(--ink);
  box-shadow: inset 0 -2px 0 var(--gold);
}

.wt-tab-no {
  flex: 0 0 auto;
  color: var(--gold);
  font-family: var(--font-mono);
  font-size: 0.66rem;
  letter-spacing: 0.06em;
}

.wt-tab-name {
  min-width: 0;
  overflow: hidden;
  font-size: 0.84rem;
  letter-spacing: 0.02em;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wt-tab-check {
  flex: 0 0 auto;
  margin-left: 0.12rem;
  color: var(--accent);
  font-family: var(--font-mono);
  font-size: 0.78rem;
  line-height: 1;
}

.wt-progress {
  position: relative;
  height: 3px;
  margin-top: 0.72rem;
  overflow: hidden;
  border-radius: var(--radius-pill);
  background: color-mix(in srgb, var(--line) 70%, transparent);
}

.wt-progress i {
  display: block;
  width: 0;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, var(--gold), var(--accent));
  transition: width 0.35s var(--ease-out);
}

/* ---------- 面板 ---------- */

.wt-pane {
  min-height: clamp(19rem, 33vh, 25rem);
  padding-top: clamp(1.1rem, 2.2vw, 1.6rem);
  animation: wt-pane-in 0.34s var(--ease-out) both;
}

.wt-pane:focus-visible {
  outline-offset: 6px;
}

@keyframes wt-pane-in {
  from {
    opacity: 0;
    transform: translateY(6px);
  }

  to {
    opacity: 1;
    transform: none;
  }
}

.wt-pane-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.15rem 0.8rem;
  padding-bottom: 0.75rem;
  border-bottom: 1px dashed color-mix(in srgb, var(--line) 82%, transparent);
}

.wt-pane-title {
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: clamp(1.12rem, 1.02rem + 0.4vw, 1.35rem);
  font-weight: 600;
  line-height: 1.4;
  letter-spacing: 0.01em;
}

.wt-pane-sub {
  color: var(--wt-dim-strong);
  font-family: var(--font-kai);
  font-size: 0.86rem;
  line-height: 1.6;
}

/* ---------- 纸页 / 时间线 ---------- */

.wt-paper {
  min-width: 0;
  height: 100%;
  padding: 0.9rem 1rem;
  border: 1px solid color-mix(in srgb, var(--line) 88%, transparent);
  border-top: 2px solid var(--wt-a);
  border-radius: var(--radius-sm);
  background:
    linear-gradient(
      180deg,
      color-mix(in srgb, var(--paper-2) 94%, var(--gold) 6%) 0%,
      var(--paper-2) 100%
    );
}

.wt-paper.is-b {
  border-top-color: var(--wt-b);
  background:
    linear-gradient(
      180deg,
      color-mix(in srgb, var(--paper-2) 94%, var(--alert) 6%) 0%,
      var(--paper-2) 100%
    );
}

.wt-paper-label {
  display: block;
  color: var(--wt-a);
  font-family: var(--font-mono);
  font-size: 0.66rem;
  letter-spacing: 0.09em;
  line-height: 1.65;
}

.wt-paper.is-b .wt-paper-label {
  color: var(--wt-b);
}

.wt-paper-text {
  margin-top: 0.34rem;
  color: var(--ink);
  font-size: 0.9rem;
  line-height: 1.9;
  text-wrap: pretty;
}

.wt-paper-note {
  margin-top: 0.4rem;
  color: var(--wt-dim-strong);
  font-size: 0.78rem;
  line-height: 1.7;
}

.wt-paper-note::before {
  content: "∕ ";
  color: var(--gold);
}

.wt-timeline {
  position: relative;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: clamp(0.8rem, 2vw, 1.4rem);
  margin-top: 1.1rem;
}

.wt-timeline::before {
  content: "";
  position: absolute;
  top: 1.05rem;
  right: 8%;
  left: 8%;
  height: 1px;
  background: linear-gradient(90deg, var(--gold), var(--line), var(--alert));
  opacity: 0.55;
}

.wt-event {
  position: relative;
  min-width: 0;
  padding-top: 1.4rem;
}

.wt-event::before {
  content: "";
  position: absolute;
  top: 0.75rem;
  left: 50%;
  width: 0.6rem;
  height: 0.6rem;
  border: 2px solid var(--accent);
  border-radius: 50%;
  background: var(--paper);
  transform: translateX(-50%);
}

.wt-event:last-child::before {
  border-color: var(--alert);
}

.wt-date {
  color: var(--gold);
  font-family: var(--font-mono);
  font-size: clamp(1.25rem, 1rem + 1.1vw, 1.78rem);
  letter-spacing: 0.01em;
  line-height: 1.3;
}

.wt-event:last-child .wt-date {
  color: var(--wt-b);
}

/* ---------- 背景矩阵 ---------- */

.wt-matrix-wrap {
  margin-top: 1rem;
}

.wt-matrix {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
}

.wt-matrix th,
.wt-matrix td {
  padding: 0.76rem 0.6rem;
  border-bottom: 1px solid color-mix(in srgb, var(--line) 78%, transparent);
  vertical-align: top;
  text-align: left;
  overflow-wrap: anywhere;
}

.wt-matrix thead th {
  border-bottom-color: var(--line-strong);
  color: var(--ink-dim);
  font-family: var(--font-mono);
  font-size: 0.67rem;
  font-weight: 400;
  letter-spacing: 0.04em;
  line-height: 1.6;
}

.wt-matrix thead th:nth-child(2) {
  color: var(--wt-a);
}

.wt-matrix thead th:nth-child(3) {
  color: var(--wt-b);
}

.wt-matrix tbody th {
  width: 16%;
  color: var(--ink-dim);
  font-family: var(--font-kai);
  font-size: 0.8rem;
  font-weight: 400;
  line-height: 1.8;
}

.wt-matrix td {
  color: var(--ink);
  font-size: 0.83rem;
  line-height: 1.8;
}

.wt-matrix tr.is-same td {
  color: var(--wt-dim-strong);
}

.wt-matrix mark {
  padding: 0.05em 0.16em;
  border-bottom: 1px solid color-mix(in srgb, var(--gold) 72%, transparent);
  background: color-mix(in srgb, var(--gold) 14%, transparent);
  color: inherit;
}

.wt-matrix td:last-child mark {
  border-bottom-color: color-mix(in srgb, var(--alert) 62%, transparent);
  background: color-mix(in srgb, var(--alert) 11%, transparent);
}

/* ---------- 人物关系网 ---------- */

.wt-networks {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: clamp(0.8rem, 2vw, 1.15rem);
  margin-top: 0.9rem;
}

.wt-network {
  min-width: 0;
  padding: 0.55rem 0.55rem 0.4rem;
  border: 1px solid color-mix(in srgb, var(--gold) 30%, var(--line));
  border-radius: var(--radius-md);
  background:
    linear-gradient(
      180deg,
      color-mix(in srgb, var(--paper-2) 95%, var(--gold) 5%) 0%,
      var(--paper-2) 100%
    );
}

.wt-network.is-b {
  border-color: color-mix(in srgb, var(--alert) 30%, var(--line));
  background:
    linear-gradient(
      180deg,
      color-mix(in srgb, var(--paper-2) 95%, var(--alert) 5%) 0%,
      var(--paper-2) 100%
    );
}

.wt-net-label {
  padding-left: 0.22rem;
  color: var(--wt-a);
  font-family: var(--font-mono);
  font-size: 0.64rem;
  letter-spacing: 0.11em;
  line-height: 1.6;
}

.wt-network.is-b .wt-net-label {
  color: var(--wt-b);
}

.wt-network svg {
  display: block;
  width: 100%;
  max-width: 28rem;
  height: auto;
  margin: 0.1rem auto 0;
}

.wt-links path {
  fill: none;
  stroke: color-mix(in srgb, var(--gold) 52%, var(--ink-dim));
  stroke-width: 1.4;
  opacity: 0.72;
}

.wt-network.is-b .wt-links path {
  stroke: color-mix(in srgb, var(--alert) 52%, var(--ink-dim));
}

.wt-links .wt-support {
  stroke-dasharray: 4 4;
  opacity: 0.5;
}

.wt-edge-label text {
  fill: var(--wt-dim-strong);
  font-family: var(--font-sans);
  font-size: 12px;
}

.wt-node {
  cursor: pointer;
  outline: none;
  transition: opacity var(--duration-fast) var(--ease-out);
}

.wt-node rect {
  fill: color-mix(in srgb, var(--paper) 82%, var(--paper-2));
  stroke: color-mix(in srgb, var(--gold) 48%, var(--line));
  stroke-width: 1.2;
  transition:
    fill var(--duration-fast) var(--ease-out),
    stroke var(--duration-fast) var(--ease-out),
    stroke-width var(--duration-fast) var(--ease-out);
}

.wt-network.is-b .wt-node rect {
  stroke: color-mix(in srgb, var(--alert) 45%, var(--line));
}

.wt-node-name {
  fill: var(--wt-a);
  font-family: var(--font-serif);
  font-size: 16px;
  font-weight: 700;
  text-anchor: middle;
  pointer-events: none;
}

.wt-network.is-b .wt-node-name {
  fill: var(--wt-b);
}

.wt-node-role {
  fill: var(--wt-dim-strong);
  font-family: var(--font-sans);
  font-size: 11px;
  text-anchor: middle;
  pointer-events: none;
}

.wt-node:hover rect,
.wt-node:focus-visible rect {
  stroke: var(--gold);
  stroke-width: 2.4;
}

.wt-network.is-b .wt-node:hover rect,
.wt-network.is-b .wt-node:focus-visible rect {
  stroke: var(--alert);
}

.wt-node.is-match rect {
  fill: color-mix(in srgb, var(--gold) 18%, var(--paper-2));
  stroke: var(--gold);
  stroke-width: 2;
}

.wt-network.is-b .wt-node.is-match rect {
  fill: color-mix(in srgb, var(--alert) 14%, var(--paper-2));
  stroke: var(--alert);
}

.wt-node.is-match .wt-node-name {
  fill: var(--ink);
}

.wt-node.is-dim {
  opacity: 0.3;
}

.wt-roleinfo {
  margin-top: 0.8rem;
  padding: 0.7rem 0.85rem;
  border: 1px dashed color-mix(in srgb, var(--gold) 36%, var(--line));
  border-radius: var(--radius-sm);
  background: var(--ink-soft);
  text-align: center;
}

.wt-roleinfo-label {
  display: block;
  color: var(--gold);
  font-family: var(--font-mono);
  font-size: 0.6rem;
  letter-spacing: 0.12em;
  line-height: 1.6;
}

.wt-roleinfo p {
  margin-top: 0.22rem;
  color: var(--wt-dim-strong);
  font-size: 0.84rem;
  line-height: 1.8;
  text-wrap: pretty;
}

/* ---------- 情节推进 ---------- */

.wt-scene-tabs {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 0.35rem;
  margin-top: 0.9rem;
}

.wt-scene-tab {
  min-width: 0;
  padding: 0.48rem 0.18rem 0.42rem;
  border: 1px solid color-mix(in srgb, var(--line) 84%, transparent);
  border-radius: var(--radius-xs);
  color: var(--ink-dim);
  background: transparent;
  text-align: center;
  line-height: 1.3;
  transition:
    color var(--duration-fast) var(--ease-out),
    border-color var(--duration-fast) var(--ease-out),
    background-color var(--duration-fast) var(--ease-out);
}

.wt-scene-tab:hover {
  border-color: color-mix(in srgb, var(--gold) 44%, var(--line));
  color: var(--ink);
}

.wt-scene-tab.is-active {
  border-color: var(--gold);
  background: var(--accent-soft);
  color: var(--ink);
  box-shadow: inset 0 -2px 0 var(--gold);
}

.wt-scene-no {
  display: block;
  color: var(--gold);
  font-family: var(--font-mono);
  font-size: 0.6rem;
  letter-spacing: 0.05em;
  line-height: 1.5;
}

.wt-scene-name {
  display: block;
  overflow: hidden;
  font-size: 0.73rem;
  letter-spacing: 0.01em;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wt-scene-title {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
  margin-top: 0.9rem;
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: 1.02rem;
  font-weight: 600;
  line-height: 1.5;
}

.wt-scene-title span {
  color: var(--gold);
  font-family: var(--font-mono);
  font-size: 0.7rem;
  font-weight: 400;
  letter-spacing: 0.06em;
}

.wt-pair {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
  margin-top: 0.6rem;
}

.wt-scene-controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.7rem;
  margin-top: 0.75rem;
}

.wt-scene-btn {
  min-height: 2.15rem;
  padding: 0.32rem 0.8rem;
  border: 1px solid color-mix(in srgb, var(--gold) 34%, var(--line));
  border-radius: var(--radius-button);
  color: var(--ink);
  background: transparent;
  font-size: 0.78rem;
  line-height: 1.4;
  transition:
    color var(--duration-fast) var(--ease-out),
    border-color var(--duration-fast) var(--ease-out),
    background-color var(--duration-fast) var(--ease-out);
}

.wt-scene-btn:hover:not(:disabled) {
  border-color: var(--accent);
  color: var(--accent);
  background: var(--ink-soft);
}

.wt-scene-btn:disabled {
  opacity: 0.4;
}

.wt-scene-count {
  color: var(--ink-dim);
  font-family: var(--font-mono);
  font-size: 0.72rem;
  letter-spacing: 0.04em;
  white-space: nowrap;
}

/* ---------- 比对要点 / 选择 ---------- */

.wt-focus {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.25rem 0.6rem;
  margin-top: 1.05rem;
  padding: 0.55rem 0.8rem;
  border-left: 2px solid var(--gold);
  background: var(--gold-soft);
}

.wt-focus-label {
  flex: 0 0 auto;
  color: var(--gold);
  font-family: var(--font-mono);
  font-size: 0.62rem;
  letter-spacing: 0.12em;
  line-height: 1.7;
}

.wt-focus p {
  flex: 1 1 18rem;
  min-width: 0;
  color: var(--wt-dim-strong);
  font-size: 0.82rem;
  line-height: 1.85;
  text-wrap: pretty;
}

.wt-question {
  margin-top: 1rem;
  padding-top: 0.85rem;
  border-top: 1px dashed color-mix(in srgb, var(--line) 82%, transparent);
}

.wt-question-text {
  color: var(--ink);
  font-size: clamp(0.96rem, 0.92rem + 0.2vw, 1.05rem);
  font-weight: 600;
  line-height: 1.7;
  text-wrap: pretty;
}

.wt-options {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.55rem;
  margin-top: 0.65rem;
}

.wt-option {
  display: flex;
  min-height: 2.7rem;
  min-width: 0;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  padding: 0.5rem 0.75rem;
  border: 1px solid color-mix(in srgb, var(--gold) 40%, var(--line));
  border-radius: var(--radius-button);
  color: var(--ink);
  background: color-mix(in srgb, var(--paper) 68%, transparent);
  font-size: 0.86rem;
  letter-spacing: 0.01em;
  line-height: 1.5;
  text-align: center;
  transition:
    color var(--duration-fast) var(--ease-out),
    border-color var(--duration-fast) var(--ease-out),
    background-color var(--duration-fast) var(--ease-out),
    box-shadow var(--duration-fast) var(--ease-out);
}

.wt-option:hover {
  border-color: var(--accent);
  color: var(--accent);
}

.wt-option.is-on {
  border-color: var(--wt-wine-deep);
  background: var(--wt-wine-deep);
  color: var(--wt-cream);
  font-weight: 700;
  box-shadow: 0 8px 18px -16px var(--shadow-color);
}

.wt-option-check {
  flex: 0 0 auto;
  font-family: var(--font-mono);
  font-size: 0.82em;
  line-height: 1;
}

.wt-record {
  margin-top: 0.45rem;
  color: var(--ink-dim);
  font-family: var(--font-mono);
  font-size: 0.68rem;
  letter-spacing: 0.02em;
  line-height: 1.6;
}

/* ---------- 上一项 / 下一项 / 提交 ---------- */

.wt-stepnav {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.65rem;
  margin-top: 1.1rem;
  padding-top: 0.9rem;
  border-top: 1px solid color-mix(in srgb, var(--line) 82%, transparent);
}

.wt-stepbtn {
  min-height: 2.5rem;
  padding: 0.5rem 0.95rem;
  border: 1px solid color-mix(in srgb, var(--line) 86%, transparent);
  border-radius: var(--radius-button);
  color: var(--ink);
  background: transparent;
  font-size: 0.82rem;
  line-height: 1.5;
  transition:
    color var(--duration-fast) var(--ease-out),
    border-color var(--duration-fast) var(--ease-out),
    background-color var(--duration-fast) var(--ease-out);
}

.wt-stepbtn:hover:not(:disabled) {
  border-color: var(--accent);
  color: var(--accent);
  background: var(--ink-soft);
}

.wt-stepbtn:disabled {
  opacity: 0.4;
}

.wt-stepbtn--next {
  margin-left: auto;
}

.wt-submit {
  min-height: 2.75rem;
  margin-left: auto;
  padding: 0.6rem 1.2rem;
  border: 1px solid color-mix(in srgb, var(--gold) 52%, transparent);
  border-radius: var(--radius-button);
  background: var(--wt-wine-deep);
  color: var(--wt-cream);
  font-family: var(--font-serif);
  font-size: 0.84rem;
  letter-spacing: 0.05em;
  line-height: 1.5;
  text-align: center;
  transition:
    filter var(--duration-fast) var(--ease-out),
    opacity var(--duration-fast) var(--ease-out),
    color var(--duration-fast) var(--ease-out);
}

.wt-submit:hover:not(:disabled) {
  filter: brightness(1.1);
}

.wt-submit:disabled {
  border-color: color-mix(in srgb, var(--line) 86%, transparent);
  background: color-mix(in srgb, var(--ink) 5%, transparent);
  color: var(--wt-dim-strong);
  cursor: not-allowed;
}

/* ---------- 结论 ---------- */

.wt-verdict {
  position: relative;
  margin-top: clamp(1.5rem, 3vw, 2.2rem);
  padding: clamp(1.35rem, 1rem + 2vw, 2.2rem);
  border: 1px solid color-mix(in srgb, var(--alert) 38%, var(--line));
  border-radius: var(--radius-panel);
  background:
    linear-gradient(
      180deg,
      color-mix(in srgb, var(--paper) 90%, var(--gold) 10%) 0%,
      var(--paper) 58%,
      color-mix(in srgb, var(--paper) 94%, var(--bg) 6%) 100%
    );
  box-shadow: var(--shadow-2);
  text-align: center;
  scroll-margin-top: 1.25rem;
  animation: wt-verdict-in 0.52s var(--ease-out) both;
}

.wt-verdict::before {
  content: "";
  position: absolute;
  inset: 0.4rem;
  border: 1px solid color-mix(in srgb, var(--gold) 20%, transparent);
  border-radius: calc(var(--radius-panel) - 8px);
  pointer-events: none;
}

.wt-verdict:focus-visible {
  outline-offset: 6px;
}

@keyframes wt-verdict-in {
  from {
    opacity: 0;
    transform: translateY(10px);
  }

  to {
    opacity: 1;
    transform: none;
  }
}

.wt-verdict-eyebrow {
  position: relative;
  color: var(--gold);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.18em;
  line-height: 1.6;
}

.wt-verdict-stamp {
  position: relative;
  display: inline-block;
  margin: 1.1rem 0 0.55rem;
  padding: 0.28rem 1.1rem;
  border: 2px solid var(--alert-text);
  border-radius: 4px;
  color: var(--alert-text);
  font-family: var(--font-kai);
  font-size: clamp(1.35rem, 1.1rem + 1.1vw, 1.85rem);
  letter-spacing: 0.16em;
  line-height: 1.4;
  transform: rotate(-2.5deg);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--alert-text) 34%, transparent);
}

.wt-verdict-court {
  position: relative;
  max-width: 47rem;
  margin: 0.85rem auto 0;
  color: var(--ink);
  font-size: 0.92rem;
  line-height: 1.95;
  text-wrap: pretty;
}

.wt-score {
  position: relative;
  margin-top: 1.15rem;
  color: var(--ink);
  font-family: var(--font-kai);
  font-size: clamp(1rem, 0.94rem + 0.3vw, 1.12rem);
  line-height: 1.8;
  text-wrap: pretty;
}

.wt-score-value {
  white-space: nowrap;
}

.wt-score strong {
  color: var(--wt-wine);
  font-family: var(--font-mono);
  font-size: 1.16em;
  font-weight: 700;
}

.wt-score-note {
  position: relative;
  margin-top: 0.3rem;
  color: var(--ink-dim);
  font-size: 0.72rem;
  line-height: 1.7;
}

.wt-verdict-note {
  position: relative;
  max-width: 46rem;
  margin: 1.05rem auto 0;
  padding-top: 0.85rem;
  border-top: 1px dashed color-mix(in srgb, var(--line) 80%, transparent);
  color: var(--ink-dim);
  font-size: 0.78rem;
  line-height: 1.85;
  text-wrap: pretty;
}

.wt-reset {
  position: relative;
  min-height: 2.6rem;
  margin-top: 1.15rem;
  padding: 0.5rem 1.35rem;
  border: 1px solid color-mix(in srgb, var(--gold) 46%, var(--line));
  border-radius: var(--radius-button);
  color: var(--ink);
  background: color-mix(in srgb, var(--paper) 58%, transparent);
  font-family: var(--font-kai);
  font-size: 0.94rem;
  letter-spacing: 0.08em;
  line-height: 1.5;
  transition:
    color var(--duration-fast) var(--ease-out),
    border-color var(--duration-fast) var(--ease-out),
    background-color var(--duration-fast) var(--ease-out);
}

.wt-reset:hover {
  border-color: var(--accent);
  color: var(--accent);
  background: var(--ink-soft);
}

/* ---------- 材料说明 ---------- */

.wt-foot {
  max-width: 56rem;
  margin: clamp(1rem, 2.4vw, 1.5rem) auto 0;
}

.wt-material {
  padding-top: 0.8rem;
  border-top: 1px dashed color-mix(in srgb, var(--line) 72%, transparent);
  color: var(--ink-dim);
  font-family: var(--font-sans);
  font-size: 0.75rem;
  line-height: 1.85;
  text-wrap: pretty;
}

/* ---------- 减弱动效 ---------- */

.wt.is-reduced .wt-pane,
.wt.is-reduced .wt-verdict {
  animation: none;
}

.wt.is-reduced .wt-progress i,
.wt.is-reduced .wt-tab,
.wt.is-reduced .wt-node,
.wt.is-reduced .wt-node rect,
.wt.is-reduced .wt-option,
.wt.is-reduced .wt-stepbtn,
.wt.is-reduced .wt-submit {
  transition: none;
}

@media (prefers-reduced-motion: reduce) {
  .wt-pane,
  .wt-verdict {
    animation: none;
  }

  .wt-progress i,
  .wt-tab,
  .wt-node,
  .wt-node rect,
  .wt-option,
  .wt-stepbtn,
  .wt-submit {
    transition: none;
  }
}

/* ---------- 响应式 ---------- */

@media (max-width: 760px) {
  .wt-networks {
    grid-template-columns: minmax(0, 1fr);
  }

  .wt-network {
    max-width: 30rem;
    margin-inline: auto;
  }
}

@media (max-width: 640px) {
  .wt-tabs {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .wt-pane {
    min-height: 0;
  }

  .wt-timeline {
    grid-template-columns: minmax(0, 1fr);
    gap: 1rem;
  }

  .wt-timeline::before {
    top: 0.4rem;
    right: auto;
    bottom: 0.4rem;
    left: 0.35rem;
    width: 1px;
    height: auto;
    background: linear-gradient(180deg, var(--gold), var(--line), var(--alert));
  }

  .wt-event {
    padding-top: 0;
    padding-left: 1.5rem;
  }

  .wt-event::before {
    top: 1rem;
    left: 0.35rem;
    transform: translateX(-50%);
  }

  .wt-scene-tabs {
    gap: 0.25rem;
  }

  .wt-scene-tab {
    padding-inline: 0.1rem;
  }

  .wt-scene-name {
    font-size: 0.68rem;
  }

  .wt-pair {
    grid-template-columns: minmax(0, 1fr);
  }

  .wt-matrix th,
  .wt-matrix td {
    padding: 0.62rem 0.42rem;
  }

  .wt-matrix thead th {
    font-size: 0.62rem;
  }

  .wt-matrix tbody th {
    width: 17%;
    font-size: 0.74rem;
  }

  .wt-matrix td {
    font-size: 0.76rem;
  }

  .wt-stepnav {
    gap: 0.5rem;
  }

  .wt-stepbtn {
    flex: 1 1 0;
    min-width: 0;
    padding-inline: 0.55rem;
    text-align: center;
  }

  .wt-stepbtn--next,
  .wt-submit {
    margin-left: 0;
  }

  .wt-submit {
    width: 100%;
    flex: 0 0 100%;
    order: 3;
  }
}

@media (max-width: 520px) {
  .wt-bench.paper-card-3d {
    --pc-radius: var(--radius-md);
    padding: 0.9rem 0.8rem;
  }

  .wt-nav-top {
    align-items: flex-start;
  }

  .wt-kicker {
    display: none;
  }

  .wt-counter {
    margin-left: auto;
  }

  .wt-network {
    padding: 0.45rem 0.4rem 0.3rem;
  }

  .wt-node-role {
    font-size: 12px;
  }

  .wt-edge-label text {
    font-size: 12.5px;
  }

  .wt-scene-name {
    font-size: 0.64rem;
  }

  .wt-scene-no {
    font-size: 0.56rem;
  }

  .wt-options {
    gap: 0.45rem;
  }

  .wt-option {
    padding-inline: 0.45rem;
    font-size: 0.82rem;
  }

  .wt-verdict {
    padding: 1.2rem 0.9rem;
  }

  .wt-verdict-stamp {
    font-size: 1.32rem;
    letter-spacing: 0.13em;
  }

  .wt-score {
    font-size: 0.92rem;
    line-height: 1.8;
  }

  .wt-score-label,
  .wt-score-value {
    display: block;
  }

  .wt-score-value {
    margin-top: 0.2rem;
    font-size: 1.06rem;
  }
}
</style>

<style>
/* 旧版 wash 导语与案例档案由 infringement.js 的 cardFile 渲染。
   本组件用参考页的标题、简介和鉴定台接管内容；只隐藏紧邻 WashTest 的旧导语，
   不影响其它证物。:has 覆盖首屏、JS 类名兜底老浏览器。 */
.card-lead:has(+ .wt),
.card-lead.wt-legacy-lead {
  display: none !important;
}
</style>
