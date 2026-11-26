<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import SectionHead from '@/components/ui/SectionHead.vue'
import LockStamp from '@/components/ui/LockStamp.vue'
import PinBar from '@/components/layout/PinBar.vue'
import {
  CALLIGRAPHY,
  META,
  NEXT_LEAD,
  PARAGRAPHS,
  PINBAR,
  REDLINE,
} from '@/data/chapters/vulgar.js'
import { CARDS } from '@/data/chapters/infringement.js'
import { allCardsComplete, state } from '@/stores/progress.js'
import { isReducedMotion } from '@/composables/useReducedMotion.js'
import { useActReveal } from '@/composables/useActReveal.js'

/**
 * 02 侵权温床 · 低俗化内容
 * ------------------------------------------------------------
 * 原 ch3 的 redlineFold + 低俗化议论独立成章，末尾承接原 ch2 的
 * 「本章结案证据」pinbar（group 仍为 infringement）与 next-lead。
 *
 * 闸门：三卡未完成且完整动效时，只渲染封存态（封存中 + 三卡进度）；
 * reduced / static 直接渲染正文（BRIEF 4.4）。无 pin。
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
/* 闸门 / 三卡进度                                                     */
/* ------------------------------------------------------------------ */

const bodyVisible = computed(() => isReducedMotion.value || allCardsComplete.value)

/* ------------------------------------------------------------------ */
/* 八条红线折叠卡：首次进入自动展开一次，之后手动                      */
/* ------------------------------------------------------------------ */

const open = ref(isReducedMotion.value)

watch(isReducedMotion, (value) => {
  if (value) open.value = true
})

/* ------------------------------------------------------------------ */
/* 入场：每幕一次；折叠卡自动展开交给 IntersectionObserver（可清理）   */
/* ------------------------------------------------------------------ */

function buildScene({ gsap, registerCleanup, refresh: refreshTriggers }) {
  const scope = rootRef.value
  if (!scope) return undefined

  const items = Array.from(scope.querySelectorAll('.vulgar__body .reveal'))
  if (!items.length) return undefined

  gsap.set(items, { opacity: 0, y: 26 })
  gsap
    .timeline({
      defaults: { duration: 0.85, ease: 'power3.out' },
      scrollTrigger: { trigger: scope, start: 'top 72%', once: true },
    })
    .to(items, { opacity: 1, y: 0, stagger: 0.075 })

  const fold = scope.querySelector('.vulgar-fold')
  if (fold && !open.value && typeof IntersectionObserver === 'function') {
    let expandTimer = 0
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        observer.disconnect()
        if (open.value) return
        // 稍等一拍：避免与「滚到本章」的平滑滚动互相打断。
        expandTimer = window.setTimeout(() => {
          expandTimer = 0
          if (open.value) return
          open.value = true
          refreshTriggers()
        }, 260)
      },
      { threshold: 0.35 },
    )
    observer.observe(fold)
    registerCleanup(() => {
      observer.disconnect()
      if (expandTimer) {
        window.clearTimeout(expandTimer)
        expandTimer = 0
      }
    })
  }

  return undefined
}

const { start, stop, refresh } = useActReveal(rootRef, buildScene)

function toggleFold() {
  open.value = !open.value
  refresh()
}

// 章节在闸门后挂载：内容出现后再启动本幕时间线。
watch(
  bodyVisible,
  async (visible) => {
    if (!visible) {
      stop()
      return
    }
    await nextTick()
    stop()
    start()
  },
  { flush: 'post' },
)
</script>

<template>
  <section
    id="vulgar"
    ref="rootRef"
    class="chapter vulgar"
    :class="{ 'is-locked': !bodyVisible }"
    aria-labelledby="vulgar-title"
    data-chapter="vulgar"
  >
    <SectionHead
      heading-id="vulgar-title"
      :no="META.chapter"
      :kicker="META.eyebrow"
      :title="META.title"
    />

    <!-- 封存态：只给「封存中」与三卡进度，不补解释 -->
    <div v-if="!bodyVisible" class="chapter-seal vulgar-seal">
      <LockStamp :hint="''" />
      <div class="vulgar-seal__progress">
        <ul class="vulgar-seal__cards" aria-label="三卡完成进度">
          <li
            v-for="card in CARDS"
            :key="card.id"
            class="vulgar-seal__card"
            :class="{ 'is-done': state.cards[card.id] === true }"
          >
            <span class="vulgar-seal__tag">{{ card.tag }}</span>
            <span class="vulgar-seal__state">
              {{ state.cards[card.id] === true ? card.state.done : card.state.locked }}
            </span>
          </li>
        </ul>
      </div>
    </div>

    <div v-else class="chapter-body vulgar__body">
      <!-- 背景补充 · 八条红线 -->
      <div :id="REDLINE.id" class="vulgar-fold reveal" :class="{ 'is-open': open }">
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
      </div>

      <!-- 低俗化议论：导语在第一段，四段原文各出现一次 -->
      <div class="vulgar-paras">
        <!-- eslint-disable-next-line vue/no-v-html -->
        <p
          v-for="(paragraph, index) in PARAGRAPHS"
          :key="index"
          class="vulgar-para reveal"
          :class="{ 'vulgar-para--lead': paragraph.isChapterLead }"
          v-html="safeParagraphs[index]"
        ></p>
      </div>

      <div class="vulgar-calligraphy reveal">
        <!-- eslint-disable-next-line vue/no-v-html -->
        <p v-html="safeCalligraphy"></p>
      </div>

      <PinBar group="infringement" :evidence-label="PINBAR.value" class="reveal" />

      <a class="vulgar-next reveal" :href="NEXT_LEAD.href">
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

.vulgar__body {
  min-width: 0;
}

.vulgar__body > * + * {
  margin-top: clamp(2rem, 3.6vw, 2.9rem);
}

.vulgar__body > .pinbar {
  margin-top: clamp(2.4rem, 4.2vw, 3.2rem);
}

/* ============================================================
   背景补充 · 八条红线（卷宗夹页）
   ============================================================ */

.vulgar-fold {
  position: relative;
  border: 1px solid color-mix(in srgb, var(--gold) 32%, var(--line));
  background:
    linear-gradient(168deg, color-mix(in srgb, var(--paper-2) 86%, transparent), var(--paper));
  box-shadow: var(--shadow-1);
  overflow: hidden;
}

.vulgar-fold.is-open {
  border-color: color-mix(in srgb, var(--gold) 46%, var(--line));
}

.vulgar-fold::before {
  content: "";
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  width: 3px;
  background: linear-gradient(180deg, var(--gold), transparent 78%);
  opacity: 0.72;
  pointer-events: none;
}

.vulgar-fold__head {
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
  background: var(--line);
  list-style: none;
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
   书法警句
   ============================================================ */

.vulgar-calligraphy {
  position: relative;
  max-width: 52rem;
  margin-inline: auto;
  padding: clamp(1.5rem, 4vw, 2.6rem) clamp(2rem, 6vw, 4.5rem);
  text-align: center;
}

.vulgar-calligraphy::before,
.vulgar-calligraphy::after {
  position: absolute;
  color: var(--alert);
  font-family: var(--font-kai);
  font-size: clamp(2.1rem, 3.6vw, 3.2rem);
  line-height: 1;
  opacity: 0.3;
  pointer-events: none;
}

.vulgar-calligraphy::before {
  content: "「";
  top: -0.15em;
  left: 0;
}

.vulgar-calligraphy::after {
  content: "」";
  right: 0;
  bottom: -0.55em;
}

.vulgar-calligraphy :deep(p) {
  color: color-mix(in srgb, var(--alert) 88%, var(--ink));
  font-family: var(--font-kai);
  font-size: clamp(1.15rem, 0.97rem + 1.15vw, 1.9rem);
  letter-spacing: 0.13em;
  line-height: 1.95;
}

/* ============================================================
   线索指向
   ============================================================ */

.vulgar-next {
  display: block;
  max-width: 58rem;
  margin-inline: auto;
  padding: clamp(1.1rem, 2.8vw, 1.6rem) clamp(1.2rem, 3vw, 1.9rem);
  border: 1px solid var(--line);
  border-left: 3px solid var(--alert);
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
   封存态
   ============================================================ */

.vulgar-seal {
  gap: var(--space-8);
  min-height: clamp(24rem, 70svh, 42rem);
  align-content: center;
}

.vulgar-seal__progress {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-3);
}

.vulgar-seal__cards {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--space-2) var(--space-3);
}

.vulgar-seal__card {
  display: inline-flex;
  align-items: baseline;
  gap: 0.45rem;
  padding: 0.3rem 0.7rem;
  border: 1px solid var(--line);
  color: var(--ink-dim);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.08em;
  line-height: 1.6;
}

.vulgar-seal__card.is-done {
  border-color: color-mix(in srgb, var(--accent) 46%, var(--line));
  color: var(--accent);
}

.vulgar-seal__tag {
  color: inherit;
  letter-spacing: 0.14em;
}

.vulgar-seal__state {
  font-size: 0.625rem;
  letter-spacing: 0.04em;
  opacity: 0.82;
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

  .vulgar-seal__card {
    padding: 0.25rem 0.55rem;
  }
}

@media (max-width: 480px) {
  .vulgar-fold__toggle {
    margin-left: 0;
  }
}
</style>
