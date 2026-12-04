<script setup>
import { nextTick, ref } from 'vue'
import ChapterShell from '@/components/layout/ChapterShell.vue'
import SectionSubhead from '@/components/ui/SectionSubhead.vue'
import IntakeEvidence from '@/components/chapters/intake/IntakeEvidence.vue'
import CourtroomExperience from '@/components/chapters/intake/CourtroomExperience.vue'
import { useSceneNav } from '@/composables/useSceneNav.js'
import { useReducedMotion } from '@/composables/useReducedMotion.js'
import {
  ALERT,
  COURT_ENTRY,
  EVIDENCE_1,
  FOLLOWUP,
  META,
  NEXT_CTA,
  RECORD_1,
  REPORT,
} from '@/data/chapters/intake.js'

/**
 * 案件导览 intake —— 报案页。
 *
 * 顺序（FIX-H）：
 *   kicker → 警示说明（#before-title）→ 大字报案标题 → 庭审入口
 *   → 旧举报标题 / lead → 七海案记录（含证物 1-1）→ 证物后文案 → 下一幕 CTA。
 *
 * 庭审 overlay 由本页按钮打开；收到 finish 只关层并滚回报案标题，
 * 不自动切幕，也不在 finish 里 pin 证据组。
 * 末尾 CTA 是唯一推进入口，场景模式走 completeAndGo('homogeneous')。
 */

const { completeAndGo } = useSceneNav()
const { isReducedMotion } = useReducedMotion()

const courtOpen = ref(false)
const reportHeadRef = ref(null)

function openCourt() {
  courtOpen.value = true
}

function scrollToReport() {
  const target = reportHeadRef.value
  if (!target) return

  try {
    target.scrollIntoView({
      behavior: isReducedMotion.value ? 'auto' : 'smooth',
      block: 'start',
    })
  } catch (error) {
    /* 老浏览器不支持 options 时退回默认定位 */
    target.scrollIntoView()
  }
}

/** 庭审结束：关闭 overlay，等 DOM 复原后滚到报告标题；不自动跳幕。 */
async function onCourtFinish() {
  courtOpen.value = false
  await nextTick()
  scrollToReport()
}

function handleNext() {
  if (!completeAndGo('homogeneous')) return

  // 静态阅读没有幕式舞台，store 切换不会滚屏；补一次文档流定位。
  if (typeof document === 'undefined') return
  if (document.documentElement.getAttribute('data-scene-mode') === '1') return

  nextTick(() => {
    const next = document.getElementById('homogeneous')
    if (!next) return
    try {
      next.scrollIntoView({
        behavior: isReducedMotion.value ? 'auto' : 'smooth',
        block: 'start',
      })
    } catch (error) {
      /* 保持当前位置 */
    }
  })
}
</script>

<template>
  <ChapterShell
    id="intake"
    :no="META.chapter"
    :kicker="META.eyebrow"
    :title="META.title"
    :lead="META.lead"
    alt
  >
    <template #before-title>
      <p class="intake-alert" role="note">{{ ALERT }}</p>
    </template>

    <div class="intake">
      <SectionSubhead no="1.1" title="【互动】角色扮演：穿上法袍，体验一场法庭宣判" />
      <!-- 庭审入口提前：先穿上法袍，再读报告 -->
      <section class="court-entry reveal" aria-labelledby="intake-court-title">
        <h3 id="intake-court-title" class="court-entry__title">
          {{ COURT_ENTRY.title }}
        </h3>

        <div class="court-entry__lines">
          <p
            v-for="line in COURT_ENTRY.lines"
            :key="line"
            class="court-entry__line"
          >
            {{ line }}
          </p>
        </div>

        <p class="court-entry__hint">{{ COURT_ENTRY.hint }}</p>

        <button type="button" class="court-entry__btn" @click="openCourt">
          {{ COURT_ENTRY.button }}
        </button>
      </section>

      <!-- 旧报告标题：现在排在庭审入口之后 -->
      <SectionSubhead no="1.2" title="案情陈述：一张 38 个赞的汉服照，成了短剧里的反派「何掌柜」" />
      <header ref="reportHeadRef" class="report reveal">
        <h3 id="intake-report-title" class="report__title">{{ REPORT.title }}</h3>
        <p class="report__lead">{{ REPORT.lead }}</p>
      </header>

      <!-- 七海案：案情登记 + 证物 1-1 -->
      <article
        :id="RECORD_1.id"
        class="record reveal"
        :aria-labelledby="`${RECORD_1.id}-title`"
      >
        <p class="record__tag">{{ RECORD_1.tag }}</p>
        <h4 :id="`${RECORD_1.id}-title`" class="record__title">
          {{ RECORD_1.title }}
        </h4>

        <div class="record__body">
          <p
            v-for="(paragraph, index) in RECORD_1.paragraphs"
            :key="index"
            class="record__p"
            :class="{ 'record__p--lead': index === 0 }"
          >
            {{ paragraph.text }}
          </p>
        </div>

        <section
          :id="EVIDENCE_1.anchor"
          class="evidence"
          aria-labelledby="intake-evidence-title"
        >
          <SectionSubhead no="1.3" title="证物 1-1：一张脸被「偷走」的三格分镜" />
          <p class="evidence__eyebrow">{{ EVIDENCE_1.eyebrow }}</p>
          <p class="evidence__lead">{{ EVIDENCE_1.lead }}</p>
          <h5 id="intake-evidence-title" class="evidence__title">
            {{ EVIDENCE_1.title }}
          </h5>

          <IntakeEvidence
            :frames="EVIDENCE_1.frames"
            :videos="EVIDENCE_1.videos"
            :video-note="EVIDENCE_1.videoNote"
          />
        </section>
      </article>

      <!-- 证物之后的正文：逐段保留原文 -->
      <SectionSubhead no="1.4" title="维权之难：难不在发现侵权，而在证明侵权" />
      <div class="followup reveal">
        <p
          v-for="(paragraph, index) in FOLLOWUP"
          :key="index"
          class="followup__p"
          :class="{
            'followup__p--lead': index === 0,
            'followup__p--last': index === FOLLOWUP.length - 1,
            'followup__p--nowrap': index === FOLLOWUP.length - 1,
          }"
        >
          {{ paragraph }}
        </p>
      </div>

      <!-- 唯一推进入口 -->
      <div class="intake-next reveal">
        <button type="button" class="intake-next__btn" @click="handleNext">
          {{ NEXT_CTA.label }}
        </button>
      </div>
    </div>

    <!-- 由 B 实现的全屏庭审；本页只负责开关与结束回调 -->
    <CourtroomExperience
      :open="courtOpen"
      @close="courtOpen = false"
      @finish="onCourtFinish"
    />
  </ChapterShell>
</template>

<style scoped>
.intake {
  display: flex;
  flex-direction: column;
  min-width: 0;
  gap: clamp(1.75rem, 3.2vw, 2.75rem);
}

/* ============================================================
   顶部警示说明（SectionHead #before-title）
   普通说明小字：无底框、无左侧色条、无红点，不抢标题与入口。
   ============================================================ */

.intake-alert {
  margin: 0 0 clamp(0.9rem, 2vw, 1.35rem);
  color: var(--ink-dim);
  font-family: var(--font-serif);
  font-size: var(--text-sm);
  font-weight: 400;
  letter-spacing: 0.01em;
  line-height: 1.75;
  overflow-wrap: anywhere;
}

/* ============================================================
   庭审入口卡
   ============================================================ */

.court-entry {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  padding: clamp(1.4rem, 4vw, 2.6rem);
  border: 1px solid color-mix(in srgb, var(--gold) 52%, transparent);
  border-radius: var(--radius-panel);
  background:
    repeating-linear-gradient(
      115deg,
      rgba(255, 255, 255, 0.018) 0 1px,
      transparent 1px 14px
    ),
    radial-gradient(
      120% 132% at 82% 0%,
      color-mix(in srgb, var(--string) 62%, transparent),
      transparent 60%
    ),
    linear-gradient(158deg, #221214 0%, #130f0b 62%, #0b0907 100%);
  box-shadow:
    0 26px 60px -34px rgba(0, 0, 0, 0.9),
    inset 0 1px 0 color-mix(in srgb, var(--gold) 22%, transparent);
  color: #f0e2c6;
}

.court-entry::before {
  content: "";
  position: absolute;
  inset: 0.55rem;
  z-index: 0;
  border: 1px solid color-mix(in srgb, var(--gold) 22%, transparent);
  border-radius: calc(var(--radius-panel) - 0.5rem);
  pointer-events: none;
}

.court-entry__title,
.court-entry__lines,
.court-entry__hint,
.court-entry__btn {
  position: relative;
  z-index: 1;
}

.court-entry__title {
  margin: 0;
  color: #f7ead0;
  font-family: var(--font-serif);
  font-size: clamp(1.35rem, 1rem + 1.6vw, 2rem);
  font-weight: 600;
  letter-spacing: 0.015em;
  line-height: 1.45;
  text-wrap: pretty;
  overflow-wrap: anywhere;
}

.court-entry__title::before {
  content: "";
  display: block;
  width: 2.75rem;
  height: 2px;
  margin-bottom: 1rem;
  background: var(--gold);
  opacity: 0.82;
}

.court-entry__lines {
  display: grid;
  gap: 0.45rem;
  margin-top: clamp(1rem, 2.4vw, 1.4rem);
}

.court-entry__line {
  color: color-mix(in srgb, #f0e2c6 84%, transparent);
  font-size: var(--text-md);
  line-height: 1.85;
  overflow-wrap: anywhere;
}

.court-entry__hint {
  margin-top: 0.9rem;
  color: color-mix(in srgb, #f0e2c6 56%, transparent);
  font-size: var(--text-xs);
  letter-spacing: 0.04em;
  line-height: 1.7;
}

.court-entry__btn {
  margin-top: clamp(1.2rem, 3vw, 1.8rem);
  padding: 0.85rem 1.9rem;
  border: 1px solid color-mix(in srgb, var(--gold) 78%, transparent);
  border-radius: var(--radius-button);
  background: transparent;
  color: #f4e4c2;
  font-family: var(--font-serif);
  font-size: var(--text-md);
  letter-spacing: 0.02em;
  line-height: 1.5;
  box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.26);
  transition:
    background-color var(--duration-fast) var(--ease-out),
    color var(--duration-fast) var(--ease-out),
    transform var(--duration-fast) var(--ease-out),
    box-shadow var(--duration-fast) var(--ease-out);
}

.court-entry__btn:hover {
  background: var(--gold);
  color: #1a1008;
  transform: translateY(-1px);
  box-shadow: 0 14px 30px -18px rgba(0, 0, 0, 0.9);
}

.court-entry__btn:active {
  transform: translateY(0);
}

/* ============================================================
   旧报告标题 / lead
   ============================================================ */

.report {
  position: relative;
  min-width: 0;
  max-width: 58rem;
  padding-top: clamp(1.1rem, 2.4vw, 1.6rem);
  border-top: 1px solid color-mix(in srgb, var(--line) 90%, transparent);
  scroll-margin-top: clamp(1rem, 6vh, 3rem);
}

.report::before {
  content: "";
  position: absolute;
  top: -1px;
  left: 0;
  width: clamp(2.5rem, 7vw, 5rem);
  height: 2px;
  background: var(--alert);
  opacity: 0.82;
}

.report__title {
  margin: 0;
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: clamp(1.5rem, 1.1rem + 1.8vw, 2.15rem);
  font-weight: 600;
  letter-spacing: 0.005em;
  line-height: 1.42;
  text-wrap: pretty;
  overflow-wrap: anywhere;
}

.report__lead {
  margin-top: var(--space-3);
  color: var(--ink-dim);
  font-family: var(--font-kai);
  font-size: var(--text-md);
  letter-spacing: 0.02em;
  line-height: 1.8;
  overflow-wrap: anywhere;
}

/* ============================================================
   卷宗纸卡
   ============================================================ */

.record {
  position: relative;
  min-width: 0;
  padding: clamp(1.35rem, 3.4vw, 2.4rem) clamp(1.1rem, 3.4vw, 2.5rem);
  overflow: hidden;
  border: 1px solid var(--line);
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--paper-2) 82%, transparent),
    var(--paper)
  );
  box-shadow: var(--shadow-1);
}

.record::before {
  content: "";
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  width: 3px;
  background: linear-gradient(180deg, var(--accent), transparent 72%);
  opacity: 0.75;
}

.record::after {
  content: "";
  position: absolute;
  top: -1px;
  right: -1px;
  width: 1.35rem;
  height: 1.35rem;
  background: linear-gradient(
    225deg,
    var(--bg) 0 46%,
    color-mix(in srgb, var(--line) 90%, transparent) 46% 50%,
    transparent 50%
  );
  pointer-events: none;
}

.record__tag {
  display: inline-block;
  max-width: 100%;
  margin-bottom: 0.85rem;
  padding: 0.18rem 0.55rem 0.18rem 0;
  border-bottom: 1px solid color-mix(in srgb, var(--gold) 42%, transparent);
  color: color-mix(in srgb, var(--gold) 74%, var(--ink));
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.06em;
  line-height: 1.7;
  overflow-wrap: anywhere;
}

.record__title {
  margin: 0 0 var(--space-4);
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: clamp(1.2rem, 1.6vw + 0.7rem, 1.7rem);
  font-weight: 600;
  letter-spacing: 0.01em;
  line-height: 1.5;
  text-wrap: pretty;
  overflow-wrap: anywhere;
}

.record__body {
  display: grid;
  gap: var(--space-3);
}

.record__p {
  color: var(--ink);
  font-size: var(--text-base);
  line-height: 2;
  overflow-wrap: anywhere;
}

.record__p--lead {
  color: var(--ink);
  font-size: var(--text-md);
  line-height: 1.95;
}

/* ============================================================
   证物 1-1 区块
   ============================================================ */

.evidence {
  min-width: 0;
  margin-top: clamp(1.6rem, 3vw, 2.2rem);
  padding-top: clamp(1.3rem, 2.6vw, 1.8rem);
  border-top: 1px dashed color-mix(in srgb, var(--line) 92%, transparent);
  scroll-margin-top: clamp(1rem, 6vh, 3rem);
}

.evidence__eyebrow {
  color: color-mix(in srgb, var(--alert) 72%, var(--ink));
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.14em;
  line-height: 1.7;
}

.evidence__lead {
  margin-top: var(--space-2);
  color: var(--ink-dim);
  font-size: var(--text-sm);
  letter-spacing: 0.02em;
  line-height: 1.8;
}

.evidence__title {
  position: relative;
  margin-top: var(--space-3);
  padding-left: 1.1rem;
  color: var(--ink);
  font-family: var(--font-kai);
  font-size: var(--text-lg);
  font-weight: 600;
  letter-spacing: 0.02em;
  line-height: 1.55;
  text-wrap: pretty;
  overflow-wrap: anywhere;
}

.evidence__title::before {
  content: "";
  position: absolute;
  top: 0.3em;
  bottom: 0.3em;
  left: 0;
  width: 3px;
  background: var(--alert);
}

/* ============================================================
   证物后文案
   ============================================================ */

.followup {
  display: grid;
  gap: var(--space-4);
  max-width: 54rem;
  padding-left: clamp(1rem, 2.4vw, 1.6rem);
  border-left: 2px solid color-mix(in srgb, var(--alert) 48%, transparent);
}

.followup__p {
  color: var(--ink);
  font-size: var(--text-md);
  line-height: 1.95;
  overflow-wrap: anywhere;
}

.followup__p--lead {
  font-family: var(--font-kai);
  font-size: var(--text-lg);
  line-height: 1.85;
}

.followup__p--last {
  font-size: clamp(0.88rem, 1.55vw, 1.02rem);
  line-height: 1.85;
}

.followup__p--nowrap {
  white-space: nowrap;
}

/* ============================================================
   末尾 CTA
   ============================================================ */

.intake-next {
  display: flex;
  justify-content: center;
  padding-top: var(--space-2);
}

.intake-next__btn {
  padding: 0.9rem 2rem;
  border: 1px solid color-mix(in srgb, var(--gold) 64%, transparent);
  border-radius: var(--radius-button);
  background: var(--string);
  color: var(--selection-ink);
  font-family: var(--font-serif);
  font-size: var(--text-md);
  letter-spacing: 0.16em;
  line-height: 1.5;
  text-indent: 0.16em;
  box-shadow: 0 16px 34px -20px var(--shadow-color);
  transition:
    filter var(--duration-fast) var(--ease-out),
    transform var(--duration-fast) var(--ease-out);
}

.intake-next__btn:hover {
  filter: brightness(1.08);
  transform: translateY(-1px);
}

.intake-next__btn:active {
  transform: translateY(0);
}

/* ============================================================
   小屏
   ============================================================ */

@media (max-width: 640px) {
  .intake-alert {
    margin-bottom: 0.8rem;
    font-size: 0.78rem;
    line-height: 1.7;
  }

  .court-entry {
    padding: 1.15rem 1rem 1.25rem;
  }

  .court-entry__title {
    font-size: 1.2rem;
  }

  .court-entry__title::before {
    margin-bottom: 0.8rem;
  }

  .court-entry__line {
    font-size: 0.9rem;
    line-height: 1.8;
  }

  .court-entry__btn {
    width: 100%;
    padding: 0.85rem 1rem;
    font-size: var(--text-base);
  }

  .report__title {
    font-size: 1.35rem;
  }

  .followup {
    gap: var(--space-3);
  }

  .followup__p {
    font-size: var(--text-base);
  }

  .followup__p--lead,
  .followup__p--last {
    font-size: var(--text-md);
  }

  .followup__p--nowrap {
    white-space: normal;
  }

  .record {
    padding: 1.15rem 1rem;
  }

  .record__title {
    font-size: 1.15rem;
  }

  .record__tag {
    font-size: 0.6875rem;
    letter-spacing: 0.03em;
  }

  .intake-next__btn {
    width: 100%;
    padding: 0.9rem 1rem;
    font-size: var(--text-base);
    letter-spacing: 0.1em;
  }
}

/* 浅色档案纸：庭审入口不再使用暗红黑卡，改为纸面 + 金线 + 少量朱红。 */
html[data-theme="light"] .court-entry {
  border-color: color-mix(in srgb, var(--gold) 48%, var(--line));
  background:
    repeating-linear-gradient(
      115deg,
      rgba(255, 255, 255, 0.16) 0 1px,
      transparent 1px 14px
    ),
    radial-gradient(
      120% 132% at 82% 0%,
      color-mix(in srgb, var(--gold) 13%, transparent),
      transparent 60%
    ),
    linear-gradient(158deg, var(--paper), var(--paper-2) 62%, var(--paper-3));
  box-shadow:
    0 24px 52px -34px rgba(58, 40, 18, 0.45),
    inset 0 1px 0 rgba(255, 248, 226, 0.5);
  color: var(--ink);
}

html[data-theme="light"] .court-entry::before {
  border-color: color-mix(in srgb, var(--gold) 34%, transparent);
}

html[data-theme="light"] .court-entry__title {
  color: var(--ink);
}

html[data-theme="light"] .court-entry__line {
  color: var(--ink-dim);
}

html[data-theme="light"] .court-entry__hint {
  color: var(--ink-faint);
}

html[data-theme="light"] .court-entry__btn {
  border-color: color-mix(in srgb, var(--accent) 52%, var(--line));
  background: color-mix(in srgb, var(--paper-2) 56%, transparent);
  color: var(--accent);
  box-shadow: inset 0 0 0 1px rgba(255, 248, 226, 0.28);
}

html[data-theme="light"] .court-entry__btn:hover {
  background: var(--accent);
  color: var(--paper);
}
</style>
