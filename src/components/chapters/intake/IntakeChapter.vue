<script setup>
import { computed } from 'vue'
import ChapterShell from '@/components/layout/ChapterShell.vue'
import PinBar from '@/components/layout/PinBar.vue'
import EvidencePair from '@/components/chapters/intake/EvidencePair.vue'
import JudgeScene from '@/components/chapters/intake/JudgeScene.vue'
import { media } from '@/assets/media.js'
import { CTA, HOOK, META, RECORD_1, RECORD_2, SOURCE_NOTE } from '@/data/chapters/intake.js'
import { sanitizeHtml } from '@/components/chapters/intake/sanitizeHtml.js'
import { useSceneNav } from '@/composables/useSceneNav.js'

/**
 * 案件导览 intake。
 *
 * 结构顺序：两条举报记录（第一条内嵌证物 1-1 双图）→ 法官入口 → hook → 来源注。
 * 旧 CTA / pinbar 只在静态文档流保留；scene 模式由法庭收槌 pinAndGo 推进。
 * 文案全部来自 src/data/chapters/intake.js，只做白名单富文本清洗。
 * 无 pin / ScrollTrigger：scene 模式由 SceneStage 接管入场与滚动，
 * reduced / static 由 motion.css 保证内容默认可见。
 */

/**
 * SceneStage 已 :deep 隐藏 .intake-cta / .pinbar，但保留 DOM 仍会留下
 * 一个指向 #homogeneous 的锚点在可访问树外“潜伏”。scene 模式直接不渲染
 * 这两个旧推进件；静态阅读仍保留它们（静态文档流里 #homogeneous 真实存在）。
 */
function isSceneMode() {
  if (typeof document === 'undefined') return false
  return document.documentElement.getAttribute('data-scene-mode') === '1'
}

const sceneMode = isSceneMode()

const { pinnedGroups, goTo } = useSceneNav()

/**
 * 法庭收槌时 pinAndGo('intake', 'homogeneous') 会钉住 intake 组；
 * 回到接案幕时，在页底给一个明确的“下一幕”入口。
 * 只在本幕已完成（intake 已 pin）且处于 scene 模式时出现；
 * homogeneous 已由 pinAndGo 登记为 visited，goTo 可直接推进。
 */
const showNextStep = computed(() => sceneMode && pinnedGroups.value.includes('intake'))

const storyboard = RECORD_1.evidence
const storyboardDetailHtml = sanitizeHtml(storyboard.detail.html)
const rulesHtml = RECORD_2.rules.map((rule) => sanitizeHtml(rule.html))
const hookBlocks = HOOK.map((block) => ({
  id: block.id || undefined,
  html: sanitizeHtml(block.html),
}))
</script>

<template>
  <ChapterShell
    id="intake"
    :no="META.chapter"
    :kicker="META.eyebrow"
    :title="META.title"
    :lead="META.lead"
    alt
  >
    <div class="intake">
      <!-- 举报记录 · 七海案（含证物 1-1） -->
      <article :id="RECORD_1.id" class="record record--intake reveal">
        <p class="record__tag">{{ RECORD_1.tag }}</p>
        <h3 class="record__title">{{ RECORD_1.title }}</h3>

        <div class="record__body">
          <p
            v-for="(paragraph, index) in RECORD_1.paragraphs"
            :key="index"
            class="record__p"
            :class="{ 'record__p--lead': index === 0 }"
          >
            {{ paragraph.text }}
          </p>
        </div>

        <section class="evidence" aria-labelledby="intake-evidence-title">
          <h3 id="intake-evidence-title" class="evidence__title">
            {{ storyboard.eyebrow }}
          </h3>
          <p class="evidence__lead">{{ storyboard.lead }}</p>

          <div :id="storyboard.anchor" class="evidence__visual">
            <p class="evidence__visual-title">{{ storyboard.title }}</p>
            <p class="evidence__visual-head">
              <span class="evidence__visual-tag">{{ storyboard.dossier.tag }}</span>
              <span class="evidence__visual-dossier">{{ storyboard.dossier.title }}</span>
            </p>

            <EvidencePair :images="media.evidence11" />
          </div>

          <p class="evidence__detail" v-html="storyboardDetailHtml"></p>
          <p class="evidence__victim">{{ storyboard.victimNote }}</p>
        </section>
      </article>

      <!-- 举报记录 · 明星换脸案 -->
      <article :id="RECORD_2.id" class="record record--court reveal">
        <p class="record__tag record__tag--alert">{{ RECORD_2.tag }}</p>
        <h3 class="record__title">{{ RECORD_2.title }}</h3>

        <div class="record__body">
          <p
            v-for="(paragraph, index) in RECORD_2.paragraphs"
            :key="index"
            class="record__p"
            :class="{ 'record__p--lead': index === 0 }"
          >
            {{ paragraph.text }}
          </p>
        </div>

        <div class="intake-rules">
          <div v-for="(rule, index) in RECORD_2.rules" :key="rule.no" class="intake-rule">
            <p class="intake-rule__no">{{ rule.no }}</p>
            <h4 class="intake-rule__title">{{ rule.title }}</h4>
            <p class="intake-rule__text" v-html="rulesHtml[index]"></p>
          </div>
        </div>
      </article>

      <!-- 法官入口 + 全屏庭审 -->
      <div class="reveal">
        <JudgeScene />
      </div>

      <!-- 群众举报的连锁 -->
      <div class="hook reveal">
        <p
          v-for="(block, index) in hookBlocks"
          :id="block.id"
          :key="index"
          class="hook__p"
          v-html="block.html"
        ></p>
      </div>

      <!-- 立案 CTA：只服务静态文档流；scene 模式由法庭收槌推进 -->
      <div v-if="!sceneMode" class="intake-cta reveal">
        <a class="intake-cta__link" :href="CTA.href">{{ CTA.label }}</a>
        <span class="intake-cta__note">{{ CTA.note }}</span>
      </div>

      <p class="intake-source reveal">{{ SOURCE_NOTE }}</p>

      <!-- 法庭完成（intake 已 pin）后回到本幕：页底给出明确的下一幕入口。
           静态阅读 / 未完成庭审时不显示；下一步由 goTo 推进到已访问的 homogeneous。 -->
      <button
        v-if="showNextStep"
        type="button"
        class="intake-next reveal"
        @click="goTo('homogeneous')"
      >
        进入 01 侵权 →
      </button>

      <!-- 旧贴证据条：scene 模式不渲染，避免和法庭推进重复、也避免死链 -->
      <PinBar v-if="!sceneMode" group="intake" class="reveal" />
    </div>
  </ChapterShell>
</template>

<style scoped>
.intake {
  display: flex;
  flex-direction: column;
  min-width: 0;
  gap: clamp(1.75rem, 3.2vw, 2.75rem);
}

/* ============================================================
   卷宗纸卡
   ============================================================ */

.record {
  position: relative;
  min-width: 0;
  padding: clamp(1.35rem, 3.4vw, 2.4rem) clamp(1.1rem, 3.4vw, 2.5rem);
  overflow: hidden;
  border: 1px solid var(--line);
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--paper-2) 82%, transparent),
    var(--paper)
  );
  box-shadow: var(--shadow-1);
}

.record::before {
  content: "";
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  width: 3px;
  background: linear-gradient(180deg, var(--accent), transparent 72%);
  opacity: 0.75;
}

.record::after {
  content: "";
  position: absolute;
  top: -1px;
  right: -1px;
  width: 1.35rem;
  height: 1.35rem;
  background: linear-gradient(
    225deg,
    var(--bg) 0 46%,
    color-mix(in srgb, var(--line) 90%, transparent) 46% 50%,
    transparent 50%
  );
  pointer-events: none;
}

.record--court::before {
  background: linear-gradient(180deg, var(--alert), transparent 74%);
}

.record__tag {
  display: inline-block;
  max-width: 100%;
  margin-bottom: 0.85rem;
  padding: 0.18rem 0.55rem 0.18rem 0;
  border-bottom: 1px solid color-mix(in srgb, var(--gold) 42%, transparent);
  color: color-mix(in srgb, var(--gold) 74%, var(--ink));
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.06em;
  line-height: 1.7;
  overflow-wrap: anywhere;
}

.record__tag--alert {
  border-bottom-color: color-mix(in srgb, var(--alert) 40%, transparent);
  color: color-mix(in srgb, var(--alert) 76%, var(--ink));
}

.record__title {
  margin: 0 0 var(--space-4);
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: clamp(1.2rem, 1.6vw + 0.7rem, 1.7rem);
  font-weight: 600;
  letter-spacing: 0.01em;
  line-height: 1.5;
  text-wrap: pretty;
  overflow-wrap: anywhere;
}

.record__body {
  display: grid;
  gap: var(--space-3);
}

.record__p {
  color: var(--ink);
  font-size: var(--text-base);
  line-height: 2;
  overflow-wrap: anywhere;
}

.record__p--lead {
  color: var(--ink);
  font-size: var(--text-md);
  line-height: 1.95;
}

/* ============================================================
   证物 1-1 区块
   ============================================================ */

.evidence {
  min-width: 0;
  margin-top: clamp(1.6rem, 3vw, 2.2rem);
  padding-top: clamp(1.3rem, 2.6vw, 1.8rem);
  border-top: 1px dashed color-mix(in srgb, var(--line) 92%, transparent);
}

.evidence__title {
  position: relative;
  padding-left: 1.1rem;
  color: var(--ink);
  font-family: var(--font-kai);
  font-size: var(--text-lg);
  font-weight: 600;
  letter-spacing: 0.04em;
  line-height: 1.5;
}

.evidence__title::before {
  content: "";
  position: absolute;
  top: 0.32em;
  bottom: 0.32em;
  left: 0;
  width: 3px;
  background: var(--alert);
}

.evidence__lead {
  margin-top: var(--space-2);
  color: var(--ink-dim);
  font-size: var(--text-sm);
  letter-spacing: 0.02em;
  line-height: 1.8;
}

/* 证物 1-1：标题、卷宗编号与双图都保留，图片本身由 EvidencePair 呈现。 */
.evidence__visual {
  min-width: 0;
  margin-top: clamp(1rem, 2vw, 1.4rem);
  scroll-margin-top: clamp(5rem, 12vh, 7rem);
}

.evidence__visual-title {
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: var(--text-md);
  letter-spacing: 0.02em;
  line-height: 1.6;
  text-wrap: pretty;
  overflow-wrap: anywhere;
}

.evidence__visual-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.2rem 0.9rem;
  margin-top: 0.45rem;
  padding: 0.45rem 0.75rem;
  border: 1px solid color-mix(in srgb, var(--gold) 26%, var(--line));
  border-radius: var(--radius-sm);
  background: color-mix(in srgb, var(--paper-2) 72%, transparent);
}

.evidence__visual-tag {
  color: color-mix(in srgb, var(--gold) 74%, var(--ink));
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.12em;
  line-height: 1.6;
  overflow-wrap: anywhere;
}

.evidence__visual-dossier {
  min-width: 0;
  color: var(--ink-dim);
  font-family: var(--font-serif);
  font-size: var(--text-xs);
  letter-spacing: 0.03em;
  line-height: 1.6;
  overflow-wrap: anywhere;
}

.evidence__detail {
  margin-top: var(--space-4);
  color: var(--ink-dim);
  font-size: var(--text-base);
  line-height: 1.95;
  overflow-wrap: anywhere;
}

.evidence__victim {
  position: relative;
  margin-top: var(--space-3);
  padding: 0.8rem 1rem 0.8rem 1.1rem;
  border: 1px solid color-mix(in srgb, var(--alert) 30%, var(--line));
  border-left: 3px solid var(--alert);
  border-radius: var(--radius-md);
  background: var(--alert-soft);
  color: var(--ink);
  font-size: var(--text-base);
  line-height: 1.9;
  overflow-wrap: anywhere;
}

/* ============================================================
   裁判要点
   ============================================================ */

.intake-rules {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
  gap: var(--space-3);
  margin-top: var(--space-6);
}

.intake-rule {
  min-width: 0;
  padding: var(--space-4);
  border: 1px solid color-mix(in srgb, var(--alert) 26%, var(--line));
  border-left: 3px solid var(--alert);
  border-radius: var(--radius-card);
  background: color-mix(in srgb, var(--alert-soft) 55%, transparent);
}

.intake-rule__no {
  color: color-mix(in srgb, var(--alert) 76%, var(--ink));
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.12em;
  line-height: 1.6;
}

.intake-rule__title {
  margin-top: var(--space-2);
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: 1.05rem;
  font-weight: 600;
  line-height: 1.55;
}

.intake-rule__text {
  margin-top: var(--space-2);
  color: var(--ink-dim);
  font-size: var(--text-sm);
  line-height: 1.9;
  overflow-wrap: anywhere;
}

.intake-rule__text :deep(b) {
  color: var(--ink);
}

/* ============================================================
   hook / CTA / 来源
   ============================================================ */

.hook {
  display: grid;
  gap: var(--space-4);
  padding-left: clamp(1rem, 2.2vw, 1.5rem);
  border-left: 2px solid var(--string);
}

.hook__p {
  color: var(--ink);
  font-size: var(--text-md);
  line-height: 1.95;
  overflow-wrap: anywhere;
}

.hook__p:last-child {
  font-size: var(--text-lg);
  line-height: 1.8;
}

.hook__p :deep(b) {
  color: color-mix(in srgb, var(--string) 76%, var(--ink));
}

.intake-cta {
  padding-top: var(--space-2);
  text-align: center;
}

.intake-cta__link {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  padding: 0.95rem 1.8rem;
  border: 1px solid var(--gold);
  border-radius: var(--radius-button);
  background: var(--paper);
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: var(--text-md);
  letter-spacing: 0.14em;
  line-height: 1.5;
  text-align: center;
  text-decoration: none;
  box-shadow: var(--shadow-1);
  transition:
    color var(--duration-fast) var(--ease-out),
    border-color var(--duration-fast) var(--ease-out),
    transform var(--duration-fast) var(--ease-out);
}

.intake-cta__link::before {
  content: "";
  position: absolute;
  inset: 4px;
  border: 1px solid color-mix(in srgb, var(--gold) 30%, transparent);
  pointer-events: none;
}

.intake-cta__link:hover {
  border-color: var(--accent);
  color: var(--accent);
  transform: translateY(-2px);
}

.intake-cta__link:active {
  transform: translateY(0);
}

.intake-cta__note {
  display: block;
  margin-top: var(--space-3);
  color: var(--ink-dim);
  font-size: var(--text-sm);
  letter-spacing: 0.02em;
  line-height: 1.7;
}

.intake-source {
  margin-top: 0;
  padding-top: var(--space-3);
  border-top: 1px dashed var(--line);
  color: var(--ink-dim);
  font-size: var(--text-xs);
  letter-spacing: 0.04em;
  line-height: 1.8;
  overflow-wrap: anywhere;
}

.intake > .pinbar {
  margin-top: 0;
}

/* 法庭完成后的“下一幕”按钮：沿用暗房里的酒红底 / 烫金边与圆角 */
.intake-next {
  align-self: center;
  padding: 0.75rem 1.7rem;
  border: 1px solid color-mix(in srgb, var(--gold) 52%, transparent);
  border-radius: var(--radius-button);
  background: var(--string);
  color: var(--selection-ink);
  font-family: var(--font-serif);
  font-size: var(--text-base);
  letter-spacing: 0.16em;
  line-height: 1.5;
  text-indent: 0.16em;
  box-shadow: 0 14px 30px -18px var(--shadow-color);
  transition:
    filter var(--duration-fast) var(--ease-out),
    transform var(--duration-fast) var(--ease-out);
}

.intake-next:hover {
  filter: brightness(1.08);
  transform: translateY(-1px);
}

.intake-next:active {
  transform: translateY(0);
}

/* ============================================================
   小屏
   ============================================================ */

@media (max-width: 640px) {
  .record {
    padding: 1.15rem 1rem;
  }

  .record__title {
    font-size: 1.15rem;
  }

  .record__tag {
    font-size: 0.6875rem;
    letter-spacing: 0.03em;
  }

  .evidence__visual-title {
    font-size: var(--text-base);
  }

  .evidence__visual-head {
    gap: 0.15rem 0.5rem;
    padding: 0.4rem 0.6rem;
  }

  .intake-rules {
    gap: var(--space-2);
  }

  .intake-cta__link {
    width: 100%;
    padding: 0.9rem 1rem;
    font-size: var(--text-base);
    letter-spacing: 0.08em;
  }
}
</style>
