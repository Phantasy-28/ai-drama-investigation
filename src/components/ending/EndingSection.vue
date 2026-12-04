<script setup>
import SectionSubhead from '@/components/ui/SectionSubhead.vue'
import { VERDICT } from '@/data/ending.js'

const props = defineProps({
  embedded: {
    type: Boolean,
    default: false,
  },
})

/**
 * EndingSection —— 结案陈词（ending 主幕）。
 *
 * 文案来自 ending.js（原 _ending.html + script-2.js），不新增结语。
 * 卷宗在陈词之后收束：其后的归档与登记环节已移除，
 * 页脚与「下一站」由 SceneFooter 在外部负责。
 * 幕式约束：
 * - 滚动由 SceneStage 的 .scene-scroll 提供；本组件不创建 ScrollTrigger / pin；
 * - 纸页保留旧纸色与纹理，印章沿用陈词纸内的「结案存档」章。
 */
</script>

<template>
  <section
    id="ending"
    class="chapter ending-section"
    :class="{ 'is-embedded': props.embedded }"
    aria-label="结案陈词"
    data-chapter="ending"
  >
    <div class="ending">
      <SectionSubhead no="8.1" title="结案陈词" />
      <div class="verdict">
        <p class="verdict-ornament">{{ VERDICT.ornament }}</p>
        <p
          v-for="(line, index) in VERDICT.lines"
          :key="`verdict-${index}`"
          class="verdict-line"
          :class="{ 'is-strong': line.strong }"
        >
          {{ line.text }}
        </p>
        <span class="verdict-seal">{{ VERDICT.seal }}</span>
        <span class="verdict-brush" aria-hidden="true"></span>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* 档案纸文档：两主题下都使用纸色，正文用深墨，保证对比度 */
.ending-section {
  --doc-bg: #f8f1e0;
  --doc-bg-2: #efe2c6;
  --doc-ink: #2a2419;
  --doc-dim: #6a5c44;
  --doc-line: rgba(122, 96, 52, 0.3);
  --doc-red: #8e1712;
  --doc-red-bright: #b3201f;
}

.ending-section.is-embedded {
  padding: 0;
  border-top: 0;
  border-radius: 0;
}

.ending-section.is-embedded::before {
  display: none;
}

/* 幕式舞台：压缩章节上下留白，让结案纸页更快进入视野（静态阅读保留原节奏） */
html[data-scene-mode="1"] .ending-section {
  padding-top: clamp(2.5rem, 6.5vh, 4rem);
  padding-bottom: clamp(2.75rem, 7vh, 4.5rem);
}

.ending {
  width: min(100%, var(--content-max));
  margin-inline: auto;
  text-align: center;
}

.ending :deep(.section-subhead) {
  width: min(100%, 880px);
  margin-inline: auto;
}

/* ---------------- 结案陈词 ---------------- */

.verdict {
  position: relative;
  width: min(100%, 880px);
  margin: 0 auto;
  padding: clamp(2.5rem, 4.5vw, 3.75rem) clamp(1.4rem, 4vw, 3rem) clamp(4.5rem, 6vw, 5.5rem);
  overflow: hidden;
  border: 1px solid var(--doc-line);
  border-radius: 4px;
  color: var(--doc-ink);
  background:
    radial-gradient(ellipse at 18% 12%, rgba(160, 120, 50, 0.1), transparent 55%),
    radial-gradient(ellipse at 86% 92%, rgba(158, 27, 30, 0.09), transparent 52%),
    linear-gradient(165deg, var(--doc-bg), var(--doc-bg-2));
  box-shadow:
    0 2px 0 rgba(255, 249, 231, 0.5),
    0 4px 0 rgba(120, 94, 54, 0.16),
    0 24px 60px -34px rgba(74, 54, 30, 0.5),
    inset 0 0 60px rgba(140, 107, 47, 0.07);
}

.verdict::before {
  content: "";
  position: absolute;
  inset: 10px;
  border: 1px solid rgba(140, 107, 47, 0.32);
  border-radius: 2px;
  pointer-events: none;
}

.verdict-ornament {
  margin-bottom: clamp(1.4rem, 3vw, 2rem);
  color: var(--doc-dim);
  font-family: var(--font-mono);
  font-size: clamp(0.7rem, 0.82vw, 0.9rem);
  font-weight: 700;
  letter-spacing: 0.55em;
  line-height: 1.7;
}

.verdict-line {
  margin: 0;
  color: var(--doc-red);
  font-family: var(--font-kai);
  font-size: clamp(1.05rem, 2.2vw, 1.7rem);
  letter-spacing: 0.22em;
  line-height: 1.95;
  text-wrap: balance;
}

.verdict-line.is-strong {
  position: relative;
  margin-top: 1.4rem;
  padding-top: 1.6rem;
  color: var(--doc-red-bright);
  font-size: clamp(1.3rem, 3vw, 2.3rem);
  letter-spacing: 0.16em;
}

.verdict-line.is-strong::before {
  content: "";
  position: absolute;
  top: 0;
  left: 50%;
  width: 150px;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(158, 27, 30, 0.7), transparent);
  transform: translateX(-50%);
}

.verdict-seal {
  position: absolute;
  right: clamp(1rem, 3vw, 2.4rem);
  bottom: clamp(1.2rem, 2.6vw, 2.1rem);
  padding: 0.75rem 0.42rem;
  border: 1px solid color-mix(in srgb, var(--doc-red) 58%, transparent);
  border-radius: var(--radius-sm);
  color: #f7ede0;
  background: linear-gradient(160deg, #d4462f, var(--alert));
  box-shadow:
    0 8px 22px rgba(158, 27, 30, 0.32),
    inset 0 1px 0 rgba(255, 240, 220, 0.34),
    inset 0 -3px 8px rgba(90, 12, 8, 0.36);
  font-family: var(--font-kai);
  font-size: clamp(0.78rem, 0.9vw, 1rem);
  font-weight: 900;
  letter-spacing: 0.45em;
  line-height: 1.2;
  transform: rotate(3deg);
  writing-mode: vertical-rl;
}

.verdict-brush {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  height: 7px;
  background: linear-gradient(
    90deg,
    transparent 2%,
    rgba(158, 27, 30, 0.75) 18%,
    rgba(158, 27, 30, 0.55) 55%,
    rgba(158, 27, 30, 0.8) 82%,
    transparent 98%
  );
  filter: blur(0.4px);
}

/* ---------------- 兜底 ---------------- */

@media (max-width: 720px) {
  .verdict {
    padding-bottom: 6.5rem;
  }

  .verdict-line {
    letter-spacing: 0.12em;
  }

  .verdict-line.is-strong {
    letter-spacing: 0.1em;
  }

  .verdict-seal {
    right: 0.7rem;
    bottom: 0.8rem;
    padding: 0.55rem 0.3rem;
    font-size: 0.7rem;
    letter-spacing: 0.3em;
  }
}
</style>
