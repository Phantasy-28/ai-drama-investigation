<script setup>
import { computed } from 'vue'
import Pin3D from '@/components/design/Pin3D.vue'

/**
 * 三张卡的导语 / 案例档案。
 * voice / wash 的正文段落不在 VoiceBlindTest / WashTest 内，由这里按 CARDS 数据渲染。
 * 文案、顺序、标点全部来自 infringement.js；这里只做白名单清洗与排版。
 */

const props = defineProps({
  card: {
    type: Object,
    required: true,
  },
})

const RICH_TAGS = new Set(['B', 'STRONG', 'I', 'EM', 'BR', 'SPAN', 'A'])
const RICH_ATTRS = new Set(['href', 'target', 'rel', 'class'])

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
      if (!RICH_ATTRS.has(attr.name.toLowerCase())) {
        node.removeAttribute(attr.name)
      }
    }
    if (node.tagName === 'A') {
      node.setAttribute('target', '_blank')
      node.setAttribute('rel', 'noopener noreferrer')
    }
  })

  return template.innerHTML
}

/**
 * 段落统一成 { html, emphasis }：html 为清洗后的富文本，emphasis 标记需要加重的
 * 关键段（wash 第 3 段由 infringement.js 显式给出）。缺省一律按普通段渲染。
 */
const paragraphs = computed(() =>
  (props.card.paragraphs || []).map((item) => ({
    html: sanitizeRich(item?.html),
    emphasis: Boolean(item?.emphasis),
  })),
)

const caseFile = computed(() => props.card.caseFile || null)

const caseParagraphs = computed(() => {
  if (!caseFile.value) return []
  return (caseFile.value.paragraphs || []).map((item) => sanitizeRich(item.html))
})
</script>

<template>
  <div class="card-lead">
    <!-- eslint-disable-next-line vue/no-v-html -->
    <p
      v-for="(item, index) in paragraphs"
      :key="`lead-${index}`"
      class="card-lead__para"
      :class="{ 'card-lead__para--emphasis': item.emphasis }"
      v-html="item.html"
    ></p>

    <section v-if="caseFile" class="card-lead__case">
      <Pin3D class="card-lead__pin pin-3d--pin-top" size="sm" />
      <p class="card-lead__case-tag">{{ caseFile.tag }}</p>
      <p class="card-lead__case-title">{{ caseFile.title }}</p>
      <!-- eslint-disable-next-line vue/no-v-html -->
      <p
        v-for="(html, index) in caseParagraphs"
        :key="`case-${index}`"
        class="card-lead__case-para"
        v-html="html"
      ></p>
    </section>
  </div>
</template>

<style scoped>
.card-lead {
  display: flex;
  max-width: 56rem;
  margin-inline: auto;
  flex-direction: column;
  gap: var(--space-4);
}

.card-lead__para {
  color: var(--ink-dim);
  font-size: var(--text-base);
  line-height: var(--leading-normal);
}

/* wash 第 3 段：只把这一段抬成「重点句」，其余段落维持正文观感。 */
.card-lead__para--emphasis {
  color: var(--ink);
  font-size: clamp(1.05rem, 0.98rem + 0.35vw, 1.18rem);
  font-weight: 600;
  line-height: calc(var(--leading-normal) + 0.12);
}

.card-lead__para :deep(b),
.card-lead__para :deep(strong) {
  color: var(--ink);
}

/* 典型案例档案（洗稿卡） */
.card-lead__case {
  position: relative;
  margin-top: calc(var(--space-4) + 0.5rem);
  padding: clamp(1.5rem, 3vw, 2.5rem);
  border: var(--border-width) solid color-mix(in srgb, var(--gold) 32%, var(--line));
  border-radius: var(--radius-card);
  background:
    linear-gradient(180deg, var(--paper-2), var(--paper)),
    var(--paper);
  box-shadow: var(--shadow-2);
}

.card-lead__pin {
  z-index: 4;
}

.card-lead__case::before {
  content: "";
  position: absolute;
  top: -0.7rem;
  left: clamp(1.25rem, 4vw, 2.5rem);
  width: 6.5rem;
  height: 1.5rem;
  border: var(--border-width) solid color-mix(in srgb, var(--ink) 10%, transparent);
  border-radius: var(--radius-xs);
  background: color-mix(in srgb, var(--gold) 30%, transparent);
  transform: rotate(-1.8deg);
  pointer-events: none;
}

.card-lead__case-tag {
  display: inline-block;
  padding: 0.2rem 0.6rem;
  border: var(--border-width) solid var(--alert);
  border-radius: var(--radius-tag);
  color: var(--alert);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.08em;
  line-height: 1.5;
}

.card-lead__case-title {
  margin-top: var(--space-4);
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: var(--text-lg);
  font-weight: 600;
  line-height: 1.5;
}

.card-lead__case-para {
  margin-top: var(--space-4);
  color: var(--ink-dim);
  font-size: var(--text-base);
  line-height: var(--leading-normal);
}

.card-lead__case-para :deep(b),
.card-lead__case-para :deep(strong) {
  color: var(--ink);
}

@media (max-width: 560px) {
  .card-lead__case {
    padding: var(--space-5) var(--space-4);
  }

  .card-lead__case-title {
    font-size: var(--text-md);
  }
}
</style>
