<script setup>
/**
 * 证物 3-2 · 行业的扩容（自定义图标阵列）。
 *
 * 50 个人形图标按 10 列 × 5 行排布，一人约代表 1 万人；
 * 暗底金字，沿用全站 CRT 面板 token，两个主题下都保持暗屏。
 * 不依赖 ECharts，也没有 props —— 文案全部逐字内置。
 */

const COLUMNS = 10
const ROWS = 5

// 10 列 × 5 行 = 50 个人形图标，一个图标约代表 1 万人。
const people = Array.from({ length: COLUMNS * ROWS }, (_, index) => index)
</script>

<template>
  <figure class="industry-scale">
    <figcaption class="industry-scale__head">
      <span class="industry-scale__period">2026年上半年 · 国内</span>
      <span class="industry-scale__value">50万+</span>
      <span class="industry-scale__caption">AI剧漫剧相关从业者及个人创作者</span>
    </figcaption>

    <div
      class="industry-scale__matrix"
      role="img"
      aria-label="50 个人形图标，按 10 列 5 行排列，每个人形图标代表约 1 万人"
    >
      <span
        v-for="person in people"
        :key="person"
        class="industry-scale__person"
        :style="{ '--person-index': person }"
        aria-hidden="true"
      ></span>
    </div>

    <p class="industry-scale__legend">每个人形图标代表约1万人</p>
    <p class="industry-scale__source">
      来源：DataEye研究院《2026上半年AI剧漫剧数据报告》，估算值。
    </p>
  </figure>
</template>

<style scoped>
.industry-scale {
  --is-gold: var(--crt-panel-accent);
  --is-gold-bright: #f6d894;
  --is-ink: var(--crt-panel-ink);
  --is-dim: var(--crt-panel-dim);

  position: relative;
  isolation: isolate;
  margin: 0;
  padding: clamp(1.5rem, 3.6vw, 2.7rem) clamp(1rem, 3.4vw, 2.4rem)
    clamp(1.15rem, 2.6vw, 1.7rem);
  border: 1px solid color-mix(in srgb, var(--is-gold) 34%, transparent);
  border-radius: var(--radius-card);
  overflow: hidden;
  background:
    radial-gradient(120% 96% at 50% -18%, rgba(232, 182, 76, 0.22), transparent 58%),
    radial-gradient(70% 70% at 88% 108%, rgba(179, 59, 50, 0.12), transparent 62%),
    linear-gradient(180deg, #181208 0%, var(--crt-panel-bg) 66%);
  box-shadow:
    var(--shadow-2),
    inset 0 1px 0 rgba(244, 234, 212, 0.07);
  color: var(--is-ink);
}

/* 扫描线：只做极轻的屏幕质感，不干扰图标可读性。 */
.industry-scale::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  background: repeating-linear-gradient(
    180deg,
    rgba(244, 234, 212, 0.038) 0 1px,
    transparent 1px 4px
  );
  opacity: 0.55;
  pointer-events: none;
}

/* 内圈描边，呼应全站证物框的角标。 */
.industry-scale::after {
  content: "";
  position: absolute;
  inset: 0.55rem;
  border: 1px solid color-mix(in srgb, var(--is-gold) 16%, transparent);
  border-radius: calc(var(--radius-card) - 0.45rem);
  pointer-events: none;
}

.industry-scale__head {
  display: flex;
  align-items: center;
  flex-direction: column;
  text-align: center;
}

.industry-scale__period {
  padding: 0.24rem 0.78rem;
  border: 1px solid color-mix(in srgb, var(--is-gold) 42%, transparent);
  border-radius: var(--radius-pill);
  background: color-mix(in srgb, var(--is-gold) 10%, transparent);
  color: color-mix(in srgb, var(--is-gold) 88%, var(--is-ink));
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.14em;
  line-height: 1.6;
}

.industry-scale__value {
  display: block;
  margin-top: clamp(0.55rem, 1.6vw, 0.9rem);
  background: linear-gradient(180deg, var(--is-gold-bright) 8%, #e8b64c 52%, #b9862f 100%);
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
  font-family: var(--font-mono);
  font-size: clamp(2.9rem, 1.9rem + 3.6vw, 4.7rem);
  font-weight: 700;
  letter-spacing: -0.03em;
  line-height: 1.04;
  font-variant-numeric: tabular-nums;
  filter: drop-shadow(0 6px 18px rgba(232, 182, 76, 0.2));
}

.industry-scale__caption {
  margin-top: clamp(0.45rem, 1.2vw, 0.7rem);
  color: var(--is-ink);
  font-family: var(--font-serif);
  font-size: clamp(0.98rem, 0.92rem + 0.28vw, 1.18rem);
  letter-spacing: 0.05em;
  line-height: 1.7;
  text-wrap: balance;
}

/* ============================================================
   50 人 · 10 列 × 5 行
   ============================================================ */

.industry-scale__matrix {
  display: grid;
  grid-template-columns: repeat(10, minmax(0, 1fr));
  grid-auto-rows: clamp(1.55rem, 2.6vw, 2.15rem);
  gap: clamp(0.18rem, 0.7vw, 0.5rem);
  place-items: center;
  width: min(100%, 38rem);
  margin: clamp(1.2rem, 3vw, 1.9rem) auto 0;
  padding: clamp(0.75rem, 2vw, 1.15rem) clamp(0.6rem, 2vw, 1.2rem);
  border: 1px solid color-mix(in srgb, var(--is-gold) 17%, transparent);
  border-radius: var(--radius-sm);
  background:
    linear-gradient(
      90deg,
      color-mix(in srgb, var(--is-gold) 8%, transparent) 1px,
      transparent 1px
    ),
    linear-gradient(
      color-mix(in srgb, var(--is-gold) 8%, transparent) 1px,
      transparent 1px
    ),
    rgba(0, 0, 0, 0.24);
  background-size: 2.4rem 2.4rem, 2.4rem 2.4rem, auto;
}

.industry-scale__person {
  position: relative;
  display: block;
  width: clamp(0.86rem, 1.5vw, 1.18rem);
  aspect-ratio: 1 / 1;
  color: var(--is-gold);
  animation: industry-person-rise 520ms var(--ease-out) both;
  animation-delay: calc(var(--person-index) * 12ms + 120ms);
}

/* 头 */
.industry-scale__person::before {
  content: "";
  position: absolute;
  top: 2%;
  left: 50%;
  width: 37%;
  aspect-ratio: 1 / 1;
  border-radius: 50%;
  background: currentColor;
  transform: translateX(-50%);
}

/* 肩身 */
.industry-scale__person::after {
  content: "";
  position: absolute;
  right: 8%;
  bottom: 2%;
  left: 8%;
  height: 46%;
  border-radius: 50% 50% 26% 26% / 72% 72% 28% 28%;
  background: currentColor;
}

@keyframes industry-person-rise {
  from {
    opacity: 0;
    transform: translateY(5px) scale(0.78);
  }

  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.industry-scale__legend {
  margin-top: clamp(0.8rem, 2vw, 1.1rem);
  color: color-mix(in srgb, var(--is-dim) 92%, var(--is-ink));
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.07em;
  line-height: 1.7;
  text-align: center;
}

.industry-scale__source {
  margin-top: clamp(0.9rem, 2.2vw, 1.3rem);
  padding-top: 0.7rem;
  border-top: 1px solid color-mix(in srgb, var(--is-gold) 16%, transparent);
  color: color-mix(in srgb, var(--is-dim) 84%, transparent);
  font-family: var(--font-mono);
  font-size: 0.62rem;
  letter-spacing: 0.03em;
  line-height: 1.7;
  text-align: right;
}

@media (max-width: 640px) {
  .industry-scale__source {
    font-size: 0.58rem;
    text-align: left;
  }

  .industry-scale__legend {
    font-size: 0.62rem;
  }

  .industry-scale__matrix {
    width: 100%;
    gap: 0.22rem;
    padding: 0.7rem 0.45rem;
  }

  .industry-scale__person {
    width: clamp(0.66rem, 2.4vw, 0.86rem);
  }
}

@media (prefers-reduced-motion: reduce) {
  .industry-scale__person {
    animation: none;
  }
}

html[data-motion="reduced"] .industry-scale__person,
html[data-motion="static"] .industry-scale__person {
  animation: none;
}
</style>
