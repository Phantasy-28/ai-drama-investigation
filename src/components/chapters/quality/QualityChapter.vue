<script setup>
import SectionHead from '@/components/ui/SectionHead.vue'
import SectionSubhead from '@/components/ui/SectionSubhead.vue'
import PaperCard from '@/components/design/PaperCard.vue'
import Pin3D from '@/components/design/Pin3D.vue'
import QualityCarousel from '@/components/chapters/quality/QualityCarousel.vue'
import RetentionChart from '@/components/chapters/quality/RetentionChart.vue'
import { META, RETENTION } from '@/data/chapters/quality.js'

/**
 * 06 高质量内容 —— 破亿突围：AI短剧的高质量时代
 *
 * 结构：章节头 → 逐字引言（提示单独成行）→ 16 部爆款案例全自动轮播
 * → 留存分析（自定义 SVG）→ 脚注 / 读图提示 / 来源 / 样本。
 *
 * 本章只呈现任务给定的案例与留存事实；不新增解读或来源。
 * 页脚推进由 SceneStage 的 SceneFooter 接管（quality → boundary）。
 */
</script>

<template>
  <section
    id="quality"
    class="chapter chapter--quality"
    aria-labelledby="quality-title"
    data-chapter="quality"
  >
    <SectionHead
      heading-id="quality-title"
      :no="META.chapter"
      :kicker="META.eyebrow"
      :title="META.title"
    />

    <div class="chapter-body quality__body">
      <div class="quality-lede">
        <div class="quality-intro">
          <p class="quality-lead">{{ META.lead }}</p>
        </div>
        <p v-if="META.leadHint" class="quality-lead-hint">{{ META.leadHint }}</p>
      </div>

      <SectionSubhead no="5.1" title="【互动】破亿片单：16 部 AI 短剧跑出电影级质感" />

      <QualityCarousel />

      <SectionSubhead
        no="5.2"
        title="【互动】精品化与互动化：海外付费订户留存不输真人剧"
      />

      <section
        id="quality-retention"
        class="quality-retention"
        aria-labelledby="quality-retention-title"
      >
        <header class="quality-retention__head">
          <p class="quality-retention__kicker">{{ RETENTION.eyebrow }}</p>
          <h3 id="quality-retention-title" class="quality-retention__title">
            {{ RETENTION.title }}
          </h3>
        </header>

        <PaperCard as="figure" tone="kraft" class="quality-retention__panel">
          <Pin3D class="quality-retention__pin pin-3d--pin-top" size="md" />

          <div class="quality-retention__chart">
            <RetentionChart :data="RETENTION" />
          </div>

          <figcaption class="quality-retention__caption">
            <p class="quality-retention__note">{{ RETENTION.note }}</p>
            <p class="quality-retention__hint">{{ RETENTION.hint }}</p>

            <div class="quality-retention__meta">
              <p class="quality-retention__source">{{ RETENTION.source }}</p>
              <p class="quality-retention__sample">{{ RETENTION.sample }}</p>
            </div>
          </figcaption>
        </PaperCard>
      </section>
    </div>
  </section>
</template>

<style scoped>
html[data-scene-mode="1"] .chapter--quality {
  padding-top: clamp(2.75rem, 7vh, 4.5rem);
  padding-bottom: clamp(2.5rem, 7vh, 4rem);
}

.chapter--quality {
  min-width: 0;
}

.quality__body {
  min-width: 0;
}

.quality__body > * + * {
  margin-top: clamp(2.3rem, 4.6vw, 3.6rem);
}

/* ============================================================
   引言
   ============================================================ */

.quality-lede {
  width: min(100%, 58rem);
  margin-inline: auto;
}

.quality-intro {
  position: relative;
  padding: clamp(1.15rem, 2.6vw, 1.7rem) clamp(1.1rem, 3vw, 2rem);
  border: 1px solid color-mix(in srgb, var(--line-strong) 60%, transparent);
  border-left: 3px solid var(--gold);
  border-radius: var(--radius-md);
  background:
    radial-gradient(ellipse at 0% 0%, color-mix(in srgb, var(--gold) 10%, transparent), transparent 58%),
    color-mix(in srgb, var(--paper) 52%, transparent);
  box-shadow: var(--shadow-1);
}

.quality-intro::after {
  content: "";
  position: absolute;
  top: 0.6rem;
  right: 0.6rem;
  width: 1.3rem;
  height: 1.3rem;
  border-top: 1px solid color-mix(in srgb, var(--gold) 42%, transparent);
  border-right: 1px solid color-mix(in srgb, var(--gold) 42%, transparent);
  opacity: 0.7;
  pointer-events: none;
}

.quality-lead {
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: clamp(1.02rem, 0.96rem + 0.38vw, 1.22rem);
  letter-spacing: 0.015em;
  line-height: 2.02;
  overflow-wrap: anywhere;
  text-align: justify;
  text-justify: inter-ideograph;
}

/* 引言框外、下方单独一行；不与 lead 同框。 */
.quality-lead-hint {
  margin-top: 0.62rem;
  padding-right: 0.15rem;
  color: color-mix(in srgb, var(--gold) 84%, var(--ink-dim));
  font-family: var(--font-mono);
  font-size: 0.68rem;
  letter-spacing: 0.11em;
  line-height: 1.65;
  text-align: right;
}

/* ============================================================
   留存分析
   ============================================================ */

.quality-retention {
  width: min(100%, 71rem);
  min-width: 0;
  margin-inline: auto;
}

.quality-retention__head {
  max-width: 58rem;
  margin-inline: auto;
}

.quality-retention__kicker {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  color: color-mix(in srgb, var(--gold) 86%, var(--ink));
  font-family: var(--font-mono);
  font-size: 0.66rem;
  letter-spacing: 0.2em;
  line-height: 1.5;
}

.quality-retention__kicker::before {
  content: "";
  width: 0.42rem;
  height: 0.42rem;
  flex: 0 0 auto;
  background: var(--gold);
  transform: rotate(45deg);
}

.quality-retention__title {
  max-width: 60rem;
  margin-top: 0.65rem;
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: clamp(1.3rem, 1.08rem + 1vw, 1.86rem);
  font-weight: 600;
  letter-spacing: -0.01em;
  line-height: 1.5;
  white-space: pre-line;
  overflow-wrap: anywhere;
}

.quality-retention__panel {
  position: relative;
  margin-top: clamp(1.3rem, 3vw, 2rem);
  padding: clamp(1.25rem, 3vw, 2rem) clamp(0.9rem, 3vw, 1.9rem)
    clamp(0.95rem, 2.5vw, 1.4rem);
}

.quality-retention__pin {
  z-index: 4;
}

.quality-retention__chart {
  position: relative;
  min-width: 0;
  margin-top: clamp(0.9rem, 2vw, 1.25rem);
  padding: clamp(0.35rem, 1.2vw, 0.7rem);
  border: 1px solid color-mix(in srgb, var(--gold) 16%, var(--line));
  border-radius: var(--radius-md);
  background:
    radial-gradient(ellipse at 22% 0%, color-mix(in srgb, var(--gold) 5%, transparent), transparent 58%),
    color-mix(in srgb, var(--bg-2) 22%, transparent);
  overflow: hidden;
}

/* ============================================================
   口径 / 读图提示 / 来源
   ============================================================ */

.quality-retention__caption {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  margin-top: clamp(0.9rem, 2vw, 1.2rem);
  padding-top: clamp(0.8rem, 2vw, 1rem);
  border-top: 1px dashed color-mix(in srgb, var(--gold) 24%, var(--line));
}

.quality-retention__note {
  color: var(--ink);
  font-size: var(--text-sm);
  letter-spacing: 0.01em;
  line-height: 1.95;
  overflow-wrap: anywhere;
}

.quality-retention__hint {
  padding: 0.55rem 0.75rem;
  border-left: 2px solid color-mix(in srgb, var(--gold) 48%, transparent);
  border-radius: 0 var(--radius-xs) var(--radius-xs) 0;
  background: color-mix(in srgb, var(--gold) 5%, transparent);
  color: var(--ink-dim);
  font-size: 0.72rem;
  letter-spacing: 0.01em;
  line-height: 1.85;
  overflow-wrap: anywhere;
}

.quality-retention__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem 1.4rem;
  margin-top: 0.15rem;
  padding-top: 0.65rem;
  border-top: 1px solid color-mix(in srgb, var(--line) 62%, transparent);
}

.quality-retention__source,
.quality-retention__sample {
  color: var(--ink-dim);
  font-family: var(--font-mono);
  font-size: 0.63rem;
  letter-spacing: 0.03em;
  line-height: 1.75;
  overflow-wrap: anywhere;
}

.quality-retention__source {
  flex: 1 1 28rem;
  min-width: 0;
}

.quality-retention__sample {
  flex: 0 1 auto;
}

/* ============================================================
   响应式
   ============================================================ */

@media (max-width: 899px) {
  html[data-scene-mode="1"] .chapter--quality {
    padding-top: clamp(2.25rem, 6vh, 3.5rem);
    padding-bottom: clamp(2rem, 6vh, 3rem);
  }

  .quality__body > * + * {
    margin-top: clamp(1.9rem, 4.5vw, 2.6rem);
  }

  .quality-retention__panel {
    padding-inline: clamp(0.75rem, 3.5vw, 1.2rem);
  }
}

@media (max-width: 640px) {
  .quality-intro {
    padding: 1rem 0.95rem 1.05rem;
  }

  .quality-retention__title {
    white-space: normal;
  }

  .quality-lead {
    font-size: 1rem;
    line-height: 1.96;
  }

  .quality-retention__title {
    font-size: 1.24rem;
    line-height: 1.55;
  }

  .quality-retention__legend {
    font-size: 0.8rem;
    line-height: 1.8;
  }

  .quality-retention__panel {
    padding: 1.1rem 0.7rem 0.95rem;
  }

  .quality-retention__chart {
    padding: 0.25rem;
  }

  .quality-retention__note {
    font-size: 0.8rem;
    line-height: 1.9;
  }

  .quality-retention__hint {
    font-size: 0.69rem;
  }

  .quality-retention__source,
  .quality-retention__sample {
    font-size: 0.6rem;
    line-height: 1.7;
  }
}
</style>
