<script setup>
/**
 * WordcloudEvidence —— 证物 2-1 的红果端 / 抖音端词频图。
 *
 * 两张图均为原图等比缩放（2480 × 2000），整幅呈现、不裁切、不重绘；
 * 上下通栏单列：纸卡内容宽约 71rem，若桌面并排，单张只剩 ~500px，
 * 密集的题材标签会小到不可读，因此桌面与移动端同构，用满整行宽度。
 * 「查看原图」在新标签打开 WebP 原文件，方便小屏放大查看细节。
 *
 * 互动层：在图片上叠加透明热区（坐标存 pleasure.js，单位为图片百分比）。
 * hover / focus 时只把该热区放大 1.1 倍，并用同一张原图做局部裁切显示，
 * 整张图不缩放、不移动，也不影响其它热区。
 */
import { computed, ref } from 'vue'

defineProps({
  images: {
    type: Array,
    default: () => [],
  },
})

const SPOT_ZOOM = '1.1'

/** 当前激活的热区；同一时刻只允许一个。 */
const activeKey = ref('')
const activeLabel = ref('')
const activeImage = ref('')

const hasActive = computed(() => Boolean(activeKey.value))

function imageKey(image, index) {
  return image.id || `wordcloud-${index}`
}

function spotKey(image, index, spotIndex) {
  return `${imageKey(image, index)}:${spotIndex}`
}

function isActive(image, index, spotIndex) {
  return activeKey.value === spotKey(image, index, spotIndex)
}

function activate(image, index, spotIndex, label) {
  activeKey.value = spotKey(image, index, spotIndex)
  activeLabel.value = label
  activeImage.value = imageKey(image, index)
}

function deactivate(image, index, spotIndex) {
  if (!isActive(image, index, spotIndex)) return
  activeKey.value = ''
  activeLabel.value = ''
  activeImage.value = ''
}

/**
 * 把百分比热区换算成局部「放大镜」的背景定位。
 *
 * 热区本身是原图的 1:1 裁切（background-size 让原图撑满整幅图片宽度），
 * 激活时再对热区做 scale(1.1)，于是只放大这一块，整图保持原样。
 */
function spotStyle(hotspot) {
  const rawX = Number(hotspot?.x)
  const rawY = Number(hotspot?.y)
  const rawW = Number(hotspot?.w)
  const rawH = Number(hotspot?.h)
  const x = Number.isFinite(rawX) ? Math.min(Math.max(rawX, 0), 99) : 0
  const y = Number.isFinite(rawY) ? Math.min(Math.max(rawY, 0), 99) : 0
  const w = Number.isFinite(rawW) ? Math.min(Math.max(rawW, 0.4), 100 - x) : 1
  const h = Number.isFinite(rawH) ? Math.min(Math.max(rawH, 0.4), 100 - y) : 1

  // 1:1 对齐原图时，热区左上角对应原图的 x% / y%。
  const bgX = (x / (100 - w)) * 100
  const bgY = (y / (100 - h)) * 100

  // 用原图像素比判断热区形状：接近正方（气泡）用圆形，词块用圆角矩形。
  const pixelRatio = (w * 24.8) / (h * 20)
  const radius = pixelRatio > 0.72 && pixelRatio < 1.38 ? '50%' : '0.42rem'

  return {
    left: `${x}%`,
    top: `${y}%`,
    width: `${w}%`,
    height: `${h}%`,
    '--spot-bg-size': `${(10000 / w).toFixed(2)}% auto`,
    '--spot-bg-x': `${bgX.toFixed(3)}%`,
    '--spot-bg-y': `${bgY.toFixed(3)}%`,
    '--spot-radius': radius,
  }
}
</script>

<template>
  <div v-if="images.length" class="wordcloud">
    <figure
      v-for="(image, index) in images"
      :key="image.id || index"
      class="wordcloud__item"
    >
      <figcaption class="wordcloud__head">
        <span class="wordcloud__tag">{{ image.label }}</span>
        <a
          class="wordcloud__open"
          :href="image.src"
          target="_blank"
          rel="noopener noreferrer"
          :title="`在新标签页打开 ${image.label} 2480 × 2000 原图`"
          :aria-label="`查看${image.label}词频图原图`"
        >
          查看原图<span class="wordcloud__open-mark" aria-hidden="true">↗</span>
        </a>
      </figcaption>

      <div class="wordcloud__frame">
        <div
          class="wordcloud__stage"
          :style="{
            '--wordcloud-src': `url(${image.src})`,
            '--spot-zoom': SPOT_ZOOM,
          }"
        >
          <img
            class="wordcloud__img"
            :src="image.src"
            :alt="image.alt"
            :width="image.width"
            :height="image.height"
            loading="eager"
            decoding="async"
          />

          <div
            v-for="(hotspot, spotIndex) in image.hotspots || []"
            :key="`${image.id || index}-${spotIndex}`"
            class="wordcloud__spot"
            :class="{ 'is-active': isActive(image, index, spotIndex) }"
            :style="spotStyle(hotspot)"
          >
            <button
              type="button"
              class="wordcloud__hotspot"
              :aria-label="`${image.label}词频图词条：${hotspot.label}`"
              @mouseenter="activate(image, index, spotIndex, hotspot.label)"
              @mouseleave="deactivate(image, index, spotIndex)"
              @focus="activate(image, index, spotIndex, hotspot.label)"
              @blur="deactivate(image, index, spotIndex)"
            >
              <span class="wordcloud__lens" aria-hidden="true"></span>
            </button>
            <span class="wordcloud__glow" aria-hidden="true"></span>
          </div>
        </div>
      </div>

      <p
        v-if="(image.hotspots || []).length"
        class="wordcloud__readout"
        aria-hidden="true"
      >
        <span class="wordcloud__readout-dot" aria-hidden="true"></span>
        <template v-if="hasActive && activeImage === imageKey(image, index)">
          <span class="wordcloud__readout-word">{{ activeLabel }}</span>
          <span class="wordcloud__readout-platform">{{ image.label }}词频</span>
        </template>
        <span v-else class="wordcloud__readout-hint">
          悬停或 Tab 聚焦词条，查看题材
        </span>
        <span class="wordcloud__readout-count">
          {{ (image.hotspots || []).length }} 个可交互词条
        </span>
      </p>
    </figure>
  </div>
</template>

<style scoped>
.wordcloud {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: clamp(1rem, 2.2vw, 1.5rem);
  min-width: 0;
  margin-top: clamp(1rem, 2.2vw, 1.45rem);
}

.wordcloud__item {
  min-width: 0;
  margin: 0;
}

.wordcloud__head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.4rem 0.85rem;
  margin-bottom: 0.55rem;
}

.wordcloud__tag {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.22rem 0.7rem;
  border: 1px solid color-mix(in srgb, var(--gold) 42%, var(--line));
  border-radius: var(--radius-pill);
  background: color-mix(in srgb, var(--paper-2) 70%, transparent);
  color: color-mix(in srgb, var(--gold) 78%, var(--ink));
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.14em;
  line-height: 1.7;
}

.wordcloud__tag::before {
  content: "";
  flex: 0 0 auto;
  width: 0.4rem;
  height: 0.4rem;
  background: var(--gold);
  transform: rotate(45deg);
}

.wordcloud__open {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  color: var(--ink-dim);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.06em;
  line-height: 1.6;
  text-decoration: none;
  text-underline-offset: 0.25em;
  transition: color var(--duration-base) var(--ease-out);
}

.wordcloud__open-mark {
  font-size: 0.9em;
  line-height: 1;
}

.wordcloud__open:hover {
  color: var(--gold);
  text-decoration: underline;
}

.wordcloud__open:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 3px;
}

/* 暗底图装进旧纸卡：留一圈卡纸边，不加遮罩、不裁切画面。 */
.wordcloud__frame {
  padding: clamp(0.28rem, 0.65vw, 0.45rem);
  border: 1px solid color-mix(in srgb, var(--gold) 30%, var(--line));
  border-radius: var(--radius-card);
  background:
    linear-gradient(
      158deg,
      color-mix(in srgb, var(--paper-2) 92%, #000) 0%,
      var(--paper) 74%
    );
  box-shadow:
    var(--shadow-1),
    inset 0 1px 0 color-mix(in srgb, var(--paper) 46%, transparent);
  overflow: hidden;
}

.wordcloud__img {
  display: block;
  width: 100%;
  max-width: 100%;
  height: auto;
  border-radius: calc(var(--radius-card) - 0.35rem);
  background: #070504;
}

/* 图片与热区共用的定位舞台：热区的百分比坐标以图片实际显示区域为准。 */
.wordcloud__stage {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  border-radius: calc(var(--radius-card) - 0.35rem);
  background: #070504;
}

.wordcloud__spot {
  position: absolute;
  z-index: 1;
  pointer-events: none;
  border-radius: var(--spot-radius, 50%);
}

.wordcloud__spot.is-active {
  z-index: 6;
}

/* 透明热区：整块都可 hover / focus，形状随气泡或词块变化。 */
.wordcloud__hotspot {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: inherit;
  background: transparent;
  color: transparent;
  font: inherit;
  cursor: zoom-in;
  pointer-events: auto;
  clip-path: inset(0 round var(--spot-radius, 50%));
  -webkit-tap-highlight-color: transparent;
  transition: transform 200ms var(--ease-out);
}

/* 只放大热区自身，整图与布局都不动。 */
.wordcloud__spot.is-active .wordcloud__hotspot {
  transform: scale(var(--spot-zoom, 1.1));
}

.wordcloud__hotspot:focus {
  outline: none;
}

/* 局部裁切放大镜：原图同一处的 1:1 裁片，随热区一起 scale。 */
.wordcloud__lens {
  position: absolute;
  inset: 0;
  display: block;
  border-radius: inherit;
  background-color: #070504;
  background-image: var(--wordcloud-src);
  background-repeat: no-repeat;
  background-size: var(--spot-bg-size);
  background-position: var(--spot-bg-x) var(--spot-bg-y);
  box-shadow:
    inset 0 0 0 2px color-mix(in srgb, var(--gold) 88%, #fff2c4),
    inset 0 0 20px 2px color-mix(in srgb, var(--gold) 26%, transparent);
  opacity: 0;
  transition: opacity 180ms var(--ease-out);
}

.wordcloud__spot.is-active .wordcloud__lens {
  opacity: 1;
}

/* 柔和金色外圈光晕，放在热区外侧；不接收指针事件。 */
.wordcloud__glow {
  position: absolute;
  inset: 0;
  display: block;
  border-radius: inherit;
  box-shadow:
    0 0 0 1px color-mix(in srgb, var(--gold) 82%, transparent),
    0 0 20px 5px color-mix(in srgb, var(--gold) 30%, transparent);
  opacity: 0;
  pointer-events: none;
  transition:
    opacity 180ms var(--ease-out),
    transform 200ms var(--ease-out);
}

.wordcloud__spot.is-active .wordcloud__glow {
  opacity: 1;
  transform: scale(var(--spot-zoom, 1.1));
}

/* 图下读数条：鼠标 / 键盘查看时给出词名，不遮住任何热区。 */
.wordcloud__readout {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.15rem 0.5rem;
  min-height: 1.8em;
  margin: 0.55rem 0 0;
  color: var(--ink-dim);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.04em;
  line-height: 1.65;
}

.wordcloud__readout-dot {
  flex: 0 0 auto;
  width: 0.38rem;
  height: 0.38rem;
  align-self: center;
  background: var(--gold);
  transform: rotate(45deg);
}

.wordcloud__readout-word {
  color: color-mix(in srgb, var(--gold) 78%, var(--ink));
  font-family: var(--font-sans);
  font-size: var(--text-sm);
  font-weight: 600;
  letter-spacing: 0.08em;
}

.wordcloud__readout-platform {
  color: color-mix(in srgb, var(--ink-dim) 72%, transparent);
  font-size: var(--text-xs);
}

.wordcloud__readout-hint {
  color: color-mix(in srgb, var(--ink-dim) 78%, transparent);
}

.wordcloud__readout-count {
  margin-left: auto;
  color: color-mix(in srgb, var(--ink-dim) 62%, transparent);
  font-size: 0.625rem;
  letter-spacing: 0.08em;
}

@media (hover: hover) and (pointer: fine) {
  .wordcloud__frame:hover {
    border-color: color-mix(in srgb, var(--gold) 52%, var(--line));
  }
}

/* 触屏隐藏热区，避免点按时误触；小屏仍可点「查看原图」看细节。 */
@media (hover: none), (pointer: coarse) {
  .wordcloud__spot {
    display: none;
  }

  .wordcloud__readout {
    display: none;
  }
}

@media (max-width: 640px) {
  .wordcloud {
    gap: 0.9rem;
    margin-top: 0.95rem;
  }

  .wordcloud__head {
    margin-bottom: 0.45rem;
  }

  .wordcloud__readout {
    min-height: 1.6em;
    margin-top: 0.45rem;
    font-size: 0.625rem;
  }

  .wordcloud__readout-word {
    font-size: var(--text-xs);
  }

  .wordcloud__readout-count {
    font-size: 0.5625rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .wordcloud__open,
  .wordcloud__hotspot,
  .wordcloud__lens,
  .wordcloud__glow {
    transition: none;
  }
}
</style>
