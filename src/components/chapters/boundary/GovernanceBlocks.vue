<script setup>
import { computed } from 'vue'
import PaperCard from '@/components/design/PaperCard.vue'
import Pin3D from '@/components/design/Pin3D.vue'
import BoundaryEvidence from './BoundaryEvidence.vue'
import { sanitizeRich } from './richText.js'
import { CLOSING, EVIDENCE_62 } from '@/data/chapters/boundary.js'

/**
 * 证物6.2 · 结案时才能翻开的一页（静态备选版）
 *
 * - 替代旧的翻转卡：两张静态纸卡并列（桌面两列 / 移动端单列），
 *   读屏顺序与视觉顺序一致，不需要点击展开；
 * - 纸卡材质交给 E 的 PaperCard，图钉交给 Pin3D，标题层级 h3（证物）→ h4（板块）；
 * - 两块之后是章末结语，沿用既有 calligraphy 排版（font-kai + 上下菱形角标）。
 */

const props = defineProps({
  evidence: {
    type: Object,
    default: () => EVIDENCE_62,
  },
  closing: {
    type: Object,
    default: () => CLOSING,
  },
  showClosing: {
    type: Boolean,
    default: true,
  },
})

const safeClosing = computed(() => sanitizeRich(props.closing.html))
</script>

<template>
  <div class="gov">
    <BoundaryEvidence
      :id="evidence.anchor || 'ev62'"
      :title="evidence.title"
      :lead-html="evidence.leadHtml"
      class="gov__evidence"
    >
      <div class="gov__grid">
        <PaperCard
          v-for="block in evidence.blocks"
          :key="block.id"
          as="article"
          tone="paper"
          class="gov-card"
          :data-block="block.id"
        >
          <Pin3D class="gov-card__pin" size="sm" tone="brass" />
          <p class="gov-card__kicker">{{ block.kicker }}</p>
          <h4 class="gov-card__title">{{ block.title }}</h4>
          <p class="gov-card__body">{{ block.body }}</p>
        </PaperCard>
      </div>
    </BoundaryEvidence>

    <figure v-if="showClosing" class="gov__closing">
      <!-- eslint-disable-next-line vue/no-v-html -->
      <blockquote class="gov__closing-text" v-html="safeClosing"></blockquote>
    </figure>
  </div>
</template>

<style scoped>
.gov {
  display: grid;
  gap: clamp(1.6rem, 3vw, 2.4rem);
  min-width: 0;
}

.gov__evidence {
  min-width: 0;
}

/* 桌面两列等宽，移动端单列 */
.gov__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: clamp(0.85rem, 1.8vw, 1.35rem);
  width: 100%;
  min-width: 0;
}

.gov-card {
  --pc-rotate: 0deg;
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  height: 100%;
  min-width: 0;
  padding: clamp(1.15rem, 2.2vw, 1.5rem) clamp(1rem, 2.2vw, 1.4rem)
    clamp(1.2rem, 2.4vw, 1.6rem);
}

.gov-card__pin {
  position: absolute;
  top: -0.42rem;
  left: 50%;
  z-index: 4;
  transform: translateX(-50%);
}

.gov-card__kicker {
  color: color-mix(in srgb, var(--gold) 78%, var(--ink));
  font-family: var(--font-mono);
  font-size: 0.72rem;
  letter-spacing: 0.2em;
  line-height: 1.6;
}

.gov-card__title {
  padding-bottom: 0.55rem;
  border-bottom: 1px solid var(--line);
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: clamp(1.06rem, 0.55vw + 0.94rem, 1.28rem);
  font-weight: 600;
  letter-spacing: 0.015em;
  line-height: 1.55;
  text-wrap: pretty;
  overflow-wrap: anywhere;
}

.gov-card__body {
  color: var(--ink-dim);
  font-size: 0.92rem;
  letter-spacing: 0.01em;
  line-height: 1.9;
  overflow-wrap: anywhere;
}

/* ---------------- 章末结语 ---------------- */

.gov__closing {
  position: relative;
  margin: 0;
  padding: clamp(1.7rem, 4vw, 2.8rem) clamp(1rem, 3vw, 2rem);
  border: 1px solid var(--line);
  border-radius: var(--radius-lg);
  background: linear-gradient(
    90deg,
    transparent,
    color-mix(in srgb, var(--paper) 55%, transparent),
    transparent
  );
  text-align: center;
}

.gov__closing::before,
.gov__closing::after {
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

.gov__closing::before {
  top: -0.28rem;
}

.gov__closing::after {
  bottom: -0.28rem;
}

.gov__closing-text {
  max-width: 60rem;
  margin: 0 auto;
  color: var(--ink);
  /* 结语比常规 calligraphy 更长：略降上限字号，桌面端保持两行成句 */
  font-family: var(--font-kai);
  font-size: clamp(1.12rem, 0.95rem + 1vw, 1.42rem);
  line-height: 1.95;
  letter-spacing: 0.04em;
  text-wrap: balance;
}

@media (max-width: 899px) {
  .gov__grid {
    grid-template-columns: 1fr;
  }

  .gov-card {
    padding: 1.1rem 0.95rem 1.2rem;
  }

  .gov-card__body {
    font-size: 0.9rem;
  }
}
</style>
