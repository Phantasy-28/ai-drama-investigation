<script setup>
import { computed } from 'vue'
import SectionHead from '@/components/ui/SectionHead.vue'
import SectionSubhead from '@/components/ui/SectionSubhead.vue'
import PinBar from '@/components/layout/PinBar.vue'
import PaperCard from '@/components/design/PaperCard.vue'
import VulgarCases from './VulgarCases.vue'
import { CALLIGRAPHY, LEAD, META, PINBAR } from '@/data/chapters/vulgar.js'

/**
 * 02 侵权温床 · 低俗化内容
 * ------------------------------------------------------------
 * 页面只剩四块：章节头、新导语、八类样本互动、原结尾书法。
 * 底部保留静态阅读的 pinbar 证据入口；幕式舞台由 SceneFooter
 * 统一推进（infringement → pleasure）并隐藏该 pinbar。
 */

/* ------------------------------------------------------------------ */
/* 富文本白名单（导语与书法只出现 strong / b / br）                   */
/* ------------------------------------------------------------------ */

const RICH_TAGS = new Set(['B', 'STRONG', 'I', 'EM', 'BR', 'A'])
const RICH_ATTRS = new Set(['href', 'target', 'rel'])

function sanitizeRich(html) {
  if (typeof document === 'undefined' || html == null) return ''
  const template = document.createElement('template')
  template.innerHTML = String(html)

  template.content.querySelectorAll('*').forEach((node) => {
    if (!RICH_TAGS.has(node.tagName)) {
      node.replaceWith(...node.childNodes)
      return
    }
    for (const attr of Array.from(node.attributes)) {
      if (!RICH_ATTRS.has(attr.name.toLowerCase())) node.removeAttribute(attr.name)
    }
    if (node.tagName === 'A') {
      node.setAttribute('target', '_blank')
      node.setAttribute('rel', 'noopener noreferrer')
    }
  })

  return template.innerHTML
}

const safeLead = computed(() => sanitizeRich(LEAD.html))
const safeCalligraphy = computed(() => sanitizeRich(CALLIGRAPHY.html))
</script>

<template>
  <section
    id="vulgar"
    class="chapter vulgar"
    aria-labelledby="vulgar-title"
    data-chapter="vulgar"
  >
    <SectionHead
      heading-id="vulgar-title"
      :no="META.chapter"
      :kicker="META.eyebrow"
      :title="META.title"
    />

    <div class="chapter-body vulgar__body">
      <SectionSubhead
        no="5.2"
        title='低俗化：比同质化更可怕的"向下沉沦"'
      />
      <h3 class="vulgar-evidence">证物11｜AI短剧低俗化样本检索</h3>
      <!-- 标题下新导语：三处加粗 -->
      <!-- eslint-disable-next-line vue/no-v-html -->
      <p class="vulgar-lead" v-html="safeLead"></p>

      <!-- 八类低俗样本：点击调取图片、类别、剧名与完整说明 -->
      <VulgarCases />

      <!-- 原结尾书法两行，放在互动之后 -->
      <PaperCard as="div" tone="paper" class="vulgar-calligraphy">
        <div class="vulgar-calligraphy__inner">
          <!-- eslint-disable-next-line vue/no-v-html -->
          <p v-html="safeCalligraphy"></p>
        </div>
      </PaperCard>

      <!-- 静态阅读保留证据入口；幕式舞台由 SceneFooter 统一推进并隐藏 -->
      <PinBar group="infringement" :evidence-label="PINBAR.value" />
    </div>
  </section>
</template>

<style scoped>
html[data-scene-mode="1"] .vulgar {
  padding-top: clamp(2.75rem, 7vh, 4.5rem);
  padding-bottom: clamp(2.5rem, 7vh, 4rem);
}

.vulgar__body {
  min-width: 0;
}

.vulgar-evidence {
  width: min(100%, 64rem);
  margin: clamp(1rem, 2vw, 1.4rem) auto 0;
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: clamp(1.15rem, 1.02rem + 0.45vw, 1.35rem);
  font-weight: 600;
  line-height: 1.5;
}

/* 标题与导语要贴在一起：收紧 SectionHead 的默认大留白。 */
.vulgar :deep(.section-head) {
  margin-bottom: clamp(1.15rem, 2.4vw, 1.8rem);
}

.vulgar__body > * + * {
  margin-top: clamp(1.7rem, 3.4vw, 2.65rem);
}

/* ============================================================
   新导语
   ============================================================ */

.vulgar-lead {
  position: relative;
  width: min(100%, 58rem);
  margin-inline: auto;
  padding:
    clamp(0.9rem, 2.2vw, 1.35rem)
    clamp(1rem, 2.6vw, 1.6rem)
    clamp(0.9rem, 2.2vw, 1.35rem)
    clamp(1.15rem, 3vw, 1.8rem);
  border-left: 3px solid var(--alert);
  border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
  background:
    linear-gradient(90deg, color-mix(in srgb, var(--alert-soft) 62%, transparent), transparent 74%),
    color-mix(in srgb, var(--paper) 34%, transparent);
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: clamp(1rem, 0.92rem + 0.38vw, 1.15rem);
  letter-spacing: 0.01em;
  line-height: 2;
  text-wrap: pretty;
  overflow-wrap: anywhere;
}

.vulgar-lead :deep(strong) {
  color: color-mix(in srgb, var(--gold) 46%, var(--ink));
  font-weight: 700;
}

/* ============================================================
   原结尾书法（两行，互动之后）
   ============================================================ */

.vulgar-calligraphy {
  position: relative;
  /* 64rem 内宽在 1440 下刚好容下第一截 34 字，保住原文的两段分行。 */
  max-width: 64rem;
  margin-inline: auto;
  padding: clamp(1.5rem, 4vw, 2.6rem) clamp(2rem, 6vw, 4.5rem);
  text-align: center;
}

.vulgar-calligraphy__inner {
  position: relative;
}

.vulgar-calligraphy :deep(p) {
  color: color-mix(in srgb, var(--alert) 88%, var(--ink));
  font-family: var(--font-kai);
  /*
   * 数据里这句用 <br> 断成两截：桌面 64rem 内宽可让两段各占一行；
   * 390 下可用宽约 300px，字号压到 0.82rem 起，并收紧字距避免过度换行。
   */
  font-size: clamp(0.82rem, 0.45rem + 1.4vw, 1.25rem);
  letter-spacing: 0.13em;
  line-height: 1.7;
}

/* 390 档：两截在 300px 内都无法单行容纳，收紧字距让断行更自然。 */
@media (max-width: 440px) {
  .vulgar-calligraphy :deep(p) {
    letter-spacing: 0.02em;
  }
}

/* ============================================================
   静态阅读的底部证据入口
   ============================================================ */

.vulgar__body > .pinbar {
  margin-top: clamp(2.2rem, 4.2vw, 3.2rem);
}

/* ============================================================
   响应式
   ============================================================ */

@media (max-width: 899px) {
  .vulgar__body > * + * {
    margin-top: clamp(1.55rem, 4.2vw, 2.25rem);
  }
}

@media (max-width: 640px) {
  html[data-scene-mode="1"] .vulgar {
    padding-top: clamp(2.25rem, 6vh, 3.25rem);
    padding-bottom: clamp(2rem, 6vh, 3rem);
  }

  .vulgar :deep(.section-head) {
    margin-bottom: 1rem;
  }

  .vulgar-lead {
    padding: 0.85rem 0.95rem 0.9rem 1rem;
    font-size: 0.98rem;
    line-height: 1.95;
  }

  .vulgar-calligraphy {
    padding-inline: var(--space-6);
  }
}
</style>
