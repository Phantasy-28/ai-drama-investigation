<script setup>
/**
 * WordcloudEvidence —— 证物 2-1 的红果端 / 抖音端词频图。
 *
 * 两张图均为原图等比缩放（2480 × 2000），整幅呈现、不裁切、不重绘；
 * 上下通栏单列：纸卡内容宽约 71rem，若桌面并排，单张只剩 ~500px，
 * 密集的题材标签会小到不可读，因此桌面与移动端同构，用满整行宽度。
 * 「查看原图」在新标签打开 WebP 原文件，方便小屏放大查看细节。
 */
defineProps({
  images: {
    type: Array,
    default: () => [],
  },
})
</script>

<template>
  <div v-if="images.length" class="wordcloud">
    <figure
      v-for="(image, index) in images"
      :key="image.id || index"
      class="wordcloud__item"
    >
      <figcaption class="wordcloud__head">
        <span class="wordcloud__tag">{{ image.label }}</span>
        <a
          class="wordcloud__open"
          :href="image.src"
          target="_blank"
          rel="noopener noreferrer"
          :aria-label="`查看${image.label}词频图原图`"
        >
          查看原图<span class="wordcloud__open-mark" aria-hidden="true">↗</span>
        </a>
      </figcaption>

      <div class="wordcloud__frame">
        <img
          class="wordcloud__img"
          :src="image.src"
          :alt="image.alt"
          :width="image.width"
          :height="image.height"
          loading="eager"
          decoding="async"
        />
      </div>
    </figure>
  </div>
</template>

<style scoped>
.wordcloud {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: clamp(1rem, 2.2vw, 1.5rem);
  min-width: 0;
  margin-top: clamp(1rem, 2.2vw, 1.45rem);
}

.wordcloud__item {
  min-width: 0;
  margin: 0;
}

.wordcloud__head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.4rem 0.85rem;
  margin-bottom: 0.55rem;
}

.wordcloud__tag {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.22rem 0.7rem;
  border: 1px solid color-mix(in srgb, var(--gold) 42%, var(--line));
  border-radius: var(--radius-pill);
  background: color-mix(in srgb, var(--paper-2) 70%, transparent);
  color: color-mix(in srgb, var(--gold) 78%, var(--ink));
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.14em;
  line-height: 1.7;
}

.wordcloud__tag::before {
  content: "";
  flex: 0 0 auto;
  width: 0.4rem;
  height: 0.4rem;
  background: var(--gold);
  transform: rotate(45deg);
}

.wordcloud__open {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  color: var(--ink-dim);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.06em;
  line-height: 1.6;
  text-decoration: none;
  text-underline-offset: 0.25em;
  transition: color var(--duration-base) var(--ease-out);
}

.wordcloud__open-mark {
  font-size: 0.9em;
  line-height: 1;
}

.wordcloud__open:hover {
  color: var(--gold);
  text-decoration: underline;
}

.wordcloud__open:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 3px;
}

/* 暗底图装进旧纸卡：留一圈卡纸边，不加遮罩、不裁切画面。 */
.wordcloud__frame {
  padding: clamp(0.28rem, 0.65vw, 0.45rem);
  border: 1px solid color-mix(in srgb, var(--gold) 30%, var(--line));
  border-radius: var(--radius-card);
  background:
    linear-gradient(
      158deg,
      color-mix(in srgb, var(--paper-2) 92%, #000) 0%,
      var(--paper) 74%
    );
  box-shadow:
    var(--shadow-1),
    inset 0 1px 0 color-mix(in srgb, var(--paper) 46%, transparent);
  overflow: hidden;
}

.wordcloud__img {
  display: block;
  width: 100%;
  max-width: 100%;
  height: auto;
  border-radius: calc(var(--radius-card) - 0.35rem);
  background: #070504;
}

@media (hover: hover) and (pointer: fine) {
  .wordcloud__frame:hover {
    border-color: color-mix(in srgb, var(--gold) 52%, var(--line));
  }
}

@media (max-width: 640px) {
  .wordcloud {
    gap: 0.9rem;
    margin-top: 0.95rem;
  }

  .wordcloud__head {
    margin-bottom: 0.45rem;
  }

  .wordcloud__frame {
    padding: 0.3rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .wordcloud__open {
    transition: none;
  }
}
</style>
