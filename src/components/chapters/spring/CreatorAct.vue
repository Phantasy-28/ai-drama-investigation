<script setup>
import { ref } from 'vue'
import PinBar from '@/components/layout/PinBar.vue'
import SalaryBars from '@/components/charts/SalaryBars.vue'
import JobsChart from '@/components/charts/JobsChart.vue'
import RichText from '@/components/chapters/spring/RichText.vue'
import { CREATOR } from '@/data/chapters/spring.js'
import { useActReveal } from '@/composables/useActReveal.js'

/**
 * 04 · 子幕一：被挤压的创作者（原 ch4）。
 *
 * 原 H2 降为 H3；人证李楠 → 证物 3-1 工资条 → 证物 3-2 行业两极 →
 * calligraphy → creator pinbar → 第 4 站 next-lead（#capacity）。
 * 本幕没有 pin，入场时间线只在完整动效模式下运行。
 */

const root = ref(null)

const nextHref = CREATOR.nextLead.anchor
  ? `#${CREATOR.nextLead.anchor}`
  : CREATOR.nextLead.href

useActReveal(root, ({ gsap, root: scope }) => {
  if (!scope) return undefined

  const items = Array.from(scope.querySelectorAll('[data-reveal]'))
  if (!items.length) return undefined

  gsap.set(items, { opacity: 0, y: 26 })

  gsap
    .timeline({
      defaults: { duration: 0.85, ease: 'power3.out' },
      scrollTrigger: { trigger: scope, start: 'top 80%', once: true },
    })
    .to(items, {
      opacity: 1,
      y: 0,
      stagger: 0.065,
      clearProps: 'opacity,transform',
    })

  return undefined
})
</script>

<template>
  <section
    id="creator"
    ref="root"
    class="spring-act creator-act"
    aria-labelledby="creator-title"
  >
    <header class="act-head" data-reveal>
      <p class="act-head__eyebrow">{{ CREATOR.eyebrow }}</p>
      <h3 id="creator-title" class="act-head__title">{{ CREATOR.title }}</h3>
      <RichText class="act-head__lead" :html="CREATOR.leadHtml" />
    </header>

    <figure
      :id="CREATOR.testimony.anchor"
      class="testimony"
      data-reveal
    >
      <figcaption class="testimony__head">
        <span class="testimony__name">{{ CREATOR.testimony.name }}</span>
        <span class="testimony__meta">{{ CREATOR.testimony.meta }}</span>
      </figcaption>
      <blockquote class="testimony__quote">
        <RichText :html="CREATOR.testimony.quoteHtml" />
      </blockquote>
      <span class="testimony__seal" aria-hidden="true"></span>
    </figure>

    <div :id="CREATOR.salary.anchor" class="viz" data-reveal>
      <h4 class="viz__title">{{ CREATOR.salary.title }}</h4>
      <div class="salary-sheet">
        <SalaryBars />
      </div>
    </div>

    <div :id="CREATOR.jobs.anchor" class="viz" data-reveal>
      <h4 class="viz__title">{{ CREATOR.jobs.title }}</h4>
      <div class="chart-frame">
        <JobsChart />
      </div>
      <RichText class="viz__note" :html="CREATOR.jobs.noteHtml" />
    </div>

    <div class="calligraphy" data-reveal>
      <RichText class="calligraphy__text" :html="CREATOR.calligraphy.html" />
    </div>

    <PinBar group="creator" :evidence-label="CREATOR.pinbar.value" data-reveal />

    <a class="next-lead" :href="nextHref" data-reveal>
      <span class="next-lead__kicker">{{ CREATOR.nextLead.kicker }}</span>
      <RichText class="next-lead__body" :html="CREATOR.nextLead.html" />
      <span class="next-lead__go">{{ CREATOR.nextLead.go }}</span>
    </a>
  </section>
</template>

<style scoped>
/* GSAP 失败兜底：若 gsap.set 已写入初始态，内容也必须可见 */
html[data-gsap="off"] .creator-act [data-reveal] {
  opacity: 1 !important;
  transform: none !important;
}

.creator-act {
  display: flex;
  flex-direction: column;
  gap: clamp(2.2rem, 4.2vw, 3.6rem);
  min-width: 0;
  scroll-margin-top: 2.5rem;
}

.testimony,
.viz {
  scroll-margin-top: 2.5rem;
}

/* ============================================================
   子幕头
   ============================================================ */

.act-head {
  position: relative;
  padding-left: clamp(0rem, 1.2vw, 0.9rem);
}

.act-head__eyebrow {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  color: var(--accent);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: var(--tracking-wider);
  line-height: 1.5;
}

.act-head__eyebrow::before {
  content: "";
  flex: 0 0 auto;
  width: clamp(1.4rem, 4vw, 2.6rem);
  height: 1px;
  background: var(--accent);
  opacity: 0.7;
}

.act-head__title {
  max-width: 100%;
  margin-top: var(--space-3);
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: clamp(1.45rem, 1.08rem + 1.5vw, 2.1rem);
  font-weight: 600;
  letter-spacing: -0.01em;
  line-height: 1.38;
  word-break: keep-all;
  overflow-wrap: anywhere;
  text-wrap: balance;
}

.act-head__lead {
  max-width: 44rem;
  margin-top: var(--space-4);
  color: var(--ink-dim);
  font-size: var(--text-md);
  line-height: 1.9;
}

.act-head__lead :deep(b) {
  color: var(--ink);
}

/* ============================================================
   人证 · 档案卡
   ============================================================ */

.testimony {
  position: relative;
  max-width: 54rem;
  margin-left: auto;
  padding: clamp(1.35rem, 3vw, 2.2rem) clamp(1.15rem, 3vw, 2.3rem);
  overflow: hidden;
  border: 1px solid var(--line);
  border-left: 3px solid var(--alert);
  background:
    linear-gradient(
      135deg,
      color-mix(in srgb, var(--paper-2) 78%, transparent),
      var(--paper)
    );
  box-shadow: var(--shadow-1);
}

.testimony::after {
  content: "";
  position: absolute;
  inset: 0.55rem;
  border: 1px dashed color-mix(in srgb, var(--line) 62%, transparent);
  pointer-events: none;
}

.testimony__head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.45rem 1.1rem;
  padding-right: 2.6rem;
  padding-bottom: 0.8rem;
  border-bottom: 1px solid color-mix(in srgb, var(--line) 70%, transparent);
}

.testimony__name {
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: clamp(1.25rem, 1rem + 1.2vw, 1.6rem);
  font-weight: 600;
  letter-spacing: 0.08em;
  line-height: 1.4;
}

.testimony__meta {
  color: var(--ink-dim);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.06em;
  line-height: 1.6;
}

.testimony__quote {
  position: relative;
  margin-top: var(--space-4);
  color: var(--ink);
  font-size: clamp(1rem, 0.94rem + 0.2vw, 1.12rem);
  line-height: 2.05;
  overflow-wrap: anywhere;
}

/* 右上角装饰印：不是文字，不参与阅读顺序 */
.testimony__seal {
  position: absolute;
  top: clamp(1rem, 2.4vw, 1.5rem);
  right: clamp(1rem, 2.4vw, 1.5rem);
  width: clamp(1.9rem, 3.4vw, 2.5rem);
  height: clamp(1.9rem, 3.4vw, 2.5rem);
  border: 2px solid color-mix(in srgb, var(--gold) 66%, transparent);
  opacity: 0.55;
  transform: rotate(-7deg);
  pointer-events: none;
}

.testimony__seal::before {
  content: "";
  position: absolute;
  inset: 0.32rem;
  border: 1px solid currentColor;
}

/* ============================================================
   数据块
   ============================================================ */

.viz {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 0.85rem;
}

.viz__title {
  position: relative;
  padding-left: 0.9rem;
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: clamp(1.02rem, 0.96rem + 0.25vw, 1.3rem);
  font-weight: 600;
  line-height: 1.6;
  text-wrap: pretty;
}

.viz__title::before {
  content: "";
  position: absolute;
  top: 0.36em;
  bottom: 0.36em;
  left: 0;
  width: 3px;
  background: var(--accent);
}

.salary-sheet {
  position: relative;
  padding: clamp(1.25rem, 3vw, 2rem) clamp(0.9rem, 3vw, 2rem)
    clamp(1.35rem, 3vw, 1.8rem);
  overflow: hidden;
  border: 1px solid var(--line);
  background:
    repeating-linear-gradient(
      180deg,
      transparent 0 2.4rem,
      color-mix(in srgb, var(--line) 50%, transparent) 2.4rem calc(2.4rem + 1px)
    ),
    linear-gradient(
      180deg,
      var(--paper),
      color-mix(in srgb, var(--paper-2) 72%, var(--paper))
    );
  box-shadow: var(--shadow-1);
}

.salary-sheet::before {
  content: "";
  position: absolute;
  inset: 0 0 auto;
  height: 0.7rem;
  background: repeating-linear-gradient(
    90deg,
    color-mix(in srgb, var(--gold) 46%, transparent) 0 1px,
    transparent 1px 1.45rem
  );
  opacity: 0.55;
  pointer-events: none;
}

.salary-sheet :deep(.salary-bars) {
  margin-top: 0.55rem;
}

.chart-frame {
  position: relative;
  padding: clamp(0.5rem, 1.6vw, 0.9rem);
  border: 1px solid var(--line);
  background: color-mix(in srgb, var(--paper) 84%, transparent);
  box-shadow: var(--shadow-1);
}

.chart-frame::before,
.chart-frame::after {
  content: "";
  position: absolute;
  width: 0.7rem;
  height: 0.7rem;
  border-color: color-mix(in srgb, var(--gold) 72%, transparent);
  border-style: solid;
  opacity: 0.7;
  pointer-events: none;
}

.chart-frame::before {
  top: -1px;
  left: -1px;
  border-width: 1px 0 0 1px;
}

.chart-frame::after {
  right: -1px;
  bottom: -1px;
  border-width: 0 1px 1px 0;
}

.viz__note {
  max-width: 52rem;
  color: var(--ink-dim);
  font-size: var(--text-sm);
  line-height: 1.9;
}

.viz__note :deep(b) {
  color: var(--ink);
}

/* ============================================================
   Calligraphy
   ============================================================ */

.calligraphy {
  position: relative;
  padding: clamp(1.7rem, 4vw, 2.8rem) clamp(1rem, 3vw, 2rem);
  border-top: 1px solid var(--line);
  border-bottom: 1px solid var(--line);
  background: linear-gradient(
    90deg,
    transparent,
    color-mix(in srgb, var(--paper) 55%, transparent),
    transparent
  );
  text-align: center;
}

.calligraphy::before,
.calligraphy::after {
  content: "";
  position: absolute;
  left: 50%;
  width: 0.45rem;
  height: 0.45rem;
  margin-left: -0.225rem;
  border: 1px solid color-mix(in srgb, var(--gold) 75%, transparent);
  transform: rotate(45deg);
  opacity: 0.7;
}

.calligraphy::before {
  top: -0.28rem;
}

.calligraphy::after {
  bottom: -0.28rem;
}

.calligraphy__text {
  color: var(--ink);
  font-family: var(--font-kai);
  font-size: clamp(1.2rem, 1rem + 1.3vw, 1.7rem);
  line-height: 1.95;
  letter-spacing: 0.04em;
  text-wrap: balance;
}

/* ============================================================
   贴证据 + 下一站
   ============================================================ */

.creator-act > .pinbar {
  margin-top: 0;
}

.next-lead {
  position: relative;
  display: flex;
  max-width: 54rem;
  flex-direction: column;
  gap: 0.75rem;
  margin-left: auto;
  padding: clamp(1.35rem, 3vw, 2.2rem) clamp(1.15rem, 3vw, 2.2rem);
  border: 1px solid color-mix(in srgb, var(--gold) 36%, var(--line));
  background:
    repeating-linear-gradient(
      135deg,
      transparent 0 10px,
      color-mix(in srgb, var(--line) 26%, transparent) 10px 11px
    ),
    color-mix(in srgb, var(--paper) 82%, transparent);
  color: var(--ink);
  text-decoration: none;
  transition:
    border-color var(--duration-fast) var(--ease-out),
    transform var(--duration-fast) var(--ease-out);
}

.next-lead::before {
  content: "";
  position: absolute;
  top: 0;
  left: clamp(1.15rem, 3vw, 2.2rem);
  width: clamp(2.6rem, 7vw, 4.2rem);
  height: 0.5rem;
  background: color-mix(in srgb, var(--gold) 52%, transparent);
  opacity: 0.55;
}

.next-lead:hover {
  border-color: var(--accent);
  transform: translateY(-2px);
}

.next-lead__kicker {
  color: var(--accent);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.14em;
  line-height: 1.6;
}

.next-lead__body {
  color: var(--ink);
  font-size: var(--text-base);
  line-height: 1.95;
}

.next-lead__body :deep(b) {
  color: color-mix(in srgb, var(--alert) 74%, var(--ink));
}

.next-lead__go {
  display: inline-flex;
  align-self: flex-start;
  align-items: center;
  gap: 0.4rem;
  margin-top: 0.15rem;
  padding: 0.45rem 0;
  border-bottom: 1px solid var(--accent);
  color: var(--accent);
  font-family: var(--font-mono);
  font-size: var(--text-sm);
  letter-spacing: 0.05em;
  line-height: 1.5;
}

.next-lead:hover .next-lead__go {
  border-bottom-color: var(--gold);
  color: var(--ink);
}

/* ============================================================
   小屏
   ============================================================ */

@media (max-width: 899px) {
  .creator-act {
    scroll-margin-top: calc(var(--mobile-bar-height) + 1.5rem);
  }

  .testimony,
  .viz {
    scroll-margin-top: calc(var(--mobile-bar-height) + 1rem);
  }
}

@media (max-width: 640px) {
  .testimony,
  .next-lead {
    margin-left: 0;
  }

  .testimony__head {
    padding-right: 0;
  }

  .testimony__seal {
    display: none;
  }

  .viz__title {
    font-size: 0.98rem;
  }
}
</style>
