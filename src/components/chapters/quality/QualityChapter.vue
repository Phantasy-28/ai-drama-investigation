<script setup>
import SectionHead from '@/components/ui/SectionHead.vue'
import Pin3D from '@/components/design/Pin3D.vue'
import Stamp3D from '@/components/design/Stamp3D.vue'
import { META } from '@/data/chapters/quality.js'

/**
 * 05 内容春天 · 高质量内容 —— 空章。
 *
 * 只渲染章号 05、结构标题，以及空档案中央的「证据待上传」纸章状态；
 * 没有 lead、正文、解释、pinbar 或证据卡。
 * 空档案纸面本身是 aria-hidden 的装饰；纸章是页面正文，带可读标签，
 * 不能被父级 aria-hidden 吞掉。
 * 推进按钮由 SceneFooter 负责（继续到结案陈词）。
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

    <div class="quality-blank-frame">
      <div class="quality-blank" aria-hidden="true">
        <Pin3D class="quality-blank__pin pin-3d--pin-top" size="lg" />
        <span class="quality-blank__fold"></span>
        <span class="quality-blank__rule quality-blank__rule--left"></span>
        <span class="quality-blank__rule quality-blank__rule--right"></span>
      </div>

      <span class="quality-blank__status">
        <Stamp3D
          class="quality-blank__stamp"
          tone="ink"
          size="lg"
          :angle="-3"
          text="证据待上传"
          label="证据待上传"
        />
      </span>
    </div>
  </section>
</template>

<style scoped>
html[data-scene-mode="1"] .chapter--quality {
  padding-top: clamp(2.75rem, 7vh, 4.5rem);
  padding-bottom: clamp(2.5rem, 7vh, 4rem);
}

/* 空章仍保留一个完整章节的呼吸空间，但不加载任何正文。 */
.chapter--quality {
  display: flex;
  min-height: clamp(30rem, 64svh, 44rem);
  flex-direction: column;
}

.chapter--quality .section-head {
  flex: 0 0 auto;
  margin-bottom: clamp(2rem, 4vw, 3rem);
}

/* 空档案外框：纸面与中央纸章共用同一块定位区域。 */
.quality-blank-frame {
  position: relative;
  display: flex;
  flex: 1 1 auto;
  width: min(100%, var(--content-max));
  margin-inline: auto;
}

/* 极简空档案：一张有折角、打孔与横线的空白卷宗纸。 */
.quality-blank {
  position: relative;
  flex: 1 1 auto;
  width: 100%;
  min-height: clamp(13rem, 30svh, 22rem);
  border: 1px solid color-mix(in srgb, var(--line) 72%, transparent);
  border-radius: var(--radius-card);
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

.quality-blank__pin {
  z-index: 4;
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
  border-radius: var(--radius-xs) var(--radius-xs) 0 0;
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
  border-radius: 0 var(--radius-card) 0 0;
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

/* 「证据待上传」纸章：空档案中央略偏下。
   独立于 aria-hidden 的纸面，也不继承其 0.86 透明度，
   暗/亮主题下都保持足够对比。 */
.quality-blank__status {
  position: absolute;
  top: 54%;
  right: clamp(0.75rem, 5%, 2.5rem);
  left: clamp(0.75rem, 5%, 2.5rem);
  z-index: 3;
  display: flex;
  justify-content: center;
  transform: translateY(-50%);
  pointer-events: none;
}

.quality-blank-frame .quality-blank__stamp {
  max-width: 100%;
  color: color-mix(in srgb, var(--seal-red) 45%, var(--ink) 55%);
  background:
    linear-gradient(
      180deg,
      color-mix(in srgb, var(--paper) 94%, #fff 6%),
      color-mix(in srgb, var(--paper) 96%, var(--bg) 4%)
    );
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--paper) 58%, transparent),
    0 3px 0 color-mix(in srgb, var(--line) 58%, transparent),
    0 10px 22px -12px rgba(0, 0, 0, 0.6);
  font-size: clamp(1.15rem, 0.8rem + 1.2vw, 1.5rem);
  letter-spacing: 0.12em;
  text-indent: 0.12em;
}

@media (max-width: 899px) {
  html[data-scene-mode="1"] .chapter--quality {
    padding-top: clamp(2.25rem, 6vh, 3.5rem);
    padding-bottom: clamp(2rem, 6vh, 3rem);
  }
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
