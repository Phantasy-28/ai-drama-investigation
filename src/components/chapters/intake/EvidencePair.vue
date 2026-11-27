<script setup>
/**
 * EvidencePair —— 证物 1-1 的双图并置。
 *
 * 只呈现媒体清单里的两张证据图：不轮播、不播放、不加可见图注；
 * alt 仅交给读屏。图片按原始比例展开（natural height），不做裁切；
 * 纸卡装裱 + 轻 hover，桌面两列 / 移动端单列。
 */
defineProps({
  images: {
    type: Array,
    default: () => [],
  },
})
</script>

<template>
  <div
    v-if="images.length"
    class="evidence-pair"
    :class="{ 'evidence-pair--single': images.length === 1 }"
  >
    <div
      v-for="(image, index) in images"
      :key="image.id || index"
      class="evidence-pair__card"
    >
      <picture class="evidence-pair__picture">
        <source :srcset="image.avif" type="image/avif" />
        <source :srcset="image.webp" type="image/webp" />
        <img
          class="evidence-pair__img"
          :src="image.webp"
          :alt="image.alt"
          :width="image.width"
          :height="image.height"
          loading="eager"
          decoding="async"
        />
      </picture>
    </div>
  </div>
</template>

<style scoped>
.evidence-pair {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-items: start;
  gap: clamp(0.6rem, 1.4vw, 1rem);
  min-width: 0;
  margin-top: clamp(0.9rem, 1.8vw, 1.25rem);
}

.evidence-pair--single {
  grid-template-columns: minmax(0, 1fr);
}

/* 暗房旧纸装裱：纸边 + 内侧照片，轻轻抬起的卡纸。 */
.evidence-pair__card {
  position: relative;
  min-width: 0;
  padding: clamp(0.35rem, 0.8vw, 0.6rem);
  border: 1px solid color-mix(in srgb, var(--gold) 34%, var(--line));
  border-radius: var(--radius-card);
  background:
    repeating-linear-gradient(
      0deg,
      transparent 0 3px,
      color-mix(in srgb, var(--ink) 2.5%, transparent) 3px 4px
    ),
    linear-gradient(
      158deg,
      color-mix(in srgb, var(--paper-2) 94%, #000) 0%,
      var(--paper) 72%
    );
  box-shadow:
    var(--shadow-1),
    inset 0 1px 0 color-mix(in srgb, var(--paper) 48%, transparent);
  transition:
    transform var(--duration-base) var(--ease-out),
    border-color var(--duration-base) var(--ease-out),
    box-shadow var(--duration-base) var(--ease-out);
}

.evidence-pair__picture {
  position: relative;
  display: block;
  overflow: hidden;
  border-radius: calc(var(--radius-card) - 0.4rem);
  background: #070504;
  box-shadow:
    inset 0 0 0 1px rgba(0, 0, 0, 0.45),
    inset 0 0 30px rgba(0, 0, 0, 0.22);
  isolation: isolate;
}

.evidence-pair__picture::after {
  content: "";
  position: absolute;
  inset: 0;
  background:
    radial-gradient(ellipse at 50% 42%, transparent 56%, rgba(0, 0, 0, 0.2) 100%),
    linear-gradient(180deg, rgba(255, 235, 200, 0.035), transparent 26%);
  pointer-events: none;
}

.evidence-pair__img {
  display: block;
  width: 100%;
  height: auto;
  transition: filter var(--duration-base) var(--ease-out);
}

@media (hover: hover) and (pointer: fine) {
  .evidence-pair__card:hover {
    border-color: color-mix(in srgb, var(--gold) 58%, var(--line));
    transform: translateY(-2px);
    box-shadow:
      0 18px 32px -24px rgba(0, 0, 0, 0.82),
      inset 0 1px 0 color-mix(in srgb, var(--paper) 54%, transparent);
  }

  .evidence-pair__card:hover .evidence-pair__img {
    filter: brightness(1.035);
  }
}

@media (max-width: 720px) {
  .evidence-pair {
    grid-template-columns: minmax(0, 1fr);
    gap: 0.75rem;
    margin-top: 0.9rem;
  }

  .evidence-pair__card {
    padding: 0.4rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .evidence-pair__card,
  .evidence-pair__img {
    transition: none;
  }

  .evidence-pair__card:hover {
    transform: none;
  }
}

html[data-motion="reduced"] .evidence-pair__card:hover,
html[data-motion="static"] .evidence-pair__card:hover {
  transform: none;
}
</style>
