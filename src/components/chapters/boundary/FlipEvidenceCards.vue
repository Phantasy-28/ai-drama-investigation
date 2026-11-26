<script setup>
import { ref } from 'vue'
import BoundaryEvidence from './BoundaryEvidence.vue'
import { EVIDENCE_52 } from '@/data/chapters/boundary.js'

/**
 * 证物 5-2 · 三张翻转卡
 *
 * - 前两张背面来自 boundary.js 的 back 数据，完整渲染；
 * - 第三张 back 为 null，原页面就是空卡：只保留正面「结案前 · 勿拆 /
 *   证物 5-2（叁）」，点击不做任何翻面、不补写内容；
 * - 原生 <button> 承载点击 / Enter / Space，:focus-visible 有可见焦点环；
 * - 翻面用 CSS 3D，盖章戳随翻面出现，无 GSAP / timer / listener。
 */

defineProps({
  evidence: {
    type: Object,
    default: () => EVIDENCE_52,
  },
})

const openCards = ref({})
const liveMessage = ref('')

function isOpen(card) {
  return Boolean(card.back) && openCards.value[card.id] === true
}

function toggleCard(card) {
  // 第三张是空卡：保持封存正面，不生成任何背面内容。
  if (!card.back) return

  const next = !isOpen(card)
  openCards.value = { ...openCards.value, [card.id]: next }
  liveMessage.value = next ? card.back.text : ''
}
</script>

<template>
  <BoundaryEvidence
    :id="evidence.anchor || 'ev52'"
    :title="evidence.title"
    :lead-html="evidence.leadHtml"
    class="flip-evidence"
  >
    <div class="flip-grid">
      <button
        v-for="card in evidence.cards"
        :key="card.id"
        type="button"
        class="flip-card"
        :class="{
          'is-open': isOpen(card),
          'flip-card--blank': !card.back,
        }"
        :data-card="card.id"
        :aria-label="card.front"
        :aria-expanded="card.back ? isOpen(card) : undefined"
        :aria-controls="card.back ? `ev52-${card.id}-back` : undefined"
        :aria-disabled="card.back ? undefined : 'true'"
        @click="toggleCard(card)"
      >
        <span class="flip-card__inner">
          <span
            class="flip-card__face flip-card__face--front"
            :aria-hidden="card.back && isOpen(card) ? 'true' : 'false'"
          >
            <span class="flip-card__pin" aria-hidden="true"></span>
            <span class="flip-card__seal">{{ evidence.frontSeal }}</span>
            <span class="flip-card__front-no">{{ card.front }}</span>
          </span>

          <span
            v-if="card.back"
            :id="`ev52-${card.id}-back`"
            class="flip-card__face flip-card__face--back"
            :aria-hidden="isOpen(card) ? 'false' : 'true'"
          >
            <span class="flip-card__k">{{ card.back.k }}</span>
            <strong class="flip-card__big">{{ card.back.big }}</strong>
            <span class="flip-card__body">{{ card.back.html }}</span>
            <span class="flip-card__stamp" aria-hidden="true">
              <span class="flip-card__stamp-no">5-2</span>
              <span class="flip-card__stamp-check">✓</span>
            </span>
          </span>
        </span>
      </button>
    </div>

    <p class="sr-only" aria-live="polite">{{ liveMessage }}</p>
  </BoundaryEvidence>
</template>

<style scoped>
.flip-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: clamp(0.75rem, 1.6vw, 1.15rem);
  min-width: 0;
}

.flip-card {
  position: relative;
  display: block;
  width: 100%;
  height: 18rem;
  min-width: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--ink);
  font: inherit;
  text-align: left;
  perspective: 1000px;
  cursor: pointer;
}

.flip-card--blank {
  cursor: default;
}

.flip-card:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 4px;
}

.flip-card__inner {
  position: absolute;
  inset: 0;
  display: block;
  transform-style: preserve-3d;
  -webkit-transform-style: preserve-3d;
  transition: transform 0.72s var(--ease-out);
}

.flip-card.is-open .flip-card__inner {
  transform: rotateY(180deg);
}

@media (hover: hover) and (pointer: fine) {
  .flip-card:not(.flip-card--blank):not(.is-open):hover .flip-card__inner {
    transform: translateY(-3px);
  }
}

.flip-card__face {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  padding: clamp(1rem, 2vw, 1.35rem);
  overflow: hidden;
  border: 1px solid var(--line);
  background: var(--paper);
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
}

/* ------------------------------------------------------------------ */
/* 正面：封存                                                */
/* ------------------------------------------------------------------ */

.flip-card__face--front {
  align-items: center;
  justify-content: center;
  gap: 0.9rem;
  border: 1px dashed color-mix(in srgb, var(--gold) 58%, var(--line));
  background:
    repeating-linear-gradient(
      135deg,
      color-mix(in srgb, var(--line) 20%, transparent) 0 1px,
      transparent 1px 13px
    ),
    linear-gradient(
      165deg,
      color-mix(in srgb, var(--paper-2) 92%, transparent),
      var(--paper)
    );
}

.flip-card__face--front::before {
  content: "";
  position: absolute;
  inset: 0.42rem;
  border: 1px solid color-mix(in srgb, var(--gold) 22%, transparent);
  pointer-events: none;
}

.flip-card__pin {
  position: absolute;
  top: 0.55rem;
  left: 50%;
  width: 0.42rem;
  height: 0.42rem;
  border-radius: 50%;
  background: var(--gold);
  box-shadow: 0 0 0 3px var(--gold-soft);
  transform: translateX(-50%);
  opacity: 0.8;
}

.flip-card__seal {
  display: inline-block;
  padding: 0.32rem 0.72rem;
  border: 2px solid var(--alert);
  color: var(--alert);
  font-family: var(--font-mono);
  font-size: 0.68rem;
  font-weight: 600;
  letter-spacing: 0.18em;
  line-height: 1.5;
  white-space: nowrap;
  transform: rotate(-6deg);
  opacity: 0.92;
}

.flip-card__front-no {
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: clamp(0.98rem, 0.7vw + 0.84rem, 1.18rem);
  letter-spacing: 0.1em;
  line-height: 1.5;
  text-align: center;
}

.flip-card--blank .flip-card__face--front {
  border-style: solid;
  border-color: color-mix(in srgb, var(--line) 90%, transparent);
  background:
    repeating-linear-gradient(
      135deg,
      color-mix(in srgb, var(--line) 34%, transparent) 0 1px,
      transparent 1px 9px
    ),
    var(--paper-2);
}

.flip-card--blank .flip-card__seal {
  border-color: color-mix(in srgb, var(--alert) 68%, var(--line));
  color: color-mix(in srgb, var(--alert) 74%, var(--ink-dim));
}

/* ------------------------------------------------------------------ */
/* 背面：数据                                                */
/* ------------------------------------------------------------------ */

.flip-card__face--back {
  justify-content: flex-start;
  border-color: color-mix(in srgb, var(--gold) 46%, var(--line));
  background:
    linear-gradient(
      180deg,
      color-mix(in srgb, var(--paper-2) 78%, transparent),
      var(--paper)
    );
  transform: rotateY(180deg);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--gold) 16%, transparent);
}

.flip-card__face--back::before {
  content: "";
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  width: 3px;
  background: linear-gradient(180deg, var(--gold), transparent 72%);
  opacity: 0.8;
}

.flip-card__k {
  color: color-mix(in srgb, var(--gold) 76%, var(--ink));
  font-family: var(--font-mono);
  font-size: 0.66rem;
  letter-spacing: 0.2em;
  line-height: 1.5;
}

.flip-card__big {
  padding-bottom: 0.45rem;
  border-bottom: 1px solid var(--line);
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: clamp(1.02rem, 0.75vw + 0.82rem, 1.3rem);
  font-weight: 600;
  letter-spacing: 0.015em;
  line-height: 1.5;
  text-wrap: pretty;
  overflow-wrap: anywhere;
}

.flip-card__body {
  display: block;
  padding-right: 2.6rem;
  color: var(--ink-dim);
  font-size: 0.8rem;
  letter-spacing: 0.01em;
  line-height: 1.8;
  overflow-wrap: anywhere;
}

.flip-card__stamp {
  position: absolute;
  right: 0.85rem;
  bottom: 0.8rem;
  display: grid;
  place-items: center;
  width: 3.1rem;
  height: 3.1rem;
  border: 2px solid var(--gold);
  border-radius: 50%;
  color: var(--gold);
  opacity: 0;
  transform: rotate(-14deg) scale(1.55);
  transition:
    opacity 0.28s var(--ease-out) 0.36s,
    transform 0.32s var(--ease-out) 0.36s;
}

.flip-card__stamp::before {
  content: "";
  position: absolute;
  inset: 0.2rem;
  border: 1px solid color-mix(in srgb, var(--gold) 55%, transparent);
  border-radius: 50%;
}

.flip-card.is-open .flip-card__stamp {
  opacity: 0.88;
  transform: rotate(-14deg) scale(1);
}

.flip-card__stamp-no {
  font-family: var(--font-mono);
  font-size: 0.66rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  line-height: 1;
}

.flip-card__stamp-check {
  font-size: 0.82rem;
  line-height: 1;
}

@media (max-width: 900px) {
  .flip-grid {
    grid-template-columns: 1fr;
  }

  .flip-card {
    height: 17.5rem;
  }
}

@media (max-width: 420px) {
  .flip-card {
    height: 18rem;
  }

  .flip-card__face {
    padding: 1rem 0.9rem;
  }
}
</style>
