<script setup>
import { computed, ref } from 'vue'
import Stamp3D from '@/components/design/Stamp3D.vue'
import { useReducedMotion } from '@/composables/useReducedMotion.js'
import { ARCHIVE, REGISTER, VERDICT } from '@/data/ending.js'

/**
 * EndingSection —— 结案陈词 / 归档封存 / 新案登记簿（ending 主幕）。
 *
 * 文案全部来自 ending.js（原 _ending.html + script-2.js），不新增结语。
 * 幕式约束：
 * - 滚动由 SceneStage 的 .scene-scroll 提供；本组件不创建 ScrollTrigger / pin；
 * - 旧长滚动 footer / next 由 SceneStage 隐藏，ending → sources 由 A 的
 *   SceneFooter「查看证据清单」推进；
 * - 纸页保留旧纸色与纹理；印章改用 E 的 Stamp3D（火漆 / 墨章），
 *   卷宗、归档框、登记簿都有纸页厚度与圆角。
 */

const rootRef = ref(null)
const { isReducedMotion } = useReducedMotion()

const sealed = ref(false)
const closed = ref(false)

/* 空白登记栏的回填日期：沿用原脚本的当天日期，不写死在数据里。 */
const blankDate = ref(formatToday())

const archiveLeadParts = computed(() => splitBold(ARCHIVE.leadHtml))
const archiveVerdictParts = computed(() => splitBold(ARCHIVE.verdictHtml))

function formatToday() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

/** 只拆数据里现成的 <b>…</b>，不引入 v-html。 */
function splitBold(html) {
  const parts = []
  let rest = String(html || '')
  const pattern = /<b>(.*?)<\/b>/s
  let match = pattern.exec(rest)
  while (match) {
    if (match.index > 0) parts.push({ text: rest.slice(0, match.index), strong: false })
    parts.push({ text: match[1], strong: true })
    rest = rest.slice(match.index + match[0].length)
    match = pattern.exec(rest)
  }
  if (rest) parts.push({ text: rest, strong: false })
  return parts
}

function sealCase() {
  if (sealed.value) return
  sealed.value = true
}

function closeRegister() {
  if (closed.value) return
  closed.value = true
}
</script>

<template>
  <section
    id="ending"
    ref="rootRef"
    class="chapter ending-section"
    aria-label="结案陈词"
    data-chapter="ending"
  >
    <div class="ending">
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

    <div class="case-close">
      <Stamp3D
        class="case-close__stamp"
        tone="ink"
        size="lg"
        :angle="-2.5"
        :text="VERDICT.caseClose"
        :label="VERDICT.caseClose"
      />
    </div>

    <div class="sealbox" :class="{ 'is-sealed': sealed }">
      <div class="sb-head">
        <span class="sb-no">{{ ARCHIVE.no }}</span>
        <span class="sb-ttl">{{ ARCHIVE.title }}</span>
      </div>
      <p class="sb-lead">
        <template v-for="(part, index) in archiveLeadParts" :key="`sb-lead-${index}`">
          <b v-if="part.strong">{{ part.text }}</b>
          <template v-else>{{ part.text }}</template>
        </template>
      </p>
      <div class="sb-gen">
        <div v-for="row in ARCHIVE.generator" :key="row.label" class="sb-row">
          <span>{{ row.label }}</span>
          <b v-if="row.name" class="sb-name">{{ row.value }}</b>
          <b v-else-if="row.value">{{ row.value }}</b>
          <span v-else class="sb-tpl">
            <s v-for="word in row.strike" :key="word">{{ word }}</s>
          </span>
        </div>
      </div>
      <button
        type="button"
        class="sb-btn"
        :disabled="sealed"
        @click="sealCase"
      >
        {{ sealed ? ARCHIVE.buttonDone : ARCHIVE.button }}
      </button>
      <Stamp3D
        class="sb-stamp"
        :class="{ 'is-shown': sealed }"
        tone="wax"
        size="sm"
        :angle="12"
        :stamped="sealed && !isReducedMotion"
        :text="ARCHIVE.stamp"
      />
      <div v-if="sealed" class="sb-end">
        <p class="sb-verdict">
          <template v-for="(part, index) in archiveVerdictParts" :key="`sb-verdict-${index}`">
            <b v-if="part.strong">{{ part.text }}</b>
            <template v-else>{{ part.text }}</template>
          </template>
        </p>
        <p class="sb-after">{{ ARCHIVE.after }}</p>
      </div>
    </div>

    <div class="register-book" :class="{ 'is-closed': closed }">
      <div class="rb-head">
        <span class="rb-no">{{ REGISTER.no }}</span>
        <span class="rb-ttl">{{ REGISTER.title }}</span>
      </div>
      <p class="rb-lead">{{ REGISTER.lead }}</p>
      <div class="rb-sheet">
        <div class="rb-rows">
          <div v-for="row in REGISTER.rows" :key="row.date" class="rb-row">
            <span class="rb-date">{{ row.date }}</span>
            <span class="rb-t">{{ row.text }}</span>
          </div>
        </div>
        <button
          type="button"
          class="rb-blank"
          :disabled="closed"
          @click="closeRegister"
        >
          <span class="rb-b-date">{{ blankDate }}</span>
          <span class="rb-b-text">{{ closed ? REGISTER.filledText : REGISTER.blankText }}</span>
          <span v-if="!closed" class="rb-cursor" aria-hidden="true"></span>
        </button>
      </div>
      <p v-if="!closed" class="rb-hint">{{ REGISTER.hint }}</p>
      <p v-else class="rb-close-line">{{ REGISTER.closeLine }}</p>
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

/* ---------------- 仍在侦查 ---------------- */

.case-close {
  margin-top: clamp(2.2rem, 4vw, 3.2rem);
  text-align: center;
}

/*
 * 暗房/旧纸两套主题下都保证清晰：
 * 文字用 --alert-text（暗房亮珊瑚 / 旧纸深酒红），底色改成不透明的 --paper；
 * 再补一圈细金边，把印章从背景里托起来。
 */
.case-close :deep(.stamp-3d) {
  padding: 0.6rem 1.3rem;
  color: var(--alert-text);
  background: var(--paper);
  outline: 1px solid color-mix(in srgb, var(--gold) 75%, transparent);
  outline-offset: 2px;
  font-size: clamp(0.75rem, 0.9vw, 0.98rem);
  letter-spacing: 0.2em;
}

/* ---------------- 归档封存 ---------------- */

.sealbox {
  position: relative;
  width: min(100%, 820px);
  margin: clamp(2.4rem, 4.5vw, 3.4rem) auto 0;
  padding: clamp(1.5rem, 3.4vw, 2.25rem) clamp(1.2rem, 3.4vw, 2.4rem) clamp(1.4rem, 3vw, 1.9rem);
  border: 1px solid var(--doc-line);
  color: var(--doc-ink);
  background: linear-gradient(170deg, var(--doc-bg), var(--doc-bg-2));
  box-shadow:
    0 2px 0 rgba(255, 249, 231, 0.46),
    0 4px 0 rgba(120, 94, 54, 0.14),
    0 20px 46px -30px rgba(74, 54, 30, 0.42);
  /* 未盖章时印章会以 2.2 倍缩放待机，避免它在移动端撑出横向滚动。 */
  overflow-x: clip;
}

.sealbox::before {
  content: "";
  position: absolute;
  top: -12px;
  left: 50%;
  width: 150px;
  height: 24px;
  border: 1px solid rgba(140, 107, 47, 0.24);
  background: rgba(140, 107, 47, 0.16);
  transform: translateX(-50%) rotate(-1.5deg);
}

.sealbox.is-sealed {
  border-color: color-mix(in srgb, var(--alert) 48%, var(--doc-line));
}

.sb-head {
  display: flex;
  align-items: baseline;
  gap: 0.7rem;
  margin-bottom: 0.5rem;
}

.sb-no {
  color: var(--doc-dim);
  font-family: var(--font-mono);
  font-size: 0.68rem;
  letter-spacing: var(--tracking-wider);
}

.sb-ttl {
  color: var(--doc-ink);
  font-family: var(--font-serif);
  font-size: clamp(1.15rem, 2vw, 1.5rem);
  font-weight: 900;
  letter-spacing: 0.16em;
}

.sb-lead {
  margin: 0 0 1.1rem;
  color: #5e5140;
  font-size: var(--text-sm);
  line-height: 1.9;
}

.sb-lead b {
  color: var(--doc-red);
}

.sb-gen {
  padding: 0.8rem 1rem;
  border: 1px dashed rgba(140, 107, 47, 0.5);
  border-radius: var(--radius-sm);
  background: rgba(255, 251, 240, 0.55);
}

.sb-row {
  display: flex;
  align-items: baseline;
  gap: 0.9rem;
  padding: 0.42rem 0;
  border-bottom: 1px dotted rgba(140, 107, 47, 0.32);
  font-size: 0.92rem;
  line-height: 1.6;
}

.sb-row:last-child {
  border-bottom: 0;
}

.sb-row > span:first-child {
  flex: 0 0 3.6rem;
  color: var(--doc-dim);
  font-family: var(--font-mono);
  font-size: 0.7rem;
  letter-spacing: 0.16em;
}

.sb-row b {
  color: var(--doc-ink);
  font-weight: 700;
}

.sb-tpl {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
}

.sb-tpl s {
  color: #7c6b54;
  font-size: 0.9rem;
  text-decoration-color: rgba(158, 27, 30, 0.75);
  text-decoration-thickness: 1.5px;
}

.sb-name {
  color: var(--doc-red) !important;
  font-size: 1.06rem;
  letter-spacing: 0.12em;
  border-bottom: 2px solid var(--doc-red);
  padding-bottom: 1px;
}

.sb-btn {
  margin-top: 1.2rem;
  padding: 0.6rem 1.9rem;
  border: 1px solid var(--alert);
  border-radius: 2px;
  color: #f7ede0;
  background: var(--alert);
  font-family: var(--font-serif);
  font-size: 0.95rem;
  letter-spacing: 0.25em;
  transition:
    filter var(--duration-fast) var(--ease-out),
    color var(--duration-fast) var(--ease-out),
    background-color var(--duration-fast) var(--ease-out);
}

.sb-btn:hover {
  filter: brightness(1.08);
}

.sb-btn:disabled:hover {
  filter: none;
}

.sb-btn:disabled {
  color: var(--doc-red);
  border-color: rgba(158, 27, 30, 0.45);
  background: none;
  cursor: default;
}

/* 火漆章：材质 / 压痕 / 回弹由 3d.css 的 .wax-seal 提供，这里只管位置和显影 */
.sb-stamp {
  position: absolute;
  top: 1.5rem;
  right: 1.5rem;
  --seal-size: clamp(88px, 9.5vw, 118px);
  opacity: 0;
  pointer-events: none;
  filter: drop-shadow(0 10px 16px rgba(74, 54, 30, 0.26));
  transition: opacity 0.3s ease;
}

.sb-stamp.is-shown {
  opacity: 0.94;
}

.sb-end {
  margin-top: 1.1rem;
  padding-top: 1rem;
  border-top: 1px solid rgba(140, 107, 47, 0.38);
  animation: sb-fade-up 0.6s ease both;
}

@keyframes sb-fade-up {
  from {
    opacity: 0;
    transform: translateY(10px);
  }

  to {
    opacity: 1;
    transform: none;
  }
}

.sb-verdict {
  margin: 0 0 0.65rem;
  color: var(--doc-red);
  font-family: var(--font-kai);
  font-size: clamp(1.05rem, 1.8vw, 1.35rem);
  letter-spacing: 0.1em;
  line-height: 1.9;
}

.sb-verdict b {
  color: #7e1613;
}

.sb-after {
  margin: 0;
  color: #5e5140;
  font-size: var(--text-sm);
  line-height: 1.9;
}

/* ---------------- 新案登记簿 ---------------- */

.register-book {
  width: min(100%, 760px);
  margin: clamp(2.4rem, 4.5vw, 3.4rem) auto 0;
  padding: clamp(1.4rem, 3vw, 1.8rem) clamp(1.1rem, 3vw, 1.9rem) clamp(1.2rem, 2.6vw, 1.5rem);
  border: 1px solid var(--doc-line);
  color: var(--doc-ink);
  background: #f4e9cf;
  box-shadow:
    0 2px 0 rgba(255, 249, 231, 0.42),
    0 4px 0 rgba(120, 94, 54, 0.12),
    0 14px 34px -28px rgba(74, 54, 30, 0.45);
}

.rb-head {
  display: flex;
  align-items: baseline;
  gap: 0.7rem;
  margin-bottom: 0.8rem;
  padding-bottom: 0.6rem;
  border-bottom: 2px solid var(--doc-ink);
}

.rb-no {
  color: #8a6a34;
  font-family: var(--font-mono);
  font-size: 0.68rem;
  letter-spacing: var(--tracking-wider);
}

.rb-ttl {
  color: var(--doc-ink);
  font-family: var(--font-serif);
  font-size: clamp(1.05rem, 1.8vw, 1.3rem);
  font-weight: 900;
  letter-spacing: 0.08em;
}

.rb-lead {
  margin-bottom: 0.9rem;
  color: #5e5140;
  font-size: var(--text-sm);
  line-height: 1.9;
}

.rb-sheet {
  padding: 0.4rem 0;
  border: 1px solid rgba(140, 107, 47, 0.35);
  border-radius: var(--radius-sm);
  /* 旧纸页横线：跟随两套主题的书页色，不再使用近白米色 */
  background: repeating-linear-gradient(
    var(--book-page) 0 37px,
    color-mix(in srgb, var(--book-page) 76%, var(--book-page-2) 24%) 37px 38px
  );
}

.rb-row {
  display: flex;
  gap: 0.85rem;
  padding: 0.5rem 1.1rem;
  border-bottom: 1px dashed rgba(140, 107, 47, 0.24);
  font-size: 0.88rem;
  line-height: 1.75;
}

.rb-date {
  flex: none;
  padding-top: 2px;
  color: var(--doc-red);
  font-family: var(--font-mono);
  font-size: 0.76rem;
  letter-spacing: 0.02em;
}

.rb-t {
  color: var(--doc-ink);
}

.rb-blank {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  width: 100%;
  padding: 0.55rem 1.1rem;
  color: var(--doc-dim);
  font-family: var(--font-serif);
  font-size: 0.88rem;
  text-align: left;
  opacity: 1;
  transition: background-color var(--duration-fast) var(--ease-out);
}

.rb-blank:hover {
  background: rgba(158, 27, 30, 0.06);
}

.rb-b-date {
  flex: none;
  color: var(--doc-dim);
  font-family: var(--font-mono);
  font-size: 0.76rem;
}

.rb-cursor {
  display: inline-block;
  width: 8px;
  height: 16px;
  margin-left: 4px;
  background: var(--doc-red);
  animation: rb-blink 1s steps(1) infinite;
}

@keyframes rb-blink {
  0%,
  49% {
    opacity: 1;
  }

  50%,
  100% {
    opacity: 0;
  }
}

.rb-hint {
  margin-top: 0.65rem;
  color: var(--doc-dim);
  font-size: 0.78rem;
  text-align: center;
}

.rb-close-line {
  margin-top: 0.9rem;
  color: var(--doc-red);
  font-family: var(--font-kai);
  font-size: clamp(1.05rem, 1.8vw, 1.3rem);
  letter-spacing: 0.1em;
  text-align: center;
  animation: sb-fade-up 0.8s ease both;
}

.register-book.is-closed .rb-rows {
  opacity: 0.42;
  transition: opacity 1s;
}

.register-book.is-closed .rb-sheet {
  border-color: rgba(158, 27, 30, 0.4);
}

/* ---------------- 兜底 ---------------- */

html[data-motion="reduced"] .sb-end,
html[data-motion="static"] .sb-end,
html[data-motion="reduced"] .rb-close-line,
html[data-motion="static"] .rb-close-line {
  animation: none;
}

html[data-motion="reduced"] .rb-cursor,
html[data-motion="static"] .rb-cursor {
  animation: none;
}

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

  .sb-stamp {
    top: 1rem;
    right: 0.9rem;
  }
}
</style>
