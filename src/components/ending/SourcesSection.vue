<script setup>
import { computed } from 'vue'
import PaperCard from '@/components/design/PaperCard.vue'
import SectionHead from '@/components/ui/SectionHead.vue'
import {
  SOURCE_CATEGORIES,
  SOURCE_CREDIT,
  SOURCE_ENTRY_COUNT,
  SOURCE_LINK_COUNT,
  SOURCE_NOTES,
  SOURCE_STRUCTURE,
  SOURCE_UNIQUE_LINK_COUNT,
  SOURCES_HINT,
  SOURCES_TITLE,
} from '@/data/sources.js'

/**
 * SourcesSection —— 证据清单（sources 主幕）。
 *
 * 全部 li / 链接 / 机构名 / URL / 计数来自 sources.js，未改一字；数据里的
 * html 字段含 <a target="_blank" rel="noopener"> / <b> / <em> /
 * <span class="li-sub">，这里用组件内白名单清洗后再渲染。
 *
 * 幕式约束：滚动由 SceneStage 的 .scene-scroll 提供；整页放进一张 E 的
 * PaperCard 旧纸页里（大圆角 / 纸边厚度），移动端来源清单强制单列；
 * sources → hero 由 A 的 SceneFooter「回到卷宗」推进。
 */

const ALLOWED_TAGS = new Set(['A', 'B', 'STRONG', 'EM', 'I', 'SPAN', 'BR'])
const ALLOWED_ATTRS = {
  A: new Set(['href', 'target', 'rel']),
  SPAN: new Set(['class']),
}

/** 只保留白名单标签 / 属性；外链强制 https? + target=_blank + rel=noopener。 */
function sanitize(html) {
  if (!html || typeof document === 'undefined') return ''
  const template = document.createElement('template')
  template.innerHTML = String(html)

  const walk = (parent) => {
    for (const node of Array.from(parent.childNodes)) {
      if (node.nodeType === 3) continue
      if (node.nodeType !== 1) {
        node.remove()
        continue
      }

      if (!ALLOWED_TAGS.has(node.tagName)) {
        node.replaceWith(document.createTextNode(node.textContent || ''))
        continue
      }

      const allowed = ALLOWED_ATTRS[node.tagName] || null
      for (const attr of Array.from(node.attributes)) {
        if (!allowed || !allowed.has(attr.name)) node.removeAttribute(attr.name)
      }

      if (node.tagName === 'SPAN' && node.getAttribute('class') !== 'li-sub') {
        node.removeAttribute('class')
      }

      if (node.tagName === 'A') {
        const href = node.getAttribute('href') || ''
        if (/^https?:\/\//i.test(href)) node.setAttribute('href', href)
        else node.removeAttribute('href')
        node.setAttribute('target', '_blank')
        node.setAttribute('rel', 'noopener')
      }

      walk(node)
    }
  }

  walk(template.content)
  return template.innerHTML
}

const hintHtml = computed(() => sanitize(SOURCES_HINT.html))

const categories = computed(() =>
  SOURCE_CATEGORIES.map((category) => ({
    id: category.id,
    title: category.title,
    items: category.items.map((item) => ({ id: item.id, html: sanitize(item.html) })),
  })),
)

const structureHeadHtml = computed(() => sanitize(SOURCE_STRUCTURE.headHtml))

function splitNoteParagraphs(note) {
  const html = String(note.html || '')
  const blocks = html.match(/<p\b[^>]*>[\s\S]*?<\/p>/gi)
  const source = blocks && blocks.length ? blocks : [html]
  return source.map((block, index) => ({
    id: `${note.id}-${index}`,
    html: sanitize(block),
  }))
}

const notes = computed(() => SOURCE_NOTES.flatMap(splitNoteParagraphs))
</script>

<template>
  <section
    id="sources"
    class="chapter sources"
    aria-labelledby="sources-title"
    data-chapter="sources"
    :data-entry-count="SOURCE_ENTRY_COUNT"
    :data-link-count="SOURCE_LINK_COUNT"
    :data-unique-link-count="SOURCE_UNIQUE_LINK_COUNT"
  >
    <SectionHead
      heading-id="sources-section-title"
      no="八"
      kicker="8 数据清单"
      title="八、数据清单"
    />

    <PaperCard as="div" class="sources__sheet" tone="paper">
      <h2 id="sources-title" class="sources__title">{{ SOURCES_TITLE }}</h2>
      <p class="src-hint" v-html="hintHtml"></p>

      <div class="src-grid">
        <div
          v-for="(category, index) in categories"
          :key="category.id"
          class="src-col"
        >
          <h3 class="src-col__title">
            8.{{ index + 1 }} {{ category.title.replace(/^[一二三四五六七八九十]+、/, '') }}
          </h3>
          <ul class="src-list">
            <li
              v-for="item in category.items"
              :key="item.id"
              class="src-item"
              v-html="item.html"
            ></li>
          </ul>
        </div>
      </div>

      <div class="src-structure">
        <p class="ss-head" v-html="structureHeadHtml"></p>
        <div class="ss-grid">
          <div v-for="item in SOURCE_STRUCTURE.items" :key="item.label" class="ss-item">
            <b>{{ item.count }}</b>
            <span>{{ item.label }}</span>
            <em>{{ item.desc }}</em>
          </div>
        </div>
      </div>

      <div class="src-note">
        <p v-for="note in notes" :key="note.id" v-html="note.html"></p>
        <p class="src-credit">{{ SOURCE_CREDIT }}</p>
      </div>
    </PaperCard>
  </section>
</template>

<style scoped>
html[data-scene-mode="1"] .sources {
  padding-top: clamp(2.25rem, 6vh, 3.6rem);
  padding-bottom: clamp(2.25rem, 6vh, 3.4rem);
}

.sources {
  position: relative;
  min-width: 0;
}

/* 旧纸页面板：大圆角 / 纸边厚度 / 纹理由 PaperCard（3d.css）提供 */
.sources__sheet {
  --pc-radius: var(--radius-panel);
  width: min(100%, var(--content-max));
  min-width: 0;
  margin-inline: auto;
  padding: clamp(2rem, 4.2vw, 3.2rem) clamp(1.15rem, 3.4vw, 2.6rem)
    clamp(2.2rem, 4.6vw, 3.4rem);
}

.sources__title {
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: clamp(1.35rem, 2.4vw, 1.8rem);
  font-weight: 600;
  letter-spacing: 0.14em;
  line-height: 1.4;
  text-align: center;
}

.sources__title::after {
  content: "";
  display: block;
  width: 4.5rem;
  height: 1px;
  margin: 1rem auto 0;
  background: var(--gold);
  opacity: 0.75;
}

.src-hint {
  max-width: 48rem;
  margin: clamp(1.2rem, 2.6vw, 1.8rem) auto clamp(1.8rem, 4vw, 2.6rem);
  color: var(--ink);
  font-size: 0.95rem;
  line-height: 2;
  text-align: center;
}

.src-hint :deep(b) {
  color: var(--accent);
}

/* ---------------- 三列清单 ---------------- */

.src-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 17.5rem), 1fr));
  gap: clamp(1.4rem, 3vw, 2.4rem);
  align-items: start;
}

.src-col {
  min-width: 0;
}

.src-col__title {
  margin-bottom: 0.9rem;
  padding-left: 0.7rem;
  border-left: 3px solid var(--alert);
  color: var(--ink);
  font-size: clamp(1.18rem, 1.04rem + 0.5vw, 1.42rem);
  font-weight: 600;
  letter-spacing: 0.1em;
  line-height: 1.5;
}

.src-list {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}

.src-item {
  position: relative;
  padding-left: 0.95rem;
  color: color-mix(in srgb, var(--ink) 82%, var(--paper));
  font-size: 0.9rem;
  line-height: 1.9;
  overflow-wrap: anywhere;
}

.src-item::before {
  content: "›";
  position: absolute;
  left: 0;
  color: var(--gold);
  opacity: 0.85;
}

.src-item :deep(b),
.src-item :deep(strong) {
  color: var(--ink);
  font-weight: 700;
}

.src-item :deep(em) {
  color: var(--ink);
  font-style: normal;
  font-weight: 600;
}

.src-item :deep(a) {
  color: var(--accent);
  text-decoration: none;
  border-bottom: 1px dashed color-mix(in srgb, var(--accent) 46%, transparent);
  transition:
    color var(--duration-fast) var(--ease-out),
    border-color var(--duration-fast) var(--ease-out);
}

.src-item :deep(a:hover),
.src-item :deep(a:focus-visible) {
  color: var(--ink);
  border-bottom-color: var(--ink);
}

.src-item :deep(a::after) {
  content: "↗";
  margin-left: 1px;
  font-size: 0.78em;
  vertical-align: super;
  opacity: 0.72;
}

.src-item :deep(.li-sub) {
  display: block;
  margin-top: 0.15rem;
  color: color-mix(in srgb, var(--ink) 76%, var(--paper));
  font-size: 0.85em;
  line-height: 1.8;
}

.src-item :deep(.li-sub a::after) {
  opacity: 0.62;
}

/* ---------------- 信源结构 ---------------- */

.src-structure {
  margin-top: clamp(2.2rem, 4.5vw, 3rem);
  padding-top: clamp(1.2rem, 2.6vw, 1.7rem);
  border-top: 1px dashed var(--line);
}

.ss-head {
  margin-bottom: 1.1rem;
  color: var(--ink);
  font-family: var(--font-mono);
  font-size: 0.82rem;
  letter-spacing: 0.14em;
  line-height: 1.8;
  text-align: center;
}

.ss-head :deep(b) {
  margin: 0 0.25rem;
  color: var(--gold);
  font-size: 1.15rem;
}

.ss-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.8rem;
}

.ss-item {
  padding: 0.9rem 0.9rem 0.8rem;
  border: var(--border-width) solid var(--line);
  background: var(--ink-soft);
}

.ss-item b {
  display: block;
  color: var(--gold);
  font-family: var(--font-mono);
  font-size: 1.6rem;
  font-weight: 700;
  line-height: 1;
}

.ss-item span {
  display: block;
  margin: 0.55rem 0 0.35rem;
  color: var(--ink);
  font-size: 0.86rem;
  letter-spacing: 0.03em;
  line-height: 1.5;
}

.ss-item em {
  display: block;
  color: color-mix(in srgb, var(--ink) 76%, var(--paper));
  font-size: 0.78rem;
  font-style: normal;
  line-height: 1.75;
}

/* ---------------- 说明与署名 ---------------- */

.src-note {
  margin-top: clamp(2.2rem, 4.5vw, 3rem);
  padding-top: clamp(1.2rem, 2.6vw, 1.7rem);
  border-top: 1px dashed var(--line);
}

.src-note p {
  color: color-mix(in srgb, var(--ink) 82%, var(--paper));
  font-size: 0.9rem;
  line-height: 2.05;
}

.src-note p + p {
  margin-top: 0.9rem;
}

.src-note :deep(b),
.src-note :deep(strong) {
  color: var(--ink);
  font-weight: 700;
}

.src-note :deep(em) {
  color: var(--ink);
  font-style: normal;
  font-weight: 600;
}

.src-credit {
  margin-top: 1.4rem !important;
  color: color-mix(in srgb, var(--ink) 72%, var(--paper)) !important;
  font-family: var(--font-mono);
  font-size: 0.72rem !important;
  letter-spacing: 0.1em;
  text-align: center;
}

@media (max-width: 900px) {
  .ss-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

/* 移动端：来源清单强制单列，长机构名 / URL 不撑破页面 */
@media (max-width: 720px) {
  .src-grid {
    grid-template-columns: 1fr;
  }

  .sources__sheet {
    padding-inline: 1rem;
  }
}

@media (max-width: 640px) {
  .src-hint {
    text-align: left;
  }

  .ss-grid {
    grid-template-columns: 1fr;
  }

  .src-note p {
    line-height: 1.95;
  }
}
</style>
