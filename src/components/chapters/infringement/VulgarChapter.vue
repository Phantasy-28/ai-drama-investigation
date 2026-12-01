<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import SectionHead from '@/components/ui/SectionHead.vue'
import PinBar from '@/components/layout/PinBar.vue'
import PaperCard from '@/components/design/PaperCard.vue'
import Pin3D from '@/components/design/Pin3D.vue'
import {
  CALLIGRAPHY,
  META,
  NEXT_LEAD,
  PARAGRAPHS,
  PINBAR,
  REDLINE,
} from '@/data/chapters/vulgar.js'
import { isReducedMotion } from '@/composables/useReducedMotion.js'

/**
 * 02 侵权温床 · 低俗化内容
 * ------------------------------------------------------------
 * 幕式舞台下进入即渲染低俗化正文，不再以三卡完成度作为正文闸门。
 * redline 保留首次进入视口自动展开一次、之后手动展开 / 收起的交互；
 * 末尾的旧 pinbar / next-lead 只在静态阅读中保留，幕式舞台由 SceneFooter
 * 统一推进（infringement → pleasure）并隐藏。
 */

const rootRef = ref(null)

/* ------------------------------------------------------------------ */
/* 富文本白名单（数据 html 里只出现 b / strong / br / em / i / span / a） */
/* ------------------------------------------------------------------ */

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
      if (!RICH_ATTRS.has(attr.name.toLowerCase())) node.removeAttribute(attr.name)
    }
    if (node.tagName === 'A') {
      node.setAttribute('target', '_blank')
      node.setAttribute('rel', 'noopener noreferrer')
    }
  })

  return template.innerHTML
}

const safeLeads = computed(() => REDLINE.leads.map((lead) => sanitizeRich(lead.html)))
const safeTrack = computed(() => sanitizeRich(REDLINE.trackHtml))
const safeParagraphs = computed(() => PARAGRAPHS.map((paragraph) => sanitizeRich(paragraph.html)))
const safeCalligraphy = computed(() => sanitizeRich(CALLIGRAPHY.html))
const safeNextLead = computed(() => sanitizeRich(NEXT_LEAD.html))

/* ------------------------------------------------------------------ */
/* 八条红线折叠卡：首次进入视口自动展开一次，之后手动                  */
/* ------------------------------------------------------------------ */

const open = ref(isReducedMotion.value)

let observer = null
let expandTimer = 0

function clearAutoExpand() {
  if (observer) {
    observer.disconnect()
    observer = null
  }
  if (expandTimer) {
    window.clearTimeout(expandTimer)
    expandTimer = 0
  }
}

function expandFold() {
  if (!open.value) open.value = true
}

onMounted(() => {
  if (open.value) return

  const fold = rootRef.value?.querySelector('.vulgar-fold')
  if (!fold) return

  if (typeof IntersectionObserver !== 'function') {
    expandTimer = window.setTimeout(() => {
      expandTimer = 0
      expandFold()
    }, 260)
    return
  }

  observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return
      observer?.disconnect()
      observer = null
      // 稍等一拍：避免与舞台入场 / 翻页转场互相打断。
      expandTimer = window.setTimeout(() => {
        expandTimer = 0
        expandFold()
      }, 260)
    },
    { threshold: 0.2 },
  )

  observer.observe(fold)
})

onBeforeUnmount(clearAutoExpand)

watch(isReducedMotion, (value) => {
  if (!value) return
  clearAutoExpand()
  open.value = true
})

function toggleFold() {
  clearAutoExpand()
  open.value = !open.value
}
</script>

<template>
  <section
    id="vulgar"
    ref="rootRef"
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
      <!-- 背景补充 · 八条红线 -->
      <PaperCard
        as="div"
        :id="REDLINE.id"
        tone="kraft"
        class="vulgar-fold"
        :class="{ 'is-open': open }"
      >
        <Pin3D class="vulgar-fold__pin pin-3d--pin-top" size="md" />
        <span class="vulgar-fold__spine" aria-hidden="true"></span>

        <button
          type="button"
          class="vulgar-fold__head"
          :aria-expanded="open ? 'true' : 'false'"
          aria-controls="vulgar-redline"
          @click="toggleFold"
        >
          <span class="vulgar-fold__icon" aria-hidden="true">{{ REDLINE.icon }}</span>
          <span class="vulgar-fold__title">
            <span class="vulgar-fold__kicker">{{ REDLINE.kicker }}</span>
            <span class="vulgar-fold__value">{{ REDLINE.value }}</span>
          </span>
          <span class="vulgar-fold__toggle">
            {{ open ? REDLINE.toggleClose : REDLINE.toggleOpen }}
          </span>
        </button>

        <div id="vulgar-redline" v-show="open" class="vulgar-fold__body">
          <!-- eslint-disable-next-line vue/no-v-html -->
          <p
            v-for="(lead, index) in safeLeads"
            :key="index"
            class="vulgar-fold__lead"
            v-html="lead"
          ></p>

          <ol class="vulgar-grid">
            <li
              v-for="item in REDLINE.items"
              :key="item.no"
              class="vulgar-grid__item"
              :class="{ 'is-linkback': item.linkBack }"
            >
              <span class="vulgar-grid__no">{{ item.no }}</span>
              <h4 class="vulgar-grid__title">{{ item.title }}</h4>
              <p class="vulgar-grid__note">{{ item.note }}</p>
            </li>
          </ol>

          <!-- eslint-disable-next-line vue/no-v-html -->
          <p class="vulgar-fold__track" v-html="safeTrack"></p>
        </div>
      </PaperCard>

      <!-- 低俗化议论：导语在第一段，四段原文各出现一次 -->
      <div class="vulgar-paras">
        <!-- eslint-disable-next-line vue/no-v-html -->
        <p
          v-for="(paragraph, index) in PARAGRAPHS"
          :key="index"
          class="vulgar-para"
          :class="{ 'vulgar-para--lead': paragraph.isChapterLead }"
          v-html="safeParagraphs[index]"
        ></p>
      </div>

      <PaperCard as="div" tone="paper" class="vulgar-calligraphy">
        <div class="vulgar-calligraphy__inner">
          <!-- eslint-disable-next-line vue/no-v-html -->
          <p v-html="safeCalligraphy"></p>
        </div>
      </PaperCard>

      <!-- 静态阅读保留原推进件；幕式舞台由 SceneFooter 统一推进并隐藏 -->
      <PinBar group="infringement" :evidence-label="PINBAR.value" />

      <a class="vulgar-next" :href="NEXT_LEAD.href">
        <span class="vulgar-next__kicker">{{ NEXT_LEAD.kicker }}</span>
        <!-- eslint-disable-next-line vue/no-v-html -->
        <p class="vulgar-next__txt" v-html="safeNextLead"></p>
        <span class="vulgar-next__go">{{ NEXT_LEAD.go }}</span>
      </a>
    </div>
  </section>
</template>

<style scoped>
.vulgar {
  --fold-pad: clamp(1rem, 2.6vw, 1.85rem);
}

html[data-scene-mode="1"] .vulgar {
  padding-top: clamp(2.75rem, 7vh, 4.5rem);
  padding-bottom: clamp(2.5rem, 7vh, 4rem);
}

.vulgar__body {
  min-width: 0;
}

.vulgar__body > * + * {
  margin-top: clamp(2rem, 3.6vw, 2.9rem);
}

/* ============================================================
   背景补充 · 八条红线（卷宗夹页 · 立体纸卡）
   ============================================================ */

.vulgar-fold {
  position: relative;
  overflow: visible;
}

.vulgar-fold.is-open {
  border-color: color-mix(in srgb, var(--gold) 46%, var(--line));
}

@media (hover: hover) and (pointer: fine) {
  html[data-motion="full"] .vulgar-fold:hover {
    transform: translateY(-2px);
  }
}

/* 左侧金色索引条：作为独立装饰层，保留 PaperCard 自身的纸面高光。 */
.vulgar-fold__spine {
  position: absolute;
  top: clamp(1rem, 2.4vw, 1.4rem);
  bottom: clamp(1rem, 2.4vw, 1.4rem);
  left: 1px;
  z-index: 2;
  width: 3px;
  border-radius: var(--radius-pill);
  background: linear-gradient(180deg, var(--gold), transparent 78%);
  opacity: 0.72;
  pointer-events: none;
}

.vulgar-fold__pin {
  z-index: 5;
}

.vulgar-fold__head {
  position: relative;
  z-index: 1;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem clamp(0.75rem, 2vw, 1.1rem);
  width: 100%;
  padding: clamp(1rem, 2.4vw, 1.4rem) var(--fold-pad);
  color: var(--ink);
  text-align: left;
  background: transparent;
}

.vulgar-fold__icon {
  display: grid;
  place-items: center;
  flex: 0 0 auto;
  width: 2.35rem;
  height: 2.35rem;
  border: 1px solid color-mix(in srgb, var(--gold) 46%, transparent);
  border-radius: var(--radius-sm);
  color: var(--gold);
  font-size: 1.05rem;
  line-height: 1;
}

.vulgar-fold__title {
  display: flex;
  min-width: 0;
  flex: 1 1 12rem;
  flex-direction: column;
  gap: 0.2rem;
}

.vulgar-fold__kicker {
  color: color-mix(in srgb, var(--gold) 78%, var(--ink));
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.16em;
  line-height: 1.5;
}

.vulgar-fold__value {
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: var(--text-base);
  line-height: 1.65;
  overflow-wrap: anywhere;
}

.vulgar-fold__toggle {
  flex: 0 0 auto;
  margin-left: auto;
  padding-bottom: 2px;
  border-bottom: 1px dashed color-mix(in srgb, var(--gold) 52%, transparent);
  color: color-mix(in srgb, var(--gold) 82%, var(--ink));
  font-family: var(--font-mono);
  font-size: var(--text-sm);
  letter-spacing: 0.06em;
  line-height: 1.4;
  white-space: nowrap;
  transition: color var(--duration-fast) var(--ease-out);
}

.vulgar-fold__head:hover .vulgar-fold__toggle,
.vulgar-fold__head:focus-visible .vulgar-fold__toggle {
  border-bottom-color: var(--alert);
  color: var(--alert);
}

.vulgar-fold__body {
  padding: var(--space-5) var(--fold-pad) clamp(1.1rem, 2.6vw, 1.75rem);
  border-top: 1px dashed color-mix(in srgb, var(--gold) 26%, var(--line));
}

.vulgar-fold__lead {
  position: relative;
  max-width: 54rem;
  padding-left: 0.95rem;
  border-left: 2px solid color-mix(in srgb, var(--alert) 42%, transparent);
  color: var(--ink-dim);
  font-size: var(--text-base);
  line-height: 1.98;
  overflow-wrap: anywhere;
}

.vulgar-fold__lead + .vulgar-fold__lead {
  margin-top: 0.6rem;
}

/* 八条问题：检材台网格 */
.vulgar-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1px;
  margin-top: clamp(1.1rem, 2.4vw, 1.6rem);
  border: 1px solid var(--line);
  border-radius: var(--radius-md);
  background: var(--line);
  list-style: none;
  overflow: hidden;
}

.vulgar-grid__item {
  position: relative;
  min-width: 0;
  padding: 0.9rem 1rem 1rem;
  background: var(--paper);
  transition: background-color var(--duration-fast) var(--ease-out);
}

.vulgar-grid__item:hover {
  background: color-mix(in srgb, var(--paper-2) 82%, var(--paper));
}

.vulgar-grid__no {
  display: block;
  color: color-mix(in srgb, var(--gold) 72%, var(--ink));
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.14em;
  line-height: 1.4;
}

.vulgar-grid__title {
  margin-top: 0.3rem;
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: 1.02rem;
  font-weight: 600;
  letter-spacing: 0.02em;
  line-height: 1.45;
}

.vulgar-grid__note {
  margin-top: 0.3rem;
  color: var(--ink-dim);
  font-size: var(--text-sm);
  line-height: 1.78;
  overflow-wrap: anywhere;
}

.vulgar-grid__item.is-linkback {
  background: color-mix(in srgb, var(--alert-soft) 52%, var(--paper));
  box-shadow: inset 0 2px 0 color-mix(in srgb, var(--alert) 58%, transparent);
}

.vulgar-grid__item.is-linkback .vulgar-grid__title {
  color: color-mix(in srgb, var(--gold) 62%, var(--ink));
}

.vulgar-fold__track {
  margin-top: clamp(1.1rem, 2.4vw, 1.5rem);
  padding: 0.85rem 1rem 0.85rem 1.05rem;
  border-left: 3px solid var(--gold);
  border-radius: var(--radius-sm);
  background: color-mix(in srgb, var(--gold-soft) 64%, transparent);
  color: var(--ink);
  font-size: var(--text-sm);
  line-height: 1.95;
  overflow-wrap: anywhere;
}

.vulgar-fold__track :deep(b) {
  color: color-mix(in srgb, var(--gold) 58%, var(--ink));
}

/* ============================================================
   低俗化议论
   ============================================================ */

.vulgar-paras {
  display: flex;
  width: min(100%, 58rem);
  flex-direction: column;
  gap: clamp(0.9rem, 1.8vw, 1.3rem);
  min-width: 0;
  margin-inline: auto;
}

.vulgar-para {
  max-width: 48rem;
  color: var(--ink);
  font-size: var(--text-base);
  line-height: 2.02;
  overflow-wrap: anywhere;
}

.vulgar-para--lead {
  padding-left: clamp(0.9rem, 2.4vw, 1.4rem);
  border-left: 3px solid var(--alert);
  font-family: var(--font-serif);
  font-size: var(--text-lg);
  letter-spacing: 0.01em;
  line-height: 1.7;
}

/* ============================================================
   书法警句（立体纸卡）
   ============================================================ */

.vulgar-calligraphy {
  position: relative;
  max-width: 52rem;
  margin-inline: auto;
  padding: clamp(1.5rem, 4vw, 2.6rem) clamp(2rem, 6vw, 4.5rem);
  text-align: center;
}

.vulgar-calligraphy__inner {
  position: relative;
}

.vulgar-calligraphy__inner::before,
.vulgar-calligraphy__inner::after {
  position: absolute;
  color: var(--alert);
  font-family: var(--font-kai);
  font-size: clamp(2.1rem, 3.6vw, 3.2rem);
  line-height: 1;
  opacity: 0.3;
  pointer-events: none;
}

.vulgar-calligraphy__inner::before {
  content: "「";
  top: -0.15em;
  left: 0;
}

.vulgar-calligraphy__inner::after {
  content: "」";
  right: 0;
  bottom: -0.55em;
}

.vulgar-calligraphy :deep(p) {
  color: color-mix(in srgb, var(--alert) 88%, var(--ink));
  font-family: var(--font-kai);
  /*
   * 数据里这句用 <br> 断成两截：1440 约 19.5–20px；390 卡内可用宽约 300px。
   * 字号压到 0.82rem 起，并让窄屏收紧字距（见下方 ≤440px 覆盖），两截各占一行。
   */
  font-size: clamp(0.82rem, 0.45rem + 1.4vw, 1.25rem);
  letter-spacing: 0.13em;
  line-height: 1.7;
}

/* 390 档：第二截 22 字 × (0.82rem + 0.13em) 会超过 300px，收到 0.02em。 */
@media (max-width: 440px) {
  .vulgar-calligraphy :deep(p) {
    letter-spacing: 0.02em;
  }
}

/* ============================================================
   静态阅读的旧推进件（scene mode 由 SceneStage 隐藏）
   ============================================================ */

.vulgar__body > .pinbar {
  margin-top: clamp(2.4rem, 4.2vw, 3.2rem);
}

.vulgar-next {
  display: block;
  max-width: 58rem;
  margin-inline: auto;
  padding: clamp(1.1rem, 2.8vw, 1.6rem) clamp(1.2rem, 3vw, 1.9rem);
  border: 1px solid var(--line);
  border-left: 3px solid var(--alert);
  border-radius: var(--radius-card);
  background:
    linear-gradient(180deg, color-mix(in srgb, var(--paper-2) 74%, transparent), var(--paper));
  color: var(--ink);
  text-decoration: none;
  box-shadow: var(--shadow-1);
  transition:
    transform 0.35s var(--ease-out),
    border-color 0.35s var(--ease-out),
    box-shadow 0.35s var(--ease-out);
}

.vulgar-next:hover {
  border-left-color: var(--gold);
  box-shadow: var(--shadow-2);
  transform: translateX(4px);
}

.vulgar-next:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 3px;
}

.vulgar-next__kicker {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  color: color-mix(in srgb, var(--alert) 82%, var(--ink));
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.16em;
  line-height: 1.5;
}

.vulgar-next__kicker::before {
  content: "";
  flex: 0 0 auto;
  width: 0.42rem;
  height: 0.42rem;
  background: var(--alert);
  transform: rotate(45deg);
}

.vulgar-next__txt {
  margin-top: 0.6rem;
  color: var(--ink);
  font-size: var(--text-base);
  line-height: 1.95;
  overflow-wrap: anywhere;
}

.vulgar-next__txt :deep(b) {
  color: color-mix(in srgb, var(--alert) 78%, var(--ink));
}

.vulgar-next__go {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  margin-top: 0.75rem;
  color: color-mix(in srgb, var(--gold) 80%, var(--ink));
  font-family: var(--font-serif);
  font-size: var(--text-sm);
  letter-spacing: 0.08em;
  line-height: 1.5;
}

.vulgar-next__go::after {
  content: "";
  width: 1.6rem;
  height: 1px;
  background: var(--gold);
}

/* ============================================================
   响应式
   ============================================================ */

@media (max-width: 1100px) {
  .vulgar-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 899px) {
  .vulgar__body > * + * {
    margin-top: clamp(1.75rem, 4.5vw, 2.4rem);
  }
}

@media (max-width: 640px) {
  html[data-scene-mode="1"] .vulgar {
    padding-top: clamp(2.25rem, 6vh, 3.25rem);
    padding-bottom: clamp(2rem, 6vh, 3rem);
  }

  .vulgar-fold__icon {
    width: 2rem;
    height: 2rem;
    font-size: 0.95rem;
  }

  .vulgar-fold__head {
    padding: 0.9rem 1rem;
  }

  .vulgar-fold__body {
    padding: 1rem 1rem 1.15rem;
  }

  .vulgar-grid__item {
    padding: 0.75rem 0.8rem 0.85rem;
  }

  .vulgar-grid__title {
    font-size: 0.95rem;
  }

  .vulgar-para--lead {
    font-size: var(--text-md);
  }

  .vulgar-calligraphy {
    padding-inline: var(--space-6);
  }
}

@media (max-width: 480px) {
  .vulgar-fold__toggle {
    margin-left: 0;
  }
}
</style>
