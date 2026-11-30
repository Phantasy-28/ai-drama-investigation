<script setup>
/**
 * 证物 3-8：剧本保底费用区间。
 *
 * 自包含：无 props。横轴固定 0–10 万元，区间条按 start/end 的真实值
 * 换算成 10% / 万元，2–10 与 0.5–5 不做四舍五入。
 */

const axisTicks = [0, 2, 4, 6, 8, 10]

const ranges = [
  {
    id: 'real',
    label: '真人短剧剧本',
    text: '2万–10万',
    start: 2,
    end: 10,
  },
  {
    id: 'ai',
    label: 'AI仿真人短剧剧本',
    text: '0.5万–5万',
    start: 0.5,
    end: 5,
  },
]

function barStyle(range) {
  return {
    left: `${range.start * 10}%`,
    width: `${(range.end - range.start) * 10}%`,
  }
}

function tickStyle(value) {
  return { left: `${value * 10}%` }
}
</script>

<template>
  <figure class="script-range" aria-labelledby="script-range-title">
    <header class="script-range__head">
      <h4 id="script-range-title" class="script-range__title">剧本保底费用区间</h4>
    </header>

    <div class="range-chart">
      <div
        v-for="range in ranges"
        :key="range.id"
        class="range-row"
        :class="`range-row--${range.id}`"
      >
        <div class="range-row__info">
          <span class="range-row__label">{{ range.label }}</span>
          <b class="range-row__value">{{ range.text }}</b>
        </div>

        <div class="range-plot" aria-hidden="true">
          <span class="range-bar" :style="barStyle(range)">
            <i class="range-bar__stop range-bar__stop--start"></i>
            <i class="range-bar__stop range-bar__stop--end"></i>
          </span>
        </div>
      </div>

      <div class="range-axis">
        <span class="range-axis__spacer" aria-hidden="true"></span>
        <div class="range-axis__body">
          <div class="range-axis__values" aria-hidden="true">
            <span
              v-for="tick in axisTicks"
              :key="tick"
              class="range-axis__tick"
              :style="tickStyle(tick)"
            >
              {{ tick }}
            </span>
          </div>
          <p class="range-axis__name">剧本保底费用（万元）</p>
        </div>
      </div>
    </div>

    <figcaption class="script-range__source">
      数据来源：中国新闻网，2026年3月27日，受访编剧提供的报价区间，非全行业统计。
    </figcaption>
  </figure>
</template>

<style scoped>
.script-range {
  --range-label-width: clamp(6.9rem, 11vw, 9.2rem);
  --range-gap: clamp(0.7rem, 1.8vw, 1.1rem);

  position: relative;
  isolation: isolate;
  width: 100%;
  max-width: 100%;
  min-width: 0;
  margin: 0;
  padding: clamp(1.15rem, 2.8vw, 2rem) clamp(1rem, 2.8vw, 2.1rem)
    clamp(1rem, 2.4vw, 1.5rem);
  overflow: hidden;
  border: 1px solid color-mix(in srgb, var(--line) 88%, transparent);
  border-radius: var(--radius-card);
  background:
    radial-gradient(
      ellipse 72% 90% at 100% 8%,
      color-mix(in srgb, var(--gold) 7%, transparent),
      transparent 70%
    ),
    repeating-linear-gradient(
      0deg,
      transparent 0 2.4rem,
      color-mix(in srgb, var(--line) 11%, transparent) 2.4rem
        calc(2.4rem + 1px)
    ),
    linear-gradient(
      168deg,
      color-mix(in srgb, var(--paper) 96%, var(--paper-2)),
      color-mix(in srgb, var(--paper-2) 74%, var(--paper))
    );
  box-shadow:
    inset 0 1px 0 color-mix(in srgb, var(--ink) 5%, transparent),
    var(--shadow-1);
  color: var(--ink);
}

.script-range::before {
  content: "";
  position: absolute;
  inset: 0 0 auto;
  height: 2px;
  background: linear-gradient(
    90deg,
    transparent,
    color-mix(in srgb, var(--gold) 64%, transparent) 24%,
    color-mix(in srgb, var(--alert) 42%, transparent) 76%,
    transparent
  );
  opacity: 0.74;
  pointer-events: none;
}

.script-range::after {
  content: "";
  position: absolute;
  top: 0.72rem;
  right: 0.72rem;
  width: 0.9rem;
  height: 0.9rem;
  border-top: 1px solid color-mix(in srgb, var(--gold) 46%, transparent);
  border-right: 1px solid color-mix(in srgb, var(--gold) 46%, transparent);
  transform: rotate(0.01deg);
  pointer-events: none;
}

.script-range__head {
  padding-bottom: 0.75rem;
  border-bottom: 1px solid color-mix(in srgb, var(--line) 68%, transparent);
}

.script-range__title {
  position: relative;
  max-width: 100%;
  margin: 0;
  padding-left: 0.8rem;
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: clamp(1.04rem, 0.98rem + 0.4vw, 1.32rem);
  font-weight: 600;
  letter-spacing: 0.01em;
  line-height: 1.55;
  overflow-wrap: anywhere;
  text-wrap: pretty;
}

.script-range__title::before {
  content: "";
  position: absolute;
  top: 0.32em;
  bottom: 0.32em;
  left: 0;
  width: 3px;
  border-radius: 1px;
  background: linear-gradient(
    180deg,
    var(--gold),
    color-mix(in srgb, var(--gold) 34%, transparent)
  );
}

.range-chart {
  min-width: 0;
  margin-top: clamp(1.1rem, 2.7vw, 1.65rem);
}

.range-row {
  display: grid;
  min-width: 0;
  grid-template-columns: var(--range-label-width) minmax(0, 1fr);
  align-items: center;
  gap: var(--range-gap);
}

.range-row + .range-row {
  margin-top: clamp(0.35rem, 1vw, 0.65rem);
}

.range-row__info {
  display: flex;
  min-width: 0;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.15rem;
}

.range-row__label {
  max-width: 100%;
  color: var(--ink-dim);
  font-family: var(--font-serif);
  font-size: clamp(0.8rem, 0.76rem + 0.16vw, 0.92rem);
  font-weight: 500;
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.range-row__value {
  color: color-mix(in srgb, var(--gold) 76%, var(--ink));
  font-family: var(--font-mono);
  font-size: clamp(0.78rem, 0.73rem + 0.22vw, 0.92rem);
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.01em;
  line-height: 1.5;
  white-space: nowrap;
}

.range-row--ai .range-row__value {
  color: var(--alert-text);
}

.range-plot {
  position: relative;
  width: 100%;
  min-width: 0;
  height: clamp(2.25rem, 4.4vw, 2.9rem);
  border-left: 1px solid color-mix(in srgb, var(--line) 72%, transparent);
  border-right: 1px solid color-mix(in srgb, var(--line) 72%, transparent);
  background-image:
    repeating-linear-gradient(
      90deg,
      color-mix(in srgb, var(--line) 58%, transparent) 0 1px,
      transparent 1px 20%
    ),
    linear-gradient(
      180deg,
      transparent 49.5%,
      color-mix(in srgb, var(--line) 34%, transparent) 49.5% 50.5%,
      transparent 50.5%
    );
}

.range-plot::before,
.range-plot::after {
  content: "";
  position: absolute;
  right: 0;
  left: 0;
  height: 1px;
  background: color-mix(in srgb, var(--line) 38%, transparent);
  pointer-events: none;
}

.range-plot::before {
  top: 0;
}

.range-plot::after {
  bottom: 0;
}

.range-bar {
  position: absolute;
  top: 50%;
  z-index: 1;
  height: clamp(0.85rem, 1.9vw, 1.08rem);
  min-width: 2px;
  border: 1px solid color-mix(in srgb, var(--gold) 60%, var(--line));
  border-radius: 3px;
  background:
    repeating-linear-gradient(
      135deg,
      transparent 0 7px,
      color-mix(in srgb, var(--ink) 11%, transparent) 7px 8px
    ),
    linear-gradient(
      180deg,
      color-mix(in srgb, var(--gold) 82%, var(--ink)),
      color-mix(in srgb, var(--gold) 70%, var(--alert))
    );
  box-shadow:
    0 0 16px -7px color-mix(in srgb, var(--gold) 48%, transparent),
    inset 0 1px 0 color-mix(in srgb, var(--ink) 18%, transparent);
  transform: translateY(-50%);
}

.range-row--ai .range-bar {
  border-color: color-mix(in srgb, var(--alert) 56%, var(--line));
  background:
    repeating-linear-gradient(
      135deg,
      transparent 0 7px,
      color-mix(in srgb, var(--ink) 12%, transparent) 7px 8px
    ),
    linear-gradient(
      180deg,
      color-mix(in srgb, var(--alert) 68%, var(--gold)),
      var(--alert)
    );
  box-shadow:
    0 0 16px -7px color-mix(in srgb, var(--alert) 46%, transparent),
    inset 0 1px 0 color-mix(in srgb, var(--ink) 14%, transparent);
}

.range-bar__stop {
  position: absolute;
  top: -0.25rem;
  bottom: -0.25rem;
  width: 1px;
  background: color-mix(in srgb, var(--paper) 46%, transparent);
  opacity: 0.8;
}

.range-bar__stop--start {
  left: 2px;
}

.range-bar__stop--end {
  right: 2px;
}

.range-axis {
  display: grid;
  min-width: 0;
  grid-template-columns: var(--range-label-width) minmax(0, 1fr);
  gap: var(--range-gap);
  margin-top: 0.35rem;
}

.range-axis__spacer {
  display: block;
}

.range-axis__body {
  min-width: 0;
}

.range-axis__values {
  position: relative;
  height: 1.05rem;
  border-top: 1px solid color-mix(in srgb, var(--line) 64%, transparent);
}

.range-axis__tick {
  position: absolute;
  top: 0.22rem;
  color: var(--ink-faint);
  font-family: var(--font-mono);
  font-size: clamp(0.58rem, 0.55rem + 0.1vw, 0.66rem);
  font-variant-numeric: tabular-nums;
  line-height: 1.2;
  transform: translateX(-50%);
}

.range-axis__tick::before {
  content: "";
  position: absolute;
  top: -0.22rem;
  left: 50%;
  width: 1px;
  height: 0.18rem;
  background: color-mix(in srgb, var(--line-strong) 68%, transparent);
}

.range-axis__tick:first-child {
  transform: none;
}

.range-axis__tick:first-child::before {
  left: 0;
}

.range-axis__tick:last-child {
  transform: translateX(-100%);
}

.range-axis__tick:last-child::before {
  right: 0;
  left: auto;
}

.range-axis__name {
  margin: 0.4rem 0 0;
  color: var(--ink-dim);
  font-family: var(--font-sans);
  font-size: clamp(0.62rem, 0.6rem + 0.08vw, 0.68rem);
  letter-spacing: 0.03em;
  line-height: 1.5;
  text-align: center;
}

.script-range__source {
  margin-top: clamp(1rem, 2.5vw, 1.4rem);
  padding-top: 0.7rem;
  border-top: 1px solid color-mix(in srgb, var(--line) 54%, transparent);
  color: var(--ink-faint);
  font-family: var(--font-mono);
  font-size: clamp(0.62rem, 0.6rem + 0.08vw, 0.68rem);
  letter-spacing: 0.01em;
  line-height: 1.7;
  overflow-wrap: anywhere;
}

@media (max-width: 640px) {
  .script-range {
    --range-label-width: 0px;
    --range-gap: 0px;

    padding: 1.05rem 0.9rem 0.95rem;
    border-radius: var(--radius-md);
  }

  .script-range::after {
    top: 0.55rem;
    right: 0.55rem;
    width: 0.7rem;
    height: 0.7rem;
  }

  .script-range__head {
    padding-bottom: 0.6rem;
  }

  .script-range__title {
    padding-left: 0.65rem;
    font-size: 0.98rem;
    line-height: 1.5;
  }

  .range-chart {
    margin-top: 0.9rem;
  }

  .range-row {
    display: block;
  }

  .range-row + .range-row {
    margin-top: 0.75rem;
  }

  .range-row__info {
    flex-direction: row;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: 0.1rem 0.65rem;
    margin-bottom: 0.3rem;
  }

  .range-row__label {
    flex: 1 1 auto;
    font-size: 0.8rem;
  }

  .range-row__value {
    flex: 0 0 auto;
    font-size: 0.8rem;
  }

  .range-plot {
    height: 2.3rem;
  }

  .range-bar {
    height: 0.85rem;
  }

  .range-axis {
    display: block;
    margin-top: 0.45rem;
  }

  .range-axis__spacer {
    display: none;
  }

  .range-axis__tick {
    font-size: 0.58rem;
  }

  .range-axis__name {
    margin-top: 0.3rem;
    font-size: 0.62rem;
  }

  .script-range__source {
    margin-top: 0.9rem;
    padding-top: 0.6rem;
    font-size: 0.62rem;
    line-height: 1.65;
  }
}

@media (prefers-reduced-motion: reduce) {
  .script-range *,
  .script-range *::before,
  .script-range *::after {
    transition: none !important;
    animation: none !important;
  }
}
</style>
