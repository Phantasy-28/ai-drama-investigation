<script setup>
/**
 * 证物 3-7：一位短剧编辑的剧本收购报价变化。
 *
 * 自包含：无 props。以 3万元为满格基准，1万元条长按 1/3（33.333%）
 * 精确绘制，不做跨案例比较。
 */

const quotes = [
  {
    id: 'before',
    label: '此前：男频真人短剧剧本',
    value: '3万元起',
    width: '100%',
  },
  {
    id: 'after',
    label: '转型后：AI真人剧、AI漫剧剧本',
    value: '1万元',
    width: '33.333%',
  },
]
</script>

<template>
  <figure class="editor-quote" aria-labelledby="editor-quote-title">
    <header class="editor-quote__head">
      <h4 id="editor-quote-title" class="editor-quote__title">
        一位短剧编辑的剧本收购报价变化
      </h4>
    </header>

    <ol class="quote-list">
      <li
        v-for="quote in quotes"
        :key="quote.id"
        class="quote-row"
        :class="`quote-row--${quote.id}`"
      >
        <div class="quote-row__meta">
          <span class="quote-row__label">{{ quote.label }}</span>
          <b class="quote-row__value">{{ quote.value }}</b>
        </div>

        <div class="quote-track" aria-hidden="true">
          <span class="quote-track__tick quote-track__tick--quarter"></span>
          <span class="quote-track__tick quote-track__tick--half"></span>
          <span class="quote-track__tick quote-track__tick--three-quarter"></span>
          <span class="quote-fill" :style="{ width: quote.width }">
            <span class="quote-fill__head"></span>
          </span>
        </div>
      </li>
    </ol>

    <p class="editor-note">
      注：单一编辑的收购报价案例，涉及不同剧本类型，不代表全行业平均稿酬降幅。
    </p>
  </figure>
</template>

<style scoped>
.editor-quote {
  position: relative;
  isolation: isolate;
  width: 100%;
  max-width: 100%;
  min-width: 0;
  margin: 0;
  padding: clamp(1.2rem, 3vw, 2.15rem) clamp(1rem, 3vw, 2.2rem)
    clamp(1.05rem, 2.4vw, 1.55rem);
  overflow: hidden;
  border: 1px solid color-mix(in srgb, var(--line) 88%, transparent);
  border-radius: var(--radius-card);
  background:
    radial-gradient(
      ellipse 72% 100% at 0% 0%,
      color-mix(in srgb, var(--gold) 8%, transparent),
      transparent 68%
    ),
    repeating-linear-gradient(
      135deg,
      transparent 0 13px,
      color-mix(in srgb, var(--line) 8%, transparent) 13px 14px
    ),
    linear-gradient(
      172deg,
      color-mix(in srgb, var(--paper) 96%, var(--paper-2)),
      color-mix(in srgb, var(--paper-2) 72%, var(--paper))
    );
  box-shadow:
    inset 0 1px 0 color-mix(in srgb, var(--ink) 5%, transparent),
    var(--shadow-1);
  color: var(--ink);
}

.editor-quote::before {
  content: "";
  position: absolute;
  top: clamp(1rem, 2.8vw, 1.85rem);
  bottom: clamp(1rem, 2.4vw, 1.4rem);
  left: 0;
  width: 3px;
  background: linear-gradient(
    180deg,
    var(--gold) 0 44%,
    color-mix(in srgb, var(--alert) 82%, transparent) 52% 100%
  );
  opacity: 0.8;
  pointer-events: none;
}

.editor-quote::after {
  content: "";
  position: absolute;
  top: 0.72rem;
  right: 0.72rem;
  width: 1.3rem;
  height: 1.3rem;
  border-top: 1px solid color-mix(in srgb, var(--gold) 42%, transparent);
  border-right: 1px solid color-mix(in srgb, var(--gold) 42%, transparent);
  pointer-events: none;
}

.editor-quote__head {
  position: relative;
  display: flex;
  align-items: baseline;
  gap: 1rem;
  padding-bottom: 0.8rem;
  border-bottom: 1px solid color-mix(in srgb, var(--line) 68%, transparent);
}

.editor-quote__head::after {
  content: "";
  flex: 1 1 2rem;
  height: 1px;
  min-width: 1rem;
  background: linear-gradient(
    90deg,
    color-mix(in srgb, var(--line) 78%, transparent),
    transparent
  );
}

.editor-quote__title {
  position: relative;
  min-width: 0;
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

.editor-quote__title::before {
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
    color-mix(in srgb, var(--alert) 58%, transparent)
  );
}

.quote-list {
  min-width: 0;
  margin: clamp(1.15rem, 3vw, 1.8rem) 0 0;
  padding: 0;
  list-style: none;
}

.quote-row {
  min-width: 0;
}

.quote-row + .quote-row {
  margin-top: clamp(1.15rem, 3vw, 1.65rem);
}

.quote-row__meta {
  display: flex;
  min-width: 0;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.25rem 1rem;
  margin-bottom: 0.55rem;
}

.quote-row__label {
  min-width: 0;
  flex: 1 1 15rem;
  color: var(--ink-dim);
  font-family: var(--font-serif);
  font-size: clamp(0.84rem, 0.8rem + 0.16vw, 0.96rem);
  font-weight: 500;
  line-height: 1.6;
  overflow-wrap: anywhere;
}

.quote-row__value {
  flex: 0 0 auto;
  margin-left: auto;
  color: color-mix(in srgb, var(--gold) 78%, var(--ink));
  font-family: var(--font-mono);
  font-size: clamp(0.93rem, 0.85rem + 0.35vw, 1.15rem);
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.01em;
  line-height: 1.4;
  white-space: nowrap;
}

.quote-row--after .quote-row__label {
  color: color-mix(in srgb, var(--ink) 88%, var(--alert-text));
}

.quote-row--after .quote-row__value {
  color: var(--alert-text);
}

.quote-track {
  position: relative;
  width: 100%;
  height: clamp(0.82rem, 1.8vw, 1.1rem);
  overflow: hidden;
  border: 1px solid color-mix(in srgb, var(--ink) 9%, var(--line));
  border-radius: 3px;
  background:
    linear-gradient(
      180deg,
      color-mix(in srgb, var(--ink) 3%, transparent),
      color-mix(in srgb, var(--ink) 7%, transparent)
    ),
    color-mix(in srgb, var(--paper-3) 36%, transparent);
}

.quote-track::before {
  content: "";
  position: absolute;
  inset: 0;
  background: repeating-linear-gradient(
    90deg,
    transparent 0 calc(8.333% - 1px),
    color-mix(in srgb, var(--line) 22%, transparent) calc(8.333% - 1px) 8.333%
  );
  opacity: 0.52;
  pointer-events: none;
}

.quote-track__tick {
  position: absolute;
  top: 0;
  bottom: 0;
  z-index: 2;
  width: 1px;
  background: color-mix(in srgb, var(--ink-faint) 28%, transparent);
  pointer-events: none;
}

.quote-track__tick--quarter {
  left: 25%;
}

.quote-track__tick--half {
  left: 50%;
}

.quote-track__tick--three-quarter {
  left: 75%;
}

.quote-fill {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  z-index: 1;
  display: block;
  min-width: 2px;
  border-radius: 1px;
  background:
    linear-gradient(
      180deg,
      color-mix(in srgb, var(--gold) 82%, var(--ink)),
      color-mix(in srgb, var(--gold) 80%, var(--alert))
    );
  box-shadow:
    0 0 16px -6px color-mix(in srgb, var(--gold) 58%, transparent),
    inset 0 1px 0 color-mix(in srgb, var(--ink) 18%, transparent);
}

.quote-row--after .quote-fill {
  background:
    linear-gradient(
      180deg,
      color-mix(in srgb, var(--alert) 72%, var(--gold)),
      var(--alert)
    );
  box-shadow:
    0 0 16px -7px color-mix(in srgb, var(--alert) 52%, transparent),
    inset 0 1px 0 color-mix(in srgb, var(--ink) 12%, transparent);
}

.quote-fill__head {
  position: absolute;
  inset: 0 1px 0 auto;
  width: 2px;
  background: color-mix(in srgb, var(--paper) 62%, transparent);
  opacity: 0.76;
}

.editor-note {
  margin: clamp(1.25rem, 3vw, 1.8rem) 0 0;
  padding: 0.7rem 0.85rem;
  border-left: 2px solid color-mix(in srgb, var(--alert) 66%, var(--line));
  border-radius: 0 var(--radius-xs) var(--radius-xs) 0;
  background: color-mix(in srgb, var(--alert) 6%, transparent);
  color: var(--ink-dim);
  font-family: var(--font-sans);
  font-size: clamp(0.7rem, 0.67rem + 0.12vw, 0.78rem);
  line-height: 1.75;
  overflow-wrap: anywhere;
}

@media (max-width: 640px) {
  .editor-quote {
    padding: 1.05rem 0.9rem 0.95rem;
    border-radius: var(--radius-md);
  }

  .editor-quote::before {
    top: 0.85rem;
    bottom: 0.85rem;
    width: 2px;
  }

  .editor-quote::after {
    top: 0.55rem;
    right: 0.55rem;
    width: 0.9rem;
    height: 0.9rem;
  }

  .editor-quote__head {
    padding-bottom: 0.6rem;
  }

  .editor-quote__head::after {
    display: none;
  }

  .editor-quote__title {
    padding-left: 0.65rem;
    font-size: 0.98rem;
    line-height: 1.5;
  }

  .quote-list {
    margin-top: 1.05rem;
  }

  .quote-row + .quote-row {
    margin-top: 1.1rem;
  }

  .quote-row__meta {
    gap: 0.15rem 0.7rem;
    margin-bottom: 0.42rem;
  }

  .quote-row__label {
    flex: 1 1 11rem;
    font-size: 0.82rem;
    line-height: 1.55;
  }

  .quote-row__value {
    margin-left: auto;
    font-size: 0.94rem;
  }

  .quote-track {
    height: 0.8rem;
  }

  .editor-note {
    margin-top: 1.15rem;
    padding: 0.6rem 0.7rem;
    font-size: 0.7rem;
    line-height: 1.7;
  }
}

@media (prefers-reduced-motion: reduce) {
  .editor-quote *,
  .editor-quote *::before,
  .editor-quote *::after {
    transition: none !important;
    animation: none !important;
  }
}
</style>
