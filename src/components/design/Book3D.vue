<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'
import { useReducedMotion } from '@/composables/useReducedMotion.js'

/**
 * Book3D —— 法官手册 / 卷宗封面的立体书。
 * 只用 CSS 3D：书脊 + 封面 + 多层页块 + 底页 + 投影 + 烫金框 + 布纹。
 * 键盘可直接 Enter / Space；reduced/static 下保留静态厚度，关闭位移动画。
 */
const props = defineProps({
  /** 封面竖排文字，第一行作为主标题 */
  lines: {
    type: Array,
    default: () => ['法官手册'],
  },
  /** 封面底部的动作提示 */
  tap: {
    type: String,
    default: '轻触翻阅',
  },
  /** 已翻阅：平放、收起翻页诱导 */
  done: {
    type: Boolean,
    default: false,
  },
  /** 供读屏使用的按钮名 */
  label: {
    type: String,
    default: '',
  },
})

const emit = defineEmits(['open'])

const { isReducedMotion } = useReducedMotion()

const opening = ref(false)
let closeTimer = null

const staticLike = computed(() => props.done || isReducedMotion.value)
const coverLines = computed(() => {
  const values = (Array.isArray(props.lines) ? props.lines : [])
    .filter((line) => line !== null && line !== undefined && String(line).trim() !== '')
    .map((line) => String(line))
  return values.length ? values : ['法官手册']
})
const tapText = computed(() => (props.done ? '已翻阅' : props.tap))
const buttonLabel = computed(() => {
  if (props.label) return props.label
  return props.done ? '法官手册已翻阅' : '翻阅法官手册'
})

function handleOpen() {
  if (opening.value) return
  opening.value = true
  emit('open')

  if (closeTimer) clearTimeout(closeTimer)
  closeTimer = setTimeout(() => {
    opening.value = false
  }, 720)
}

onBeforeUnmount(() => {
  if (closeTimer) clearTimeout(closeTimer)
})
</script>

<template>
  <div
    class="book3d"
    :class="{
      'is-done': done,
      'is-static': staticLike,
      'is-opening': opening,
    }"
  >
    <button
      type="button"
      class="book3d__button"
      :aria-label="buttonLabel"
      @click="handleOpen"
    >
      <span class="book3d__stage" aria-hidden="true">
        <span class="book3d__shadow"></span>

        <span class="book3d__book">
          <!-- 多层页块：盖章侧边的纸页厚度 -->
          <span class="book3d__pages">
            <span
              v-for="n in 24"
              :key="`page-${n}`"
              class="book3d__page"
              :style="{ '--page-i': n }"
            ></span>
          </span>

          <!-- 底页 / 书脚 -->
          <span class="book3d__back"></span>

          <!-- 书脊压痕与竹节 -->
          <span class="book3d__spine">
            <span class="book3d__band book3d__band--top"></span>
            <span class="book3d__band book3d__band--bottom"></span>
          </span>

          <!-- 封面：布纹 + 烫金框 + 竖排标题 + 火漆 -->
          <span class="book3d__cover">
            <span class="book3d__cloth"></span>
            <span class="book3d__frame">
              <span class="book3d__corner book3d__corner--tl"></span>
              <span class="book3d__corner book3d__corner--tr"></span>
              <span class="book3d__corner book3d__corner--bl"></span>
              <span class="book3d__corner book3d__corner--br"></span>
            </span>

            <span class="book3d__lines">
              <span
                v-for="(line, index) in coverLines"
                :key="`${line}-${index}`"
                class="book3d__line"
                :class="{ 'book3d__line--lead': index === 0 }"
              >
                {{ line }}
              </span>
            </span>

            <span class="book3d__emblem">
              <span class="book3d__emblem-mark">法</span>
            </span>

            <span class="book3d__tap">{{ tapText }}</span>
          </span>
        </span>
      </span>
    </button>
  </div>
</template>

<style scoped>
.book3d {
  --book-width: clamp(13.5rem, 27vw, 17.5rem);
  --book-radius: var(--radius-book);
  display: inline-flex;
  justify-content: center;
  max-width: 100%;
}

.book3d__button {
  display: block;
  padding: 0.9rem 1.35rem 1.6rem;
  border-radius: var(--radius-lg);
  color: var(--ink);
  background: none;
  -webkit-tap-highlight-color: transparent;
}

.book3d__stage {
  position: relative;
  display: block;
  width: var(--book-width);
  max-width: 74vw;
  aspect-ratio: 3 / 4.12;
  perspective: 1200px;
  perspective-origin: 48% 42%;
}

.book3d__shadow {
  position: absolute;
  right: 2%;
  bottom: -4%;
  left: 5%;
  height: 13%;
  border-radius: 50%;
  background: radial-gradient(
    ellipse at 50% 44%,
    rgba(0, 0, 0, 0.62) 0 18%,
    rgba(0, 0, 0, 0.34) 44%,
    transparent 72%
  );
  filter: blur(7px);
  transform: rotate(-1.5deg);
  transition:
    opacity var(--duration-base) var(--ease-out),
    transform var(--duration-base) var(--ease-out);
}

.book3d__book {
  position: absolute;
  inset: 0;
  transform-style: preserve-3d;
  transform: rotateY(-8deg) rotateX(2.5deg) translateZ(0);
  transform-origin: 18% 60%;
  transition: transform 0.55s var(--ease-out);
  will-change: transform;
}

/* ---------- 多层页块 ---------- */

.book3d__pages {
  position: absolute;
  top: 2.4%;
  right: -1.8%;
  bottom: 2.4%;
  width: 5.4%;
  border-radius: 0 5px 5px 0;
  background: linear-gradient(
    90deg,
    var(--book-page-3),
    var(--book-page-2) 28%,
    var(--book-page) 64%,
    var(--book-page-2)
  );
  box-shadow:
    2px 2px 0 color-mix(in srgb, var(--book-page-3) 78%, transparent),
    4px 5px 0 color-mix(in srgb, var(--book-page-3) 58%, transparent),
    7px 12px 20px -8px rgba(0, 0, 0, 0.7);
  transform: translateZ(-0.3rem) rotateY(2deg);
  overflow: hidden;
}

.book3d__pages::before {
  content: "";
  position: absolute;
  inset: 0;
  background: repeating-linear-gradient(
    0deg,
    var(--book-page-line) 0 1px,
    transparent 1px 2px,
    color-mix(in srgb, var(--book-page) 45%, transparent) 2px 3px
  );
  opacity: 0.88;
}

.book3d__page {
  position: absolute;
  top: 0;
  bottom: 0;
  left: calc(var(--page-i) * 0.02rem);
  width: 1px;
  background: color-mix(in srgb, var(--book-page-2) 70%, transparent);
  opacity: 0.5;
}

.book3d__back {
  position: absolute;
  right: 1.4%;
  bottom: -1.4%;
  left: 2.2%;
  height: 3.4%;
  border-radius: 2px 2px var(--book-radius) var(--book-radius);
  background: linear-gradient(
    180deg,
    var(--book-page-2),
    var(--book-page-3) 58%,
    color-mix(in srgb, var(--book-page-3) 60%, #000)
  );
  box-shadow: 0 8px 16px -8px rgba(0, 0, 0, 0.7);
  transform: translateZ(-0.5rem);
}

/* ---------- 书脊 ---------- */

.book3d__spine {
  position: absolute;
  top: 2%;
  bottom: 2%;
  left: -2.1%;
  width: 7.4%;
  border-radius: var(--book-radius) 0 0 var(--book-radius);
  background:
    linear-gradient(
      90deg,
      color-mix(in srgb, var(--book-cloth-2) 82%, #000),
      var(--book-cloth-2) 28%,
      var(--book-cloth) 66%,
      color-mix(in srgb, var(--book-cloth-3) 74%, #000)
    ),
    var(--book-cloth-2);
  box-shadow:
    inset -2px 0 4px rgba(0, 0, 0, 0.52),
    inset 2px 0 3px rgba(255, 236, 196, 0.08),
    2px 0 6px -2px rgba(0, 0, 0, 0.55);
  transform: translateZ(-0.12rem) rotateY(-4deg);
  transform-origin: right center;
}

.book3d__spine::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: repeating-linear-gradient(
    90deg,
    rgba(255, 232, 184, 0.05) 0 1px,
    transparent 1px 4px
  );
  opacity: 0.7;
}

.book3d__band {
  position: absolute;
  right: -0.1rem;
  left: -0.1rem;
  height: 0.4rem;
  border-radius: 2px;
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--book-gold) 88%, #fff 4%),
    var(--book-gold) 52%,
    color-mix(in srgb, var(--book-gold) 58%, #000)
  );
  box-shadow:
    0 1px 2px rgba(0, 0, 0, 0.55),
    inset 0 1px 0 rgba(255, 246, 218, 0.36);
}

.book3d__band--top {
  top: 12%;
}

.book3d__band--bottom {
  bottom: 12%;
}

/* ---------- 封面 ---------- */

.book3d__cover {
  position: absolute;
  inset: 0;
  overflow: hidden;
  border-radius: var(--book-radius);
  background:
    radial-gradient(ellipse at 28% 18%, rgba(255, 226, 178, 0.16), transparent 46%),
    linear-gradient(
      148deg,
      var(--book-cloth-3) 0%,
      var(--book-cloth) 34%,
      var(--book-cloth-2) 78%,
      color-mix(in srgb, var(--book-cloth-2) 76%, #000) 100%
    );
  box-shadow:
    inset 0 0 0 1px rgba(255, 228, 180, 0.14),
    inset 0 0 34px rgba(0, 0, 0, 0.46),
    0 1px 0 rgba(255, 238, 198, 0.2),
    0 18px 30px -18px rgba(0, 0, 0, 0.9);
  transform: translateZ(0.36rem);
}

/* 布纹 */
.book3d__cloth {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background-image:
    repeating-linear-gradient(
      45deg,
      rgba(255, 236, 198, 0.04) 0 1px,
      transparent 1px 3px
    ),
    repeating-linear-gradient(
      -45deg,
      rgba(0, 0, 0, 0.1) 0 1px,
      transparent 1px 3px
    ),
    radial-gradient(ellipse at 50% 110%, rgba(0, 0, 0, 0.36), transparent 56%);
  opacity: 0.9;
  pointer-events: none;
}

/* 烫金框 */
.book3d__frame {
  position: absolute;
  inset: 5.6%;
  border: 1px solid var(--book-gold);
  border-radius: calc(var(--book-radius) - 3px);
  box-shadow:
    0 0 0 1px rgba(0, 0, 0, 0.32),
    inset 0 0 0 1px color-mix(in srgb, var(--book-gold) 26%, transparent),
    inset 0 0 14px rgba(0, 0, 0, 0.24);
  pointer-events: none;
}

.book3d__frame::before {
  content: "";
  position: absolute;
  inset: 4px;
  border: 1px solid color-mix(in srgb, var(--book-gold) 46%, transparent);
  border-radius: calc(var(--book-radius) - 7px);
}

.book3d__corner {
  position: absolute;
  width: 0.7rem;
  height: 0.7rem;
  border-color: color-mix(in srgb, var(--book-gold) 82%, transparent);
  border-style: solid;
}

.book3d__corner--tl {
  top: -1px;
  left: -1px;
  border-width: 2px 0 0 2px;
  border-top-left-radius: 2px;
}

.book3d__corner--tr {
  top: -1px;
  right: -1px;
  border-width: 2px 2px 0 0;
  border-top-right-radius: 2px;
}

.book3d__corner--bl {
  bottom: -1px;
  left: -1px;
  border-width: 0 0 2px 2px;
  border-bottom-left-radius: 2px;
}

.book3d__corner--br {
  right: -1px;
  bottom: -1px;
  border-width: 0 2px 2px 0;
  border-bottom-right-radius: 2px;
}

/* 竖排标题：单字一列，从上到下正序“法 官 手 册”。
   lines 数据本身就是 ['法','官','手','册']，这里只改排版方向，不反转数据。 */
.book3d__lines {
  position: absolute;
  top: 15.5%;
  right: 10%;
  bottom: 27%;
  left: 10%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: clamp(0.12rem, 0.5vw, 0.3rem);
  direction: ltr;
  pointer-events: none;
}

.book3d__line {
  display: block;
  max-height: 100%;
  color: var(--book-gold);
  font-family: var(--font-kai);
  font-size: clamp(0.86rem, 1.55vw, 1.16rem);
  font-weight: 700;
  letter-spacing: 0.14em;
  line-height: 1.22;
  text-align: center;
  text-shadow:
    0 1px 0 rgba(0, 0, 0, 0.5),
    0 0 10px rgba(255, 214, 140, 0.16);
  white-space: nowrap;
  writing-mode: vertical-rl;
  text-orientation: upright;
}

.book3d__line--lead {
  /* 四字同字号：不再单独放大“法”字，字号完全沿用 .book3d__line；
     颜色/字重/竖排保持不变。 */
  color: color-mix(in srgb, var(--book-gold) 92%, #fff 8%);
  letter-spacing: 0.2em;
  text-shadow:
    0 1px 0 rgba(0, 0, 0, 0.58),
    0 0 14px color-mix(in srgb, var(--book-gold) 22%, transparent);
}

/* 封面压印徽记 */
.book3d__emblem {
  position: absolute;
  bottom: 14.5%;
  left: 50%;
  display: grid;
  width: clamp(1.6rem, 3.4vw, 2.2rem);
  aspect-ratio: 1;
  place-items: center;
  border: 1px solid color-mix(in srgb, var(--book-gold) 74%, transparent);
  border-radius: 50%;
  box-shadow:
    0 0 0 3px rgba(0, 0, 0, 0.14),
    inset 0 0 0 3px color-mix(in srgb, var(--book-gold) 12%, transparent);
  transform: translateX(-50%);
}

.book3d__emblem::before,
.book3d__emblem::after {
  content: "";
  position: absolute;
  width: 0.16rem;
  height: 0.16rem;
  border-radius: 50%;
  background: var(--book-gold);
  opacity: 0.84;
}

.book3d__emblem::before {
  top: 0.18rem;
}

.book3d__emblem::after {
  bottom: 0.18rem;
}

.book3d__emblem-mark {
  display: grid;
  place-items: center;
  width: 54%;
  aspect-ratio: 1;
  border: 1px solid color-mix(in srgb, var(--book-gold) 62%, transparent);
  border-radius: 50%;
  color: color-mix(in srgb, var(--book-gold) 94%, #fff 6%);
  font-family: var(--font-kai);
  font-size: clamp(0.6rem, 1.2vw, 0.82rem);
  font-weight: 700;
  line-height: 1;
  text-shadow: 0 1px 0 rgba(0, 0, 0, 0.5);
}

.book3d__tap {
  position: absolute;
  right: 0;
  bottom: 8.2%;
  left: 0;
  color: color-mix(in srgb, var(--book-page) 86%, transparent);
  font-family: var(--font-mono);
  font-size: clamp(0.58rem, 0.9vw, 0.68rem);
  letter-spacing: 0.26em;
  line-height: 1.4;
  text-align: center;
  text-indent: 0.26em;
  opacity: 0.82;
  transition:
    color var(--duration-fast) var(--ease-out),
    opacity var(--duration-fast) var(--ease-out);
}

/* ---------- 交互 ---------- */

@media (hover: hover) and (pointer: fine) {
  html[data-motion="full"] .book3d__button:hover .book3d__book {
    transform: rotateY(-12deg) rotateX(3.5deg) translateY(-5px);
  }

  html[data-motion="full"] .book3d__button:hover .book3d__shadow {
    opacity: 0.92;
    transform: rotate(-1.5deg) scale(1.04);
  }

  html[data-motion="full"] .book3d__button:hover .book3d__tap {
    color: var(--book-gold);
    opacity: 1;
  }

  html[data-motion="full"] .book3d__button:hover .book3d__pages {
    box-shadow:
      3px 3px 0 color-mix(in srgb, var(--book-page-3) 74%, transparent),
      5px 6px 0 color-mix(in srgb, var(--book-page-3) 52%, transparent),
      8px 13px 22px -8px rgba(0, 0, 0, 0.68);
  }
}

.book3d__button:active .book3d__book {
  transform: rotateY(-3deg) rotateX(1deg) translateY(3px) scale(0.993);
  transition-duration: var(--duration-fast);
}

html[data-motion="full"] .book3d__button:active .book3d__book {
  transform: rotateY(-3deg) rotateX(1deg) translateY(3px) scale(0.993);
  transition-duration: var(--duration-fast);
}

.book3d__button:active .book3d__shadow {
  opacity: 1;
  transform: rotate(-1.5deg) scale(0.96);
}

.book3d.is-opening .book3d__cover {
  animation: book-cover-lift 0.62s var(--ease-out);
}

html[data-motion="full"] .book3d.is-opening .book3d__book {
  transform: rotateY(-13deg) rotateX(4deg) translateY(-3px);
}

.book3d.is-done .book3d__book {
  transform: rotateY(-1.5deg) rotateX(0deg) translateY(2px);
}

.book3d.is-done .book3d__shadow {
  opacity: 0.8;
  transform: translateY(2px) scale(0.94);
}

.book3d.is-done .book3d__tap {
  color: var(--book-gold);
  opacity: 0.92;
}

.book3d.is-done .book3d__cover {
  box-shadow:
    inset 0 0 0 1px rgba(255, 228, 180, 0.12),
    inset 0 0 40px rgba(0, 0, 0, 0.5),
    0 10px 20px -16px rgba(0, 0, 0, 0.9);
}

@keyframes book-cover-lift {
  0% {
    transform: translateZ(0.36rem) rotateY(0deg);
  }

  38% {
    transform: translateZ(0.55rem) rotateY(-4deg);
  }

  100% {
    transform: translateZ(0.36rem) rotateY(0deg);
  }
}

/* ---------- 静态 / 减弱 ---------- */

.book3d.is-static .book3d__book,
.book3d.is-static .book3d__button:hover .book3d__book,
.book3d.is-static .book3d__button:active .book3d__book {
  transform: rotateY(-7deg) rotateX(1.5deg);
}

.book3d.is-static .book3d__cover,
.book3d.is-static .book3d__tap {
  animation: none;
}

.book3d.is-static .book3d__button {
  cursor: pointer;
}

.book3d.is-done.is-static .book3d__book {
  transform: rotateY(-1deg) rotateX(0);
}

@media (max-width: 560px) {
  .book3d {
    --book-width: min(62vw, 14.5rem);
  }

  .book3d__button {
    padding: 0.7rem 0.9rem 1.3rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .book3d__book,
  .book3d__shadow,
  .book3d__tap {
    transition: none;
  }

  .book3d .book3d__button:hover .book3d__book,
  .book3d .book3d__button:active .book3d__book {
    transform: rotateY(-7deg) rotateX(1.5deg);
  }

  .book3d.is-opening .book3d__cover {
    animation: none;
  }
}
</style>
