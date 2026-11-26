<script setup>
import SectionHead from '@/components/ui/SectionHead.vue'
import { META } from '@/data/chapters/quality.js'

/**
 * 05 内容春天 · 高质量内容 —— 空章。
 *
 * 只渲染章号 05 与结构标题；没有 lead、正文、解释、pinbar 或证据卡。
 * 下面的空档案视觉全部是 aria-hidden 的装饰，不含任何文本。
 */
</script>

<template>
  <section
    id="quality"
    class="chapter chapter--quality"
    aria-labelledby="quality-title"
    data-chapter="quality"
  >
    <SectionHead :no="META.chapter" :title="META.title" heading-id="quality-title" />

    <div class="quality-blank" aria-hidden="true">
      <span class="quality-blank__fold"></span>
      <span class="quality-blank__rule quality-blank__rule--left"></span>
      <span class="quality-blank__rule quality-blank__rule--right"></span>
    </div>
  </section>
</template>

<style scoped>
/* 空章仍保留一个完整章节的呼吸空间，但不加载任何正文。 */
.chapter--quality {
  display: flex;
  flex-direction: column;
  min-height: clamp(36rem, 72svh, 54rem);
}

.chapter--quality .section-head {
  flex: 0 0 auto;
  margin-bottom: clamp(2.25rem, 4.5vw, 3.5rem);
}

/* 极简空档案：一张有折角、打孔与横线的空白卷宗纸。 */
.quality-blank {
  position: relative;
  flex: 1 1 auto;
  width: min(100%, var(--content-max));
  min-height: clamp(13rem, 30svh, 22rem);
  margin-inline: auto;
  border: 1px solid color-mix(in srgb, var(--line) 72%, transparent);
  background:
    repeating-linear-gradient(
      180deg,
      transparent 0 2.55rem,
      color-mix(in srgb, var(--line) 34%, transparent) 2.55rem calc(2.55rem + 1px)
    ),
    linear-gradient(
      180deg,
      color-mix(in srgb, var(--paper) 68%, transparent),
      color-mix(in srgb, var(--paper-2) 24%, transparent)
    );
  box-shadow: var(--shadow-1);
  opacity: 0.86;
}

/* 左上角的档案页签 */
.quality-blank::before {
  content: "";
  position: absolute;
  top: -1px;
  left: clamp(1.5rem, 4vw, 3rem);
  width: clamp(3.5rem, 8vw, 5.5rem);
  height: clamp(0.9rem, 1.8vw, 1.2rem);
  border: 1px solid color-mix(in srgb, var(--line) 72%, transparent);
  border-bottom: 0;
  background: var(--paper);
}

/* 左侧打孔 */
.quality-blank::after {
  content: "";
  position: absolute;
  top: 1.6rem;
  bottom: 1.6rem;
  left: clamp(0.8rem, 2vw, 1.25rem);
  width: 0.55rem;
  background: radial-gradient(
      circle,
      var(--bg) 0 0.16rem,
      transparent 0.17rem
    )
    0 0 / 0.55rem 1.9rem repeat-y;
  opacity: 0.72;
}

.quality-blank__fold {
  position: absolute;
  top: -1px;
  right: -1px;
  width: clamp(1.1rem, 2.4vw, 1.6rem);
  height: clamp(1.1rem, 2.4vw, 1.6rem);
  background: linear-gradient(
    225deg,
    var(--bg) 0 47%,
    color-mix(in srgb, var(--line) 80%, transparent) 47% 50%,
    transparent 50%
  );
}

.quality-blank__rule {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 1px;
  background: color-mix(in srgb, var(--line) 46%, transparent);
}

.quality-blank__rule--left {
  left: 22%;
}

.quality-blank__rule--right {
  right: 14%;
}

@media (max-width: 640px) {
  .chapter--quality {
    min-height: 33rem;
  }

  .quality-blank__rule--left {
    left: 16%;
  }

  .quality-blank__rule--right {
    right: 11%;
  }
}
</style>
