<script setup>
/**
 * 证物 3-4 · 创作报酬：被重新定价的剧本。
 *
 * 左右两叠纸分别代表真人短剧 / AI 短剧的剧本收购报价，
 * 中间箭头指向 AI 一侧。纯 DOM + CSS 绘制，无 props、无图表库。
 */

const realSheets = [0, 1, 2]
const aiSheets = [0, 1, 2]
</script>

<template>
  <figure class="script-quote">
    <div class="script-quote__stage">
      <div class="script-quote__side script-quote__side--real">
        <span class="script-quote__label">真人短剧</span>

        <span class="script-quote__stack" aria-hidden="true">
          <span
            v-for="sheet in realSheets"
            :key="`real-${sheet}`"
            class="script-quote__sheet"
            :style="{ '--sheet': sheet }"
          >
            <span class="script-quote__sheet-rule"></span>
            <span class="script-quote__sheet-rule"></span>
            <span class="script-quote__sheet-rule"></span>
            <span class="script-quote__sheet-rule"></span>
            <span class="script-quote__sheet-rule"></span>
          </span>
        </span>

        <span class="script-quote__price">¥30,000+</span>
      </div>

      <span class="script-quote__arrow" aria-hidden="true"></span>

      <div class="script-quote__side script-quote__side--ai">
        <span class="script-quote__label">AI短剧</span>

        <span class="script-quote__stack" aria-hidden="true">
          <span
            v-for="sheet in aiSheets"
            :key="`ai-${sheet}`"
            class="script-quote__sheet"
            :style="{ '--sheet': sheet }"
          >
            <span class="script-quote__sheet-rule"></span>
            <span class="script-quote__sheet-rule"></span>
            <span class="script-quote__sheet-rule"></span>
            <span class="script-quote__sheet-rule"></span>
            <span class="script-quote__sheet-rule"></span>
          </span>
        </span>

        <span class="script-quote__price">¥10,000</span>
      </div>
    </div>

    <figcaption class="script-quote__caption">
      <span class="script-quote__caption-main">某短剧编辑的收购报价案例</span>
      <span class="script-quote__caption-sub">剧本类型不同，非行业平均稿酬</span>
    </figcaption>
  </figure>
</template>

<style scoped>
.script-quote {
  margin: 0;
  width: 100%;
}

.script-quote__stage {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  align-items: center;
  gap: clamp(0.9rem, 3vw, 2.4rem);
  width: min(100%, 46rem);
  margin-inline: auto;
  padding: clamp(1.2rem, 3.4vw, 2.2rem) clamp(0.8rem, 2.4vw, 1.6rem);
}

.script-quote__side {
  display: flex;
  min-width: 0;
  align-items: center;
  flex-direction: column;
  gap: clamp(0.55rem, 1.6vw, 0.9rem);
}

.script-quote__label {
  color: var(--ink-dim);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.12em;
  line-height: 1.6;
}

.script-quote__side--real .script-quote__label {
  color: color-mix(in srgb, var(--gold) 86%, var(--ink));
}

/* ============================================================
   两叠纸
   ============================================================ */

.script-quote__stack {
  position: relative;
  display: block;
  width: clamp(7.4rem, 16vw, 10.6rem);
  aspect-ratio: 3 / 4;
}

.script-quote__sheet {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  gap: 0.42rem;
  padding: 18% 14% 12%;
  border: 1px solid color-mix(in srgb, var(--line-strong) 88%, transparent);
  border-radius: 0.35rem;
  background: linear-gradient(
    158deg,
    color-mix(in srgb, var(--paper-3) 42%, var(--paper)) 0%,
    var(--paper) 42%,
    color-mix(in srgb, var(--paper-2) 88%, var(--paper)) 100%
  );
  box-shadow:
    0 1px 0 rgba(255, 249, 231, 0.16),
    0 10px 22px -16px var(--shadow-color);
  transform: translate(calc(var(--sheet) * 0.34rem), calc(var(--sheet) * 0.44rem))
    rotate(calc(var(--sheet) * 0.7deg));
  z-index: calc(3 - var(--sheet));
}

.script-quote__side--ai .script-quote__sheet {
  filter: grayscale(0.24);
}

.script-quote__sheet::before {
  content: "";
  display: block;
  width: 46%;
  height: 0.42rem;
  margin-bottom: 0.18rem;
  background: color-mix(in srgb, var(--ink) 26%, transparent);
}

.script-quote__sheet::after {
  content: "";
  position: absolute;
  top: 0;
  right: 0;
  width: 1.05rem;
  height: 1.05rem;
  border-bottom: 1px solid color-mix(in srgb, var(--line) 70%, transparent);
  border-left: 1px solid color-mix(in srgb, var(--line) 70%, transparent);
  border-radius: 0 0.35rem 0 0;
  background: color-mix(in srgb, var(--bg-3) 40%, var(--paper-2));
  clip-path: polygon(100% 0, 100% 100%, 0 0);
}

.script-quote__sheet-rule {
  display: block;
  width: 100%;
  height: 1px;
  background: color-mix(in srgb, var(--line) 58%, transparent);
}

.script-quote__sheet-rule:last-child {
  width: 62%;
}

.script-quote__price {
  color: var(--ink);
  font-family: var(--font-mono);
  font-size: clamp(1.35rem, 1rem + 1.35vw, 1.95rem);
  font-variant-numeric: tabular-nums;
  font-weight: 700;
  letter-spacing: -0.01em;
  line-height: 1.2;
  white-space: nowrap;
}

.script-quote__side--real .script-quote__price {
  color: color-mix(in srgb, var(--gold) 84%, var(--ink));
}

.script-quote__side--ai .script-quote__price {
  color: color-mix(in srgb, var(--ink-dim) 86%, var(--ink));
}

/* ============================================================
   箭头
   ============================================================ */

.script-quote__arrow {
  position: relative;
  display: block;
  width: clamp(2.4rem, 5vw, 4.4rem);
  height: 1px;
  background: linear-gradient(
    90deg,
    transparent,
    color-mix(in srgb, var(--gold) 78%, transparent)
  );
}

.script-quote__arrow::before {
  content: "";
  position: absolute;
  top: 50%;
  left: 0;
  width: 0.34rem;
  height: 0.34rem;
  border-radius: 50%;
  background: color-mix(in srgb, var(--gold) 70%, transparent);
  transform: translate(-50%, -50%);
}

.script-quote__arrow::after {
  content: "";
  position: absolute;
  top: 50%;
  right: 0;
  width: 0.52rem;
  height: 0.52rem;
  border-top: 1.5px solid color-mix(in srgb, var(--gold) 88%, var(--ink));
  border-right: 1.5px solid color-mix(in srgb, var(--gold) 88%, var(--ink));
  transform: translateY(-50%) rotate(45deg);
}

/* ============================================================
   图注
   ============================================================ */

.script-quote__caption {
  display: flex;
  align-items: center;
  flex-direction: column;
  gap: 0.28rem;
  width: min(100%, 46rem);
  margin-inline: auto;
  padding-top: clamp(0.6rem, 1.6vw, 0.9rem);
  border-top: 1px solid color-mix(in srgb, var(--line) 64%, transparent);
  text-align: center;
}

.script-quote__caption-main {
  color: var(--ink);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.08em;
  line-height: 1.7;
}

.script-quote__caption-sub {
  color: var(--ink-dim);
  font-family: var(--font-mono);
  font-size: 0.62rem;
  letter-spacing: 0.04em;
  line-height: 1.7;
}

@media (max-width: 719px) {
  .script-quote__stage {
    grid-template-columns: minmax(0, 1fr);
    justify-items: center;
    gap: clamp(1rem, 4vw, 1.5rem);
  }

  .script-quote__arrow {
    width: 1px;
    height: clamp(2.2rem, 8vw, 3.2rem);
    background: linear-gradient(
      180deg,
      transparent,
      color-mix(in srgb, var(--gold) 78%, transparent)
    );
  }

  .script-quote__arrow::before {
    top: 0;
    left: 50%;
    transform: translate(-50%, -50%);
  }

  .script-quote__arrow::after {
    top: auto;
    right: auto;
    bottom: 0;
    left: 50%;
    border-top: 0;
    border-bottom: 1.5px solid color-mix(in srgb, var(--gold) 88%, var(--ink));
    transform: translate(-50%, 50%) rotate(45deg);
  }

  .script-quote__stack {
    width: clamp(7.2rem, 36vw, 9.4rem);
  }
}
</style>
