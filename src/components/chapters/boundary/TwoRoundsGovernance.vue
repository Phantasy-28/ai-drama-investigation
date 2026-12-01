<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import BoundaryEvidence from './BoundaryEvidence.vue'
import { sanitizeRich } from './richText.js'
import { isReducedMotion } from '@/composables/useReducedMotion.js'
import { EVIDENCE_62 } from '@/data/chapters/governance.js'

/**
 * 证物6-2 · 两轮专项治理（双档案袋）
 *
 * - 两个 <button> 档案袋：Enter / Space 展开，再次触发或 Esc 归还文件；
 *   同一时刻只翻开一卷，避免两篇长通告同时铺开；
 * - 展开后在下方「桌面」重排官方通告正文（项目纸页风格，非官网 iframe），
 *   右侧 / 移动端文末是证据 callout；
 * - 键盘展开时焦点进入「归还文件」，收起后焦点回到对应档案袋；
 * - 动效只用 CSS transition / 入场动画，减弱动效时由全局 data-motion 收掉；
 * - 高亮由 richText.js 白名单放行 <mark>，样式在本组件内定义。
 */

const props = defineProps({
  content: {
    type: Object,
    default: () => EVIDENCE_62,
  },
})

const openId = ref('')
const liveMessage = ref('')
const deskRef = ref(null)
const closeBtnRef = ref(null)
const folderRefs = ref([])

const activeIndex = computed(() =>
  props.content.archives.findIndex((archive) => archive.id === openId.value),
)
const activeArchive = computed(() =>
  activeIndex.value >= 0 ? props.content.archives[activeIndex.value] : null,
)
const safeParagraphs = computed(() => {
  if (!activeArchive.value) return []
  return activeArchive.value.doc.paragraphs.map((paragraph) => sanitizeRich(paragraph))
})
const docTitleId = computed(
  () =>
    `${props.content.id || 'ev62'}-doc-title-${activeArchive.value ? activeArchive.value.id : 'none'}`,
)

function docId(archive) {
  return `${props.content.id || 'ev62'}-doc-${archive.id}`
}

function isOpen(archive) {
  return openId.value === archive.id
}

function folderLabel(archive) {
  const action = isOpen(archive) ? '收起文件' : '查阅文件'
  return `${archive.tab}，${archive.date}，${archive.titleLines.join('')}，${action}`
}

function setFolderRef(el, index) {
  folderRefs.value[index] = el
}

function onKeydown(event) {
  if (event.key !== 'Escape' || event.defaultPrevented || !openId.value) return
  closeArchive()
}

async function openArchive(archive, event) {
  if (isOpen(archive)) {
    closeArchive()
    return
  }

  openId.value = archive.id
  liveMessage.value = `已展开${archive.tab}：${archive.titleLines.join('')}`

  await nextTick()

  // 键盘触发的展开把焦点交给「归还文件」，读屏用户直接落在新内容上。
  if (event && event.detail === 0) {
    closeBtnRef.value?.focus({ preventScroll: true })
  }

  const desk = deskRef.value
  if (!desk) return
  desk.scrollIntoView({
    behavior: isReducedMotion.value ? 'auto' : 'smooth',
    block: 'start',
  })
}

function closeArchive() {
  const index = activeIndex.value
  if (index < 0) return

  const archive = props.content.archives[index]
  openId.value = ''
  liveMessage.value = `已收起${archive.tab}：${archive.titleLines.join('')}`

  nextTick(() => {
    folderRefs.value[index]?.focus()
  })
}

onMounted(() => {
  document.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <BoundaryEvidence
    :id="content.anchor || 'ev62'"
    :title="content.title"
    :lead-html="content.leadHtml"
    class="trg"
  >
    <div class="trg-folders" role="group" aria-label="两轮专项治理档案">
      <button
        v-for="(archive, index) in content.archives"
        :key="archive.id"
        :ref="(el) => setFolderRef(el, index)"
        type="button"
        class="trg-folder"
        :class="{ 'is-open': isOpen(archive) }"
        :data-archive="archive.id"
        :aria-label="folderLabel(archive)"
        :aria-expanded="isOpen(archive) ? 'true' : 'false'"
        :aria-controls="docId(archive)"
        @click="openArchive(archive, $event)"
      >
        <span class="trg-folder__tab" aria-hidden="true"></span>
        <span class="trg-folder__back" aria-hidden="true"></span>
        <span class="trg-folder__sheet" aria-hidden="true"></span>
        <span class="trg-folder__front" aria-hidden="true"></span>

        <span class="trg-folder__cover" aria-hidden="true">
          <span class="trg-folder__tag">{{ archive.tab }}</span>
          <span class="trg-folder__date">{{ archive.date }}</span>
          <span class="trg-folder__title">
            <span
              v-for="line in archive.titleLines"
              :key="line"
              class="trg-folder__title-line"
            >{{ line }}</span>
          </span>

          <svg
            class="trg-folder__tie"
            viewBox="0 0 45 78"
            fill="none"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M22 15 C40 25 6 48 22 62 C39 47 6 25 22 15" />
            <circle cx="22" cy="14" r="9" />
            <circle cx="22" cy="63" r="9" />
            <circle class="trg-folder__tie-dot" cx="22" cy="14" r="2" />
            <circle class="trg-folder__tie-dot" cx="22" cy="63" r="2" />
          </svg>

          <span class="trg-folder__action">
            {{ isOpen(archive) ? content.labels.close : content.labels.open }}
          </span>
          <span class="trg-folder__seal">{{ archive.seal }}</span>
        </span>
      </button>
    </div>

    <section
      v-if="activeArchive"
      ref="deskRef"
      class="trg-desk"
      :aria-label="activeArchive.deskLabel"
    >
      <div class="trg-desk__bar">
        <p class="trg-desk__label">
          <span class="trg-desk__eyebrow">{{ content.labels.desk }}</span>
          <span class="trg-desk__name">{{ activeArchive.deskLabel }}</span>
        </p>
        <button
          ref="closeBtnRef"
          type="button"
          class="trg-desk__close"
          @click="closeArchive"
        >
          {{ content.labels.closeDesk }}
        </button>
      </div>

      <div class="trg-doc-layout">
        <article :id="docId(activeArchive)" class="trg-doc" :aria-labelledby="docTitleId">
          <header class="trg-doc__masthead">
            <p class="trg-doc__org">{{ content.masthead.org }}</p>
            <p class="trg-doc__org-en">{{ content.masthead.orgEn }}</p>
          </header>

          <p class="trg-doc__nav">{{ content.masthead.nav }}</p>

          <div class="trg-doc__body">
            <p class="trg-doc__crumb">{{ activeArchive.doc.crumb }}</p>

            <h4 :id="docTitleId" class="trg-doc__title">
              <span
                v-for="line in activeArchive.doc.titleLines"
                :key="line"
                class="trg-doc__title-line"
              >{{ line }}</span>
            </h4>

            <p class="trg-doc__meta">{{ activeArchive.doc.meta }}</p>

            <div class="trg-doc__text">
              <!-- eslint-disable-next-line vue/no-v-html -->
              <p
                v-for="(paragraph, index) in safeParagraphs"
                :key="index"
                v-html="paragraph"
              ></p>
            </div>

            <p class="trg-doc__provenance">{{ content.provenance }}</p>
          </div>
        </article>

        <aside class="trg-callouts" aria-label="证据标签">
          <div
            v-for="callout in activeArchive.callouts"
            :key="callout.tag"
            class="trg-callout"
          >
            <p class="trg-callout__tag">{{ callout.tag }}</p>
            <p class="trg-callout__title">{{ callout.title }}</p>
            <p class="trg-callout__body">{{ callout.body }}</p>
          </div>
        </aside>
      </div>
    </section>

    <div class="trg__foot">
      <p class="trg__summary">{{ content.summary }}</p>
      <p class="trg__note">{{ content.note }}</p>
    </div>

    <p class="sr-only" aria-live="polite">{{ liveMessage }}</p>
  </BoundaryEvidence>
</template>

<style scoped>
.trg {
  --trg-folder-h: 19rem;
  --trg-folder-pad: clamp(1rem, 2.1vw, 1.35rem);
  --trg-manila-1: color-mix(in srgb, var(--paper-3) 76%, var(--gold) 24%);
  --trg-manila-2: color-mix(in srgb, var(--paper-2) 78%, var(--gold) 22%);
  --trg-manila-edge: color-mix(in srgb, var(--gold) 40%, var(--line-strong));
  --trg-manila-dim: color-mix(in srgb, var(--ink) 80%, var(--trg-manila-1));
}

/* ============================================================
   档案袋
   ============================================================ */

.trg-folders {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: clamp(1.5rem, 3.4vw, 2.8rem);
  min-width: 0;
  margin-top: 1.35rem;
}

.trg-folder {
  position: relative;
  display: block;
  width: 100%;
  min-width: 0;
  height: var(--trg-folder-h);
  margin: 1rem 0 0;
  padding: 0;
  border: 0;
  border-radius: 0.5rem;
  background: transparent;
  color: var(--trg-manila-dim);
  font: inherit;
  text-align: left;
  cursor: pointer;
  isolation: isolate;
  -webkit-tap-highlight-color: transparent;
}

.trg-folder:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 4px;
}

/* 标签页：伸出档案袋上沿，像真正的牛皮纸档案夹 */
.trg-folder__tab {
  position: absolute;
  top: -1rem;
  left: 0.55rem;
  z-index: 4;
  width: min(46%, 9.5rem);
  height: 1.3rem;
  border: 1px solid color-mix(in srgb, var(--trg-manila-edge) 72%, transparent);
  border-bottom: 0;
  border-radius: 0.55rem 0.95rem 0 0;
  background:
    linear-gradient(
      180deg,
      color-mix(in srgb, var(--trg-manila-1) 78%, #fff 6%),
      var(--trg-manila-1)
    );
  box-shadow: inset 0 1px 0 color-mix(in srgb, #fff 18%, transparent);
}

.trg-folder__back {
  position: absolute;
  top: 0.28rem;
  right: 0.3rem;
  bottom: -0.3rem;
  left: 0.3rem;
  z-index: 0;
  border-radius: 0.5rem 0.8rem 0.7rem 0.7rem;
  background: color-mix(in srgb, var(--paper-3) 76%, #000 24%);
  box-shadow: 0 14px 22px -16px rgba(0, 0, 0, 0.72);
}

/* 从档案袋里露出的官方文件 */
.trg-folder__sheet {
  position: absolute;
  top: 0.7rem;
  right: 0.55rem;
  bottom: 0.45rem;
  left: 0.55rem;
  z-index: 2;
  overflow: hidden;
  border-radius: 3px;
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--paper) 84%, #fff 16%),
    var(--paper-2)
  );
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.32);
  transform: translateY(0);
  transition: transform 0.5s var(--ease-out);
  pointer-events: none;
}

.trg-folder__sheet::before {
  content: "";
  display: block;
  height: 0.8rem;
  border-bottom: 2px solid color-mix(in srgb, var(--alert) 45%, var(--line));
  background: color-mix(in srgb, var(--paper-3) 72%, var(--ink) 7%);
}

.trg-folder__sheet::after {
  content: "国家广播电视总局 · 工作动态";
  display: block;
  padding: 0.5rem 0.35rem;
  color: var(--alert-text);
  font-family: var(--font-mono);
  font-size: 0.5rem;
  letter-spacing: 0.03em;
  line-height: 1.5;
  text-align: center;
}

.trg-folder__front {
  position: absolute;
  inset: 0;
  z-index: 3;
  overflow: hidden;
  border: 1px solid var(--trg-manila-edge);
  border-radius: 0.5rem 0.8rem 0.75rem 0.75rem;
  background-color: var(--trg-manila-1);
  background-image:
    radial-gradient(
      ellipse at 18% 0%,
      color-mix(in srgb, #fff 10%, transparent),
      transparent 58%
    ),
    repeating-linear-gradient(
      135deg,
      color-mix(in srgb, var(--ink) 4%, transparent) 0 1px,
      transparent 1px 8px
    ),
    linear-gradient(118deg, var(--trg-manila-1), var(--trg-manila-2));
  box-shadow:
    inset 0 1px 0 color-mix(in srgb, #fff 20%, transparent),
    inset 0 -0.15rem 0.35rem rgba(73, 57, 22, 0.18),
    0 1rem 1.6rem -1.1rem rgba(0, 0, 0, 0.7);
  transition:
    transform var(--duration-base) var(--ease-out),
    border-color var(--duration-base) var(--ease-out),
    box-shadow var(--duration-base) var(--ease-out);
  pointer-events: none;
}

.trg-folder__front::before {
  content: "";
  position: absolute;
  inset: 0;
  background: repeating-linear-gradient(
    0deg,
    transparent 0 3px,
    color-mix(in srgb, var(--gold) 4%, transparent) 3px 4px
  );
  opacity: 0.5;
  pointer-events: none;
}

/* 左侧装订脊 */
.trg-folder__front::after {
  content: "";
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  width: 0.3rem;
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--gold) 38%, transparent),
    transparent 72%
  );
  opacity: 0.85;
  pointer-events: none;
}

.trg-folder__cover {
  position: absolute;
  inset: 0;
  z-index: 4;
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: var(--trg-folder-pad) calc(var(--trg-folder-pad) * 1.1);
  overflow: hidden;
  color: var(--trg-manila-dim);
  pointer-events: none;
}

.trg-folder__tag {
  color: var(--trg-manila-dim);
  font-family: var(--font-mono);
  font-size: 0.68rem;
  letter-spacing: 0.14em;
  line-height: 1.6;
  overflow-wrap: anywhere;
}

.trg-folder__date {
  margin-top: 0.3rem;
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: clamp(2rem, 1.6rem + 1.4vw, 2.85rem);
  font-variant-numeric: tabular-nums;
  font-weight: 500;
  letter-spacing: 0.01em;
  line-height: 1.15;
}

.trg-folder__title {
  display: block;
  max-width: calc(100% - 2.4rem);
  margin-top: clamp(0.9rem, 1.8vw, 1.45rem);
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: clamp(1.12rem, 0.55vw + 0.98rem, 1.48rem);
  font-weight: 600;
  letter-spacing: 0.015em;
  line-height: 1.4;
  text-wrap: balance;
  overflow-wrap: anywhere;
}

.trg-folder__title-line {
  display: block;
}

.trg-folder__tie {
  position: absolute;
  top: calc(var(--trg-folder-pad) + 0.15rem);
  right: calc(var(--trg-folder-pad) * 0.95);
  width: 1.9rem;
  height: 3.3rem;
  color: color-mix(in srgb, var(--gold) 52%, var(--ink));
  opacity: 0.8;
}

.trg-folder__tie path {
  fill: none;
  stroke: currentColor;
  stroke-width: 1.6;
}

.trg-folder__tie circle {
  fill: color-mix(in srgb, var(--trg-manila-1) 70%, var(--gold) 30%);
  stroke: currentColor;
  stroke-width: 1;
}

.trg-folder__tie .trg-folder__tie-dot {
  fill: currentColor;
  stroke: none;
}

.trg-folder__action {
  margin-top: auto;
  padding-top: 0.7rem;
  color: var(--accent);
  font-size: 0.86rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  line-height: 1.5;
  white-space: nowrap;
}

.trg-folder__seal {
  position: absolute;
  right: calc(var(--trg-folder-pad) * 0.9);
  bottom: calc(var(--trg-folder-pad) * 0.85);
  display: grid;
  place-items: center;
  width: clamp(2.9rem, 4.6vw, 3.4rem);
  aspect-ratio: 1;
  border: 1.5px solid currentColor;
  border-radius: 50%;
  color: var(--alert-text);
  font-size: 0.56rem;
  letter-spacing: 0.08em;
  line-height: 1.35;
  text-align: center;
  opacity: 0.85;
  transform: rotate(-13deg);
}

.trg-folder.is-open .trg-folder__front {
  border-color: color-mix(in srgb, var(--gold) 68%, var(--trg-manila-edge));
}

.trg-folder.is-open .trg-folder__sheet {
  transform: translateY(-1.5rem);
}

@media (hover: hover) and (pointer: fine) {
  html[data-motion="full"] .trg-folder:hover .trg-folder__front {
    transform: translateY(-2px);
    box-shadow:
      inset 0 1px 0 color-mix(in srgb, #fff 24%, transparent),
      inset 0 -0.15rem 0.35rem rgba(73, 57, 22, 0.2),
      0 1.15rem 1.8rem -1.1rem rgba(0, 0, 0, 0.74);
  }

  html[data-motion="full"] .trg-folder:not(.is-open):hover .trg-folder__sheet {
    transform: translateY(-0.85rem);
  }
}

/* ============================================================
   桌面：展开的官方通告 + 证据 callout
   ============================================================ */

.trg-desk {
  min-width: 0;
  margin-top: clamp(1.4rem, 2.6vw, 2rem);
  padding-top: clamp(1rem, 2vw, 1.4rem);
  border-top: 1px solid var(--line-strong);
  scroll-margin-top: 1.25rem;
  animation: trg-arrive 0.42s var(--ease-out) both;
}

@keyframes trg-arrive {
  from {
    opacity: 0;
    transform: translateY(-0.9rem);
  }

  to {
    opacity: 1;
    transform: none;
  }
}

.trg-desk__bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.65rem 1rem;
  min-width: 0;
  margin-bottom: clamp(0.9rem, 1.8vw, 1.15rem);
}

.trg-desk__label {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.35rem 0.7rem;
  min-width: 0;
}

.trg-desk__eyebrow {
  color: var(--ink-faint);
  font-family: var(--font-mono);
  font-size: 0.64rem;
  letter-spacing: 0.18em;
  line-height: 1.6;
}

.trg-desk__name {
  min-width: 0;
  color: var(--ink);
  font-family: var(--font-mono);
  font-size: 0.72rem;
  letter-spacing: 0.1em;
  line-height: 1.6;
  overflow-wrap: anywhere;
}

.trg-desk__close {
  flex: none;
  padding: 0.45rem 0.8rem;
  border: 1px solid var(--line-strong);
  border-radius: var(--radius-xs);
  background: transparent;
  color: var(--ink-dim);
  font-family: var(--font-mono);
  font-size: 0.72rem;
  letter-spacing: 0.06em;
  line-height: 1.5;
  cursor: pointer;
  transition:
    color var(--duration-fast) var(--ease-out),
    border-color var(--duration-fast) var(--ease-out),
    background-color var(--duration-fast) var(--ease-out);
}

.trg-desk__close:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
}

@media (hover: hover) and (pointer: fine) {
  html[data-motion="full"] .trg-desk__close:hover {
    border-color: var(--gold);
    background: var(--gold-soft);
    color: var(--ink);
  }
}

.trg-doc-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 13.5rem);
  gap: clamp(1rem, 2.2vw, 1.6rem);
  align-items: start;
  min-width: 0;
}

/* 公文内部：严格取参考「两个专项治理.html」的蓝白官网配色。
   颜色写成局部变量、不读取项目 --paper / --ink / --gold，
   深色、浅色主题下都保持白纸 + 浅蓝页眉 + 蓝导航 + 深字。
   档案袋、桌面、callout、按钮仍在下方维持项目风。 */
.trg-doc {
  --trg-doc-paper: #fff;
  --trg-doc-ink: #222;
  --trg-doc-body: #373737;
  --trg-doc-muted: #777;
  --trg-doc-muted-2: #888;
  --trg-doc-brand: #bd2426;
  --trg-doc-brand-en: #8797a1;
  --trg-doc-nav: #175b91;
  --trg-doc-rule: #ddd;
  --trg-doc-mark: #f4ed83;
  --trg-doc-header-a: #e2f1fa;
  --trg-doc-header-b: #d5e9f5;
  --trg-doc-edge: #c9c9c9;

  min-width: 0;
  overflow: hidden;
  border: 1px solid var(--trg-doc-edge);
  border-radius: 2px;
  background: var(--trg-doc-paper);
  box-shadow:
    0 12px 32px -18px rgba(0, 0, 0, 0.6),
    0 2px 8px -2px rgba(0, 0, 0, 0.12);
  color: var(--trg-doc-ink);
  font-family: Arial, "PingFang SC", "Microsoft YaHei", sans-serif;
}

.trg-doc__masthead {
  padding: clamp(0.9rem, 2vw, 1.6rem) clamp(0.9rem, 3vw, 1.75rem)
    clamp(0.85rem, 1.8vw, 1.4rem);
  border-bottom: 0;
  background: linear-gradient(180deg, var(--trg-doc-header-a), var(--trg-doc-header-b));
}

.trg-doc__org {
  color: var(--trg-doc-brand);
  font-family: inherit;
  font-size: clamp(1.15rem, 1vw + 0.9rem, 1.65rem);
  font-weight: 700;
  letter-spacing: 0.04em;
  line-height: 1.35;
  overflow-wrap: anywhere;
}

.trg-doc__org-en {
  margin-top: 0.35rem;
  color: var(--trg-doc-brand-en);
  font-family: inherit;
  font-size: clamp(0.62rem, 0.4vw + 0.55rem, 0.75rem);
  letter-spacing: 0.02em;
  line-height: 1.6;
  overflow-wrap: anywhere;
}

.trg-doc__nav {
  padding: clamp(0.5rem, 1.2vw, 0.7rem) 0.6rem;
  border-bottom: 0;
  background: var(--trg-doc-nav);
  color: #fff;
  font-size: clamp(0.64rem, 0.35vw + 0.58rem, 0.78rem);
  font-weight: 600;
  letter-spacing: 0.02em;
  line-height: 1.8;
  text-align: center;
  /* 只在栏目之间的空格处换行，不把「互动」拆成两行 */
  word-break: keep-all;
  overflow-wrap: normal;
}

.trg-doc__body {
  padding: clamp(0.95rem, 2.2vw, 1.4rem) clamp(0.9rem, 3.4vw, 1.7rem)
    clamp(1.05rem, 2.4vw, 1.6rem);
  background: var(--trg-doc-paper);
}

.trg-doc__crumb {
  padding-bottom: 0.7rem;
  border-bottom: 1px solid var(--trg-doc-rule);
  color: var(--trg-doc-muted-2);
  font-size: clamp(0.66rem, 0.25vw + 0.6rem, 0.75rem);
  letter-spacing: 0.02em;
  line-height: 1.7;
  overflow-wrap: anywhere;
}

.trg-doc__title {
  margin: clamp(1.1rem, 2.2vw, 1.5rem) 0 0.75rem;
  color: var(--trg-doc-ink);
  font-family: inherit;
  font-size: clamp(1.08rem, 0.6vw + 0.92rem, 1.42rem);
  font-weight: 500;
  letter-spacing: 0.01em;
  line-height: 1.55;
  text-align: center;
  text-wrap: balance;
  overflow-wrap: anywhere;
}

.trg-doc__title-line {
  display: block;
}

.trg-doc__meta {
  padding: 0.7rem 0;
  border-top: 1px dashed var(--trg-doc-rule);
  border-bottom: 0;
  margin-bottom: 1.1rem;
  color: var(--trg-doc-muted);
  font-size: clamp(0.7rem, 0.25vw + 0.64rem, 0.78rem);
  letter-spacing: 0.02em;
  line-height: 1.75;
  text-align: center;
  overflow-wrap: anywhere;
}

.trg-doc__text {
  margin-top: 0.9rem;
  color: var(--trg-doc-body);
}

.trg-doc__text p {
  margin: 0 0 0.5rem;
  font-size: clamp(0.92rem, 0.35vw + 0.86rem, 1rem);
  letter-spacing: 0.01em;
  line-height: 1.95;
  text-align: justify;
  text-indent: 2em;
  overflow-wrap: anywhere;
}

.trg-doc__text p:last-child {
  margin-bottom: 0;
}

.trg-doc__text :deep(mark) {
  padding: 0 0.08em;
  border-radius: 2px;
  background: var(--trg-doc-mark);
  color: inherit;
  box-decoration-break: clone;
  -webkit-box-decoration-break: clone;
}

.trg-doc__text :deep(b),
.trg-doc__text :deep(strong) {
  color: inherit;
  font-weight: 700;
}

.trg-doc__provenance {
  margin-top: 1.4rem;
  padding-top: 0.75rem;
  border-top: 1px solid var(--trg-doc-rule);
  color: var(--trg-doc-muted);
  font-size: clamp(0.66rem, 0.2vw + 0.62rem, 0.72rem);
  letter-spacing: 0.02em;
  line-height: 1.7;
  overflow-wrap: anywhere;
}

/* ---------------- 证据 callout ---------------- */

.trg-callouts {
  display: grid;
  gap: clamp(0.9rem, 1.8vw, 1.25rem);
  align-content: start;
  min-width: 0;
  padding-top: 0.2rem;
}

.trg-callout {
  min-width: 0;
  padding: 0.1rem 0 0.1rem 0.8rem;
  border-left: 2px solid color-mix(in srgb, var(--alert) 72%, var(--line));
}

.trg-callout__tag {
  color: var(--alert-text);
  font-family: var(--font-mono);
  font-size: 0.62rem;
  letter-spacing: 0.16em;
  line-height: 1.6;
}

.trg-callout__title {
  margin-top: 0.3rem;
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: 0.98rem;
  font-weight: 600;
  letter-spacing: 0.02em;
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.trg-callout__body {
  margin-top: 0.2rem;
  color: var(--ink-dim);
  font-size: 0.78rem;
  line-height: 1.75;
  overflow-wrap: anywhere;
}

/* ---------------- 结尾两行 ---------------- */

.trg__foot {
  margin-top: clamp(1.5rem, 3vw, 2.1rem);
  padding-top: clamp(1rem, 2vw, 1.35rem);
  border-top: 1px solid var(--line-strong);
  text-align: center;
}

.trg__summary {
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: clamp(1rem, 0.4vw + 0.92rem, 1.12rem);
  letter-spacing: 0.03em;
  line-height: 1.9;
  text-wrap: balance;
}

.trg__note {
  margin-top: 0.5rem;
  color: var(--ink-faint);
  font-size: var(--text-xs);
  letter-spacing: 0.04em;
  line-height: 1.8;
}

/* ============================================================
   适配
   ============================================================ */

@media (max-width: 1100px) {
  .trg-doc-layout {
    grid-template-columns: 1fr;
  }

  .trg-callouts {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.9rem 1.4rem;
    padding-top: 0.4rem;
  }
}

@media (max-width: 899px) {
  .trg-folders {
    grid-template-columns: 1fr;
    gap: 1.7rem;
  }

  .trg-folder {
    height: 16.5rem;
  }

  .trg-folder__date {
    font-size: 2.15rem;
  }

  .trg-folder__title {
    font-size: 1.28rem;
  }

  .trg-desk {
    scroll-margin-top: calc(var(--mobile-bar-height) + 1rem);
  }
}

@media (max-width: 640px) {
  .trg-callouts {
    grid-template-columns: 1fr;
  }

  .trg-folder {
    height: 15.75rem;
  }

  .trg-folder__cover {
    padding: 0.95rem 1rem 1rem;
  }

  .trg-folder__tag {
    font-size: 0.62rem;
  }

  .trg-folder__date {
    font-size: 1.95rem;
  }

  .trg-folder__title {
    max-width: calc(100% - 2.2rem);
    margin-top: 1rem;
    font-size: 1.18rem;
  }

  .trg-folder__tie {
    width: 1.6rem;
    height: 2.8rem;
  }

  .trg-folder__action {
    font-size: 0.8rem;
  }

  .trg-folder__seal {
    width: 2.75rem;
    font-size: 0.52rem;
  }
}
</style>
