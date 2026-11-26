<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { FACE_COPY, FACE_IMAGES, OF } from '@/data/face.js'
import { CARDS } from '@/data/chapters/infringement.js'
import { media } from '@/assets/media.js'

/**
 * 证物 1-2 · 「同一张脸，九个剧本」
 * ------------------------------------------------------------
 * 主图先在素颜 / 剧照之间切换：点击设定卡 → 上妆 1.1s → 当场卸妆 + 盖「同一张脸」章。
 * 9 张全部点过后 emit complete；买脸产业链三段原文接在实验下方。
 * 计时器全部登记，卸载 / 切换时清理。
 */

const props = defineProps({
  active: {
    type: Boolean,
    default: false,
  },
  /** 已完成时直接呈现 9/9 的归档态（复查用）。 */
  done: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['complete'])

/* ------------------------------------------------------------------ */
/* 数据 / 图片映射                                                     */
/* ------------------------------------------------------------------ */

function resolveImage(key) {
  if (key === FACE_IMAGES.cardPlain) return media.face.cardPlain
  if (key === FACE_IMAGES.styled) return media.face.styled
  if (key === FACE_IMAGES.plain) return media.face.plain
  return media.looks.find((item) => item.id === key) || media.face.plain
}

const looks = OF.map((item) => ({
  ...item,
  image: resolveImage(item.imageKey),
  plain: resolveImage(item.plainImageKey),
}))

const faceCard = CARDS.find((card) => card.id === 'face') || null
const paragraphs = faceCard ? faceCard.paragraphs : []

/* ------------------------------------------------------------------ */
/* 富文本白名单（data 中只出现 b / br）                                */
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
      if (!RICH_ATTRS.has(attr.name.toLowerCase())) {
        node.removeAttribute(attr.name)
      }
    }
  })

  return template.innerHTML
}

const safeParagraphs = computed(() => paragraphs.map((item) => sanitizeRich(item.html)))

/* ------------------------------------------------------------------ */
/* 状态                                                                */
/* ------------------------------------------------------------------ */

const clicked = ref(
  Object.fromEntries(props.done ? looks.map((_, index) => [index, true]) : []),
)
const activeLookIndex = ref(props.done ? looks.length - 1 : -1)
const plainVisible = ref(true)
const stampVisible = ref(props.done)
const tagText = ref(
  props.done ? cleanTag(looks[looks.length - 1]) : FACE_COPY.tagInitial,
)
const verdict = ref(props.done ? FACE_COPY.verdictComplete : FACE_COPY.verdictInitial)

let swapTimer = 0
let completeTimer = 0
let completeEmitted = props.done

const clickedCount = computed(() => Object.keys(clicked.value).length)
const activeLook = computed(() =>
  activeLookIndex.value >= 0 ? looks[activeLookIndex.value] : null,
)

const mainStyled = computed(() =>
  activeLook.value ? activeLook.value.image : media.face.styled,
)
const mainStyledAlt = computed(() =>
  activeLook.value
    ? FACE_COPY.altCardTemplate.replace('{drama}', activeLook.value.drama)
    : FACE_COPY.altStyled,
)

const isAllClicked = computed(() => clickedCount.value >= looks.length)

function roleTag(look) {
  return FACE_COPY.tagRoleTemplate
    .replace('{drama}', look.drama)
    .replace('{role}', look.role)
}

function cleanTag(look) {
  return FACE_COPY.tagCleanTemplate.replace('{drama}', look.drama)
}

function updateVerdict(count) {
  if (count >= looks.length) {
    verdict.value = FACE_COPY.verdictComplete
    return
  }
  const tail = count >= 3 ? FACE_COPY.verdictTailThree : FACE_COPY.verdictTailEarly
  verdict.value = FACE_COPY.verdictProgressTemplate
    .replace('{n}', String(count))
    .replace('{tail}', tail)
}

/* ------------------------------------------------------------------ */
/* 点击设定卡                                                          */
/* ------------------------------------------------------------------ */

function clearSwap() {
  if (swapTimer) {
    clearTimeout(swapTimer)
    swapTimer = 0
  }
}

function scheduleComplete() {
  if (completeEmitted || completeTimer) return
  // 最后一次「卸妆」1.1s + 盖章停顿，再交给 overlay 播收束。
  completeTimer = window.setTimeout(() => {
    completeTimer = 0
    if (completeEmitted) return
    completeEmitted = true
    emit('complete')
  }, 1350)
}

function selectLook(index) {
  if (!props.active) return

  const look = looks[index]
  if (!look) return

  const first = !clicked.value[index]
  clicked.value[index] = true
  activeLookIndex.value = index

  const count = Object.keys(clicked.value).length
  updateVerdict(count)

  // 复查已点过的卡：直接呈现卸妆结果，不重复播上妆。
  if (!first) {
    clearSwap()
    plainVisible.value = true
    stampVisible.value = true
    tagText.value = cleanTag(look)
    return
  }

  clearSwap()
  plainVisible.value = false
  stampVisible.value = false
  tagText.value = roleTag(look)

  swapTimer = window.setTimeout(() => {
    swapTimer = 0
    plainVisible.value = true
    stampVisible.value = true
    tagText.value = cleanTag(look)
  }, 1100)

  if (count >= looks.length) scheduleComplete()
}

/* ------------------------------------------------------------------ */
/* 清理                                                                */
/* ------------------------------------------------------------------ */

function clearTimers() {
  clearSwap()
  if (completeTimer) {
    clearTimeout(completeTimer)
    completeTimer = 0
  }
}

watch(
  () => props.active,
  (value) => {
    if (!value) clearTimers()
  },
)

onBeforeUnmount(clearTimers)
</script>

<template>
  <div class="face-experiment">
    <div class="face-experiment__head">
      <p v-if="faceCard" class="face-experiment__evidence">
        {{ faceCard.evidenceTitle }}
      </p>
      <p class="face-experiment__lead">{{ FACE_COPY.lead }}</p>
    </div>

    <div class="face-experiment__grid">
      <div class="face-experiment__stage">
        <div class="face-experiment__stack">
          <picture
            class="face-experiment__layer"
            :aria-hidden="plainVisible ? 'true' : 'false'"
          >
            <source type="image/avif" :srcset="mainStyled.avif" />
            <source type="image/webp" :srcset="mainStyled.webp" />
            <img
              :src="mainStyled.webp"
              :alt="mainStyledAlt"
              :width="mainStyled.width"
              :height="mainStyled.height"
              decoding="async"
            />
          </picture>

          <picture
            class="face-experiment__layer face-experiment__plain"
            :class="{ 'is-hidden': !plainVisible }"
            :aria-hidden="plainVisible ? 'false' : 'true'"
          >
            <source type="image/avif" :srcset="media.face.plain.avif" />
            <source type="image/webp" :srcset="media.face.plain.webp" />
            <img
              :src="media.face.plain.webp"
              :alt="FACE_COPY.altPlain"
              :width="media.face.plain.width"
              :height="media.face.plain.height"
              decoding="async"
            />
          </picture>

          <span
            class="face-experiment__stamp"
            :class="{ 'is-visible': stampVisible }"
            aria-hidden="true"
          >
            {{ FACE_COPY.stamp }}
          </span>
        </div>

        <p class="face-experiment__tag" aria-live="polite">{{ tagText }}</p>
      </div>

      <div class="face-experiment__panel">
        <div class="face-experiment__cards">
          <button
            v-for="(look, index) in looks"
            :key="look.no"
            type="button"
            class="face-card"
            :class="{
              'is-clicked': clicked[index],
              'is-active': activeLookIndex === index,
            }"
            :aria-pressed="Boolean(clicked[index])"
            @click="selectLook(index)"
          >
            <span class="face-card__thumb">
              <picture class="face-card__layer">
                <source type="image/avif" :srcset="look.image.avif" />
                <source type="image/webp" :srcset="look.image.webp" />
                <img
                  :src="look.image.webp"
                  alt=""
                  :width="look.image.width"
                  :height="look.image.height"
                  loading="lazy"
                  decoding="async"
                />
              </picture>
              <picture
                class="face-card__layer face-card__plain"
                :class="{ 'is-visible': clicked[index] }"
              >
                <source type="image/avif" :srcset="look.plain.avif" />
                <source type="image/webp" :srcset="look.plain.webp" />
                <img
                  :src="look.plain.webp"
                  :alt="look.plain.alt"
                  :width="look.plain.width"
                  :height="look.plain.height"
                  loading="lazy"
                  decoding="async"
                />
              </picture>
            </span>

            <span class="face-card__info">
              <span class="face-card__drama">{{ look.drama }}</span>
              <span class="face-card__role">{{ look.role }}</span>
            </span>

            <span class="face-card__no">{{ look.no }}</span>
            <span v-if="clicked[index]" class="face-card__tick" aria-hidden="true">
              ✓
            </span>
          </button>
        </div>

        <p
          class="face-experiment__verdict"
          :class="{ 'is-complete': isAllClicked }"
          aria-live="polite"
        >
          {{ verdict }}
        </p>
      </div>
    </div>

    <p class="face-experiment__note">{{ FACE_COPY.note }}</p>

    <div class="face-experiment__chain">
      <!-- eslint-disable-next-line vue/no-v-html -->
      <p
        v-for="(html, index) in safeParagraphs"
        :key="index"
        class="face-experiment__para"
        v-html="html"
      ></p>
    </div>
  </div>
</template>

<style scoped>
.face-experiment {
  display: flex;
  flex-direction: column;
  gap: clamp(1.5rem, 3.5vw, 2.5rem);
}

/* ---------------- 标题 / lead ---------------- */

.face-experiment__head {
  max-width: 56rem;
}

.face-experiment__evidence {
  color: var(--gold);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.08em;
  line-height: 1.7;
}

.face-experiment__lead {
  margin-top: var(--space-4);
  color: var(--ink-dim);
  font-size: var(--text-md);
  line-height: var(--leading-snug);
}

/* ---------------- 主图 + 设定卡 ---------------- */

.face-experiment__grid {
  display: grid;
  grid-template-columns: minmax(0, 0.82fr) minmax(0, 1.18fr);
  gap: clamp(1.5rem, 4vw, 3.5rem);
  align-items: start;
}

.face-experiment__stage {
  width: 100%;
  max-width: 24rem;
  margin-inline: auto;
  min-width: 0;
}

.face-experiment__stack {
  position: relative;
  aspect-ratio: 4 / 5;
  overflow: hidden;
  border: var(--border-width) solid color-mix(in srgb, var(--gold) 38%, var(--line));
  background: var(--bg-2);
  box-shadow: var(--shadow-2);
  transform: rotate(-1.3deg);
}

.face-experiment__layer {
  position: absolute;
  inset: 0;
  display: block;
}

.face-experiment__layer img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.face-experiment__plain {
  opacity: 1;
  transition: opacity 0.9s ease;
}

.face-experiment__plain img {
  object-position: 50% 16%;
}

.face-experiment__plain.is-hidden {
  opacity: 0;
  transition-duration: 0.35s;
}

.face-experiment__stamp {
  position: absolute;
  top: 8%;
  left: 7%;
  z-index: 2;
  padding: 0.55rem 0.4rem;
  border: 2.5px solid var(--alert);
  background: color-mix(in srgb, var(--paper) 32%, transparent);
  color: var(--alert);
  font-family: var(--font-kai);
  font-size: clamp(0.95rem, 1.8vw, 1.2rem);
  font-weight: 700;
  letter-spacing: 0.28em;
  line-height: 1;
  opacity: 0;
  pointer-events: none;
  transform: rotate(-6deg) scale(1.65);
  transition:
    opacity 0.4s ease,
    transform 0.45s cubic-bezier(0.2, 1.4, 0.4, 1);
  writing-mode: vertical-rl;
}

.face-experiment__stamp.is-visible {
  opacity: 0.92;
  transform: rotate(-6deg) scale(1);
}

.face-experiment__tag {
  margin-top: var(--space-3);
  padding: 0.55rem 0.8rem;
  border-left: 2px solid var(--alert);
  background: var(--paper-soft);
  color: var(--ink);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.05em;
  line-height: 1.6;
}

/* ---------------- 九张设定卡 ---------------- */

.face-experiment__panel {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: var(--space-4);
}

.face-experiment__cards {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--space-2);
}

.face-card {
  position: relative;
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 0.55rem;
  padding: 0.5rem 0.55rem;
  border: var(--border-width) solid var(--line);
  background: var(--paper-2);
  color: var(--ink);
  font: inherit;
  text-align: left;
  transition:
    transform var(--duration-fast) var(--ease-out),
    border-color var(--duration-fast) var(--ease-out),
    box-shadow var(--duration-fast) var(--ease-out);
}

.face-card:hover {
  border-color: var(--accent);
  box-shadow: var(--shadow-1);
  transform: translateY(-2px);
}

.face-card.is-active {
  border-color: var(--alert);
  box-shadow: 0 0 0 1.5px color-mix(in srgb, var(--alert) 55%, transparent);
}

.face-card.is-clicked {
  border-color: color-mix(in srgb, var(--alert) 46%, var(--line));
}

.face-card__thumb {
  position: relative;
  display: block;
  flex: 0 0 auto;
  width: 3.1rem;
  height: 3.1rem;
  overflow: hidden;
  border: var(--border-width) solid color-mix(in srgb, var(--gold) 42%, var(--line));
  background: var(--bg-2);
}

.face-card__layer {
  position: absolute;
  inset: 0;
  display: block;
}

.face-card__layer img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.face-card__plain {
  opacity: 0;
  transition: opacity 0.7s ease 0.1s;
}

.face-card__plain.is-visible {
  opacity: 1;
}

.face-card__info {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 0.12rem;
}

.face-card__drama {
  overflow: hidden;
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: 0.82rem;
  font-weight: 600;
  letter-spacing: 0.01em;
  line-height: 1.35;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.face-card__role {
  overflow: hidden;
  color: var(--ink-dim);
  font-family: var(--font-mono);
  font-size: 0.62rem;
  letter-spacing: 0.02em;
  line-height: 1.4;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.face-card__no {
  position: absolute;
  top: 0.3rem;
  right: 0.35rem;
  color: color-mix(in srgb, var(--gold) 75%, var(--ink-dim));
  font-family: var(--font-mono);
  font-size: 0.56rem;
  letter-spacing: 0.08em;
  line-height: 1;
}

.face-card__tick {
  position: absolute;
  right: 0.3rem;
  bottom: 0.28rem;
  color: var(--accent);
  font-size: 0.62rem;
  font-weight: 700;
  line-height: 1;
}

/* ---------------- 判词 ---------------- */

.face-experiment__verdict {
  min-height: 4.4rem;
  padding: var(--space-4) var(--space-5);
  border: var(--border-width) dashed color-mix(in srgb, var(--gold) 48%, var(--line));
  background: color-mix(in srgb, var(--gold) 6%, transparent);
  color: var(--ink-dim);
  font-family: var(--font-kai);
  font-size: var(--text-md);
  line-height: 1.85;
  transition:
    border-color 0.3s ease,
    color 0.3s ease;
}

.face-experiment__verdict.is-complete {
  border-color: color-mix(in srgb, var(--alert) 62%, var(--line));
  color: var(--alert);
}

/* ---------------- 实验说明 + 买脸产业链 ---------------- */

.face-experiment__note {
  max-width: 56rem;
  padding-top: var(--space-4);
  border-top: var(--border-width) dashed var(--line);
  color: var(--ink-dim);
  font-size: var(--text-sm);
  letter-spacing: 0.01em;
  line-height: 1.9;
}

.face-experiment__chain {
  display: flex;
  max-width: 56rem;
  flex-direction: column;
  gap: var(--space-4);
  padding-top: clamp(1.25rem, 3vw, 2rem);
  border-top: var(--border-width) solid var(--line);
}

.face-experiment__para {
  color: var(--ink-dim);
  font-size: var(--text-base);
  line-height: var(--leading-normal);
}

.face-experiment__para :deep(b),
.face-experiment__para :deep(strong) {
  color: var(--ink);
}

/* ---------------- 响应式 ---------------- */

@media (max-width: 860px) {
  .face-experiment__grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .face-experiment__stage {
    width: min(100%, 21rem);
    margin-inline: auto;
  }

  .face-experiment__cards {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 560px) {
  .face-experiment__cards {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .face-card {
    gap: 0.45rem;
    padding: 0.45rem;
  }

  .face-card__thumb {
    width: 2.6rem;
    height: 2.6rem;
  }

  .face-card__drama {
    font-size: 0.78rem;
  }

  .face-experiment__verdict {
    padding: var(--space-3) var(--space-4);
    font-size: var(--text-base);
  }
}
</style>
