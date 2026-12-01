<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { gsap } from 'gsap'
import { hero, site } from '@/data/site.js'
import { useReducedMotion } from '@/composables/useReducedMotion.js'

/**
 * HeroSection —— 幕式舞台内的“卷宗封面”。
 *
 * - 场景模式由 SceneStage 提供 100dvh 滚动容器，这里不再创建 pin / ScrollTrigger，
 *   也不再监听 cover:entered —— 幕一挂载就自己播放入场；
 * - 入场时间线只作用于 .hero__inner 外框，与 SceneStage 对子元素的 stagger 叠加，
 *   不抢舞台壳的目标节点；
 * - reduced / static：不做预隐藏，封面静态完整可见；
 * - 底部预留 SceneStage 的 --scene-footer-space，页脚由 A 的 SceneFooter 统一提供，
 *   这里不再放“进入案件导览”等重复按钮。
 */

const rootRef = ref(null)
const { isReducedMotion } = useReducedMotion()

let introTween = null
let introFallback = 0

function isSceneMode() {
  if (typeof document === 'undefined') return false
  return document.documentElement.getAttribute('data-scene-mode') === '1'
}

function clearIntro() {
  if (introFallback) {
    window.clearTimeout(introFallback)
    introFallback = 0
  }
  if (introTween) {
    introTween.kill()
    introTween = null
  }
}

function playIntro() {
  if (!isSceneMode() || isReducedMotion.value) return
  if (typeof document === 'undefined') return
  if (document.documentElement.getAttribute('data-gsap') === 'off') return

  const inner = rootRef.value?.querySelector('.hero__inner')
  if (!inner) return

  clearIntro()

  try {
    introTween = gsap.fromTo(
      inner,
      { autoAlpha: 0, y: 16 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.7,
        ease: 'power3.out',
        delay: 0.04,
        clearProps: 'opacity,visibility,transform',
        onComplete: () => {
          introTween = null
        },
      },
    )

    // GSAP 被中断或抛错时，封面必须回到可见终态。
    introFallback = window.setTimeout(() => {
      introFallback = 0
      if (!introTween) return
      introTween.kill()
      introTween = null
      gsap.set(inner, { clearProps: 'opacity,visibility,transform' })
    }, 1500)
  } catch (error) {
    gsap.set(inner, { clearProps: 'opacity,visibility,transform' })
  }
}

onMounted(playIntro)
onBeforeUnmount(clearIntro)
</script>

<template>
  <header id="hero" ref="rootRef" class="hero" aria-labelledby="hero-title">
    <div class="hero__inner">
      <p class="hero__stamp">{{ hero.stamp }}</p>
      <p class="hero__kicker" data-hero-el>{{ hero.kicker }}</p>

      <h1 id="hero-title" class="hero__title" data-hero-el>
        {{ hero.titleLead }}<br /><em>{{ hero.titleEm }}</em>
      </h1>

      <p class="hero__sub" data-hero-el>
        最近，我们接到多起案件。<br class="hero__br" />“我的脸被莫名其妙用到AI短剧了，这个能立案吗？”<br class="hero__br" />“我小说的情节跟这个短剧一模一样，这个能立案吗？”<br class="hero__br" />……<br class="hero__br" /><span class="hero__one-line">在这里，你将扮演一名法官，从调查AI短剧此起彼伏的隐形侵权，再到见证狂飙的产能，<span class="hero__keep">环环相扣</span>。</span>
      </p>

      <div class="hero__stance" data-hero-el>
        <span class="hero__stance-tag">{{ hero.stanceTag }}</span>
        <p>
          AI降低了创作成本，让短剧市场更加蓬勃。<b>但在AI短剧生产的过程中，他人面部、声音，原创故事都被融进这条制造线。技术本身无罪，但用这项技术去产出侵权内容，就不能被轻易豁免。</b>
        </p>
      </div>

      <p class="hero__meta" data-hero-el>{{ site.dataDate }}</p>
    </div>
  </header>
</template>

<style scoped>
.hero {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100svh;
  padding:
    clamp(4.5rem, 10vh, 8rem)
    clamp(1.25rem, 3vw, 3rem)
    clamp(4.5rem, 9vh, 7rem);
  text-align: center;
  background:
    radial-gradient(ellipse 62% 42% at 50% 0%, var(--accent-soft), transparent 68%),
    radial-gradient(ellipse 52% 36% at 50% 100%, var(--alert-soft), transparent 72%),
    repeating-linear-gradient(
      0deg,
      transparent 0 3rem,
      color-mix(in srgb, var(--line) 30%, transparent) 3rem calc(3rem + 1px)
    );
}

.hero::before,
.hero::after {
  content: "";
  position: absolute;
  width: clamp(1.6rem, 4vw, 2.8rem);
  height: clamp(1.6rem, 4vw, 2.8rem);
  opacity: 0.48;
  pointer-events: none;
}

.hero::before {
  top: clamp(1rem, 3vh, 2rem);
  left: clamp(1rem, 3vw, 2.5rem);
  border-top: 1px solid var(--gold);
  border-left: 1px solid var(--gold);
}

.hero::after {
  right: clamp(1rem, 3vw, 2.5rem);
  bottom: clamp(1rem, 3vh, 2rem);
  border-right: 1px solid var(--gold);
  border-bottom: 1px solid var(--gold);
}

/* 卷宗封面面板：大圆角、旧纸、内嵌烫金细框 */
.hero__inner {
  position: relative;
  z-index: 1;
  display: flex;
  width: min(100%, 72rem);
  flex-direction: column;
  align-items: center;
  padding: clamp(1.5rem, 4vw, 3.1rem) clamp(1.1rem, 4vw, 3.2rem);
  border: 1px solid color-mix(in srgb, var(--line) 92%, transparent);
  border-radius: var(--radius-xl);
  background:
    radial-gradient(ellipse 66% 42% at 50% -12%, var(--lamp-a), transparent 68%),
    linear-gradient(
      168deg,
      color-mix(in srgb, var(--paper-2) 78%, transparent),
      color-mix(in srgb, var(--paper) 46%, transparent)
    );
  box-shadow:
    var(--shadow-2),
    inset 0 1px 0 color-mix(in srgb, var(--ink) 7%, transparent);
  isolation: isolate;
}

.hero__inner::before {
  content: "";
  position: absolute;
  inset: 0.55rem;
  border: 1px solid color-mix(in srgb, var(--gold) 18%, transparent);
  border-radius: calc(var(--radius-xl) - 8px);
  pointer-events: none;
}

.hero__stamp {
  display: inline-block;
  max-width: 100%;
  margin-bottom: clamp(1.3rem, 3vh, 2.1rem);
  padding: 0.32rem 0.95rem;
  border: var(--border-strong) solid var(--alert);
  border-radius: var(--radius-sm);
  color: var(--alert);
  font-family: var(--font-mono);
  font-size: clamp(0.6rem, 1vw, 0.72rem);
  font-weight: 600;
  letter-spacing: 0.18em;
  line-height: 1.6;
  text-align: center;
  overflow-wrap: anywhere;
  transform: rotate(-2.4deg);
  box-shadow: inset 0 0 18px var(--alert-soft);
}

.hero__kicker {
  margin-bottom: clamp(1rem, 2.4vh, 1.6rem);
  padding-left: 0.5em;
  color: var(--accent);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.5em;
  line-height: 1.6;
}

.hero__title {
  max-width: 100%;
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: clamp(2.4rem, 4.1vw, 4rem);
  font-weight: 600;
  line-height: 1.22;
  letter-spacing: 0.015em;
  text-wrap: balance;
}

.hero__title em {
  color: var(--alert);
  font-style: normal;
}

.hero__sub {
  max-width: 52rem;
  margin-top: clamp(1.3rem, 3vh, 2rem);
  color: var(--ink-dim);
  font-size: clamp(0.94rem, 1.5vw, 1.08rem);
  line-height: 1.95;
}

.hero__sub b {
  color: var(--ink);
}

.hero__keep {
  white-space: nowrap;
}

.hero__one-line {
  display: inline-block;
  font-size: clamp(0.9rem, 1.5vw, 1.02rem);
  white-space: nowrap;
}

.hero__chain {
  color: var(--accent);
  letter-spacing: 0.04em;
}

.hero__chain span {
  white-space: nowrap;
}

.hero__stance {
  width: min(100%, 47rem);
  margin-top: clamp(1.5rem, 3.4vh, 2.5rem);
  padding: 0.95rem 1.25rem;
  border: 1px solid color-mix(in srgb, var(--alert) 38%, var(--line));
  border-left: 3px solid var(--alert);
  border-radius: var(--radius-md);
  background: var(--alert-soft);
  color: var(--ink-dim);
  font-size: clamp(0.88rem, 1.4vw, 1rem);
  line-height: 1.9;
  text-align: left;
}

.hero__stance-tag {
  display: inline-block;
  width: fit-content;
  margin-bottom: 0.45rem;
  padding: 0.08rem 0.55rem;
  border-radius: var(--radius-tag);
  background: var(--alert);
  color: var(--selection-ink);
  font-family: var(--font-mono);
  font-size: 0.6rem;
  font-weight: 600;
  letter-spacing: 0.16em;
  line-height: 1.7;
}

.hero__stance b {
  color: var(--ink);
}

.hero__meta {
  margin-top: clamp(1.4rem, 3.2vh, 2.2rem);
  color: var(--ink-dim);
  font-family: var(--font-mono);
  font-size: clamp(0.62rem, 1vw, 0.74rem);
  letter-spacing: 0.18em;
  line-height: 1.6;
}

/* 幕式舞台：hero 与底部证据托盘共处一屏，不让封面压到页脚按钮下面。
   舞台本身已有琥珀灯晕/纸纹，封面不再叠第二层背景，避免在页脚上方出现接缝。 */
html[data-scene-mode="1"] .hero {
  min-height: calc(100svh - var(--scene-footer-space, 8rem));
  padding-bottom: clamp(2rem, 5vh, 3.2rem);
  background: none;
}

@media (max-width: 899px) {
  .hero {
    min-height: calc(100svh - var(--mobile-bar-height));
    padding-top: clamp(3.5rem, 8vh, 5.5rem);
    padding-bottom: clamp(4rem, 8vh, 6rem);
    scroll-margin-top: calc(var(--mobile-bar-height) + env(safe-area-inset-top));
  }
}

@media (max-width: 720px) {
  .hero__br {
    display: none;
  }

  .hero__one-line {
    display: inline;
    white-space: normal;
  }

  .hero__inner {
    padding: 1.25rem 1rem 1.4rem;
    border-radius: var(--radius-lg);
  }

  .hero__inner::before {
    inset: 0.4rem;
    border-radius: calc(var(--radius-lg) - 6px);
  }

  .hero__title {
    max-width: 100%;
    font-size: clamp(2rem, 9vw, 2.75rem);
    line-height: 1.3;
  }

  .hero__stamp {
    letter-spacing: 0.12em;
  }

  .hero__kicker {
    letter-spacing: 0.34em;
  }

  .hero__sub {
    font-size: 0.94rem;
    line-height: 1.9;
  }

  .hero__stance {
    padding: 0.8rem 0.9rem;
  }
}

@media (max-height: 760px) and (min-width: 900px) {
  .hero {
    padding-top: 4.5rem;
    padding-bottom: 4rem;
  }

  .hero__stamp {
    margin-bottom: 1rem;
  }

  .hero__kicker {
    margin-bottom: 0.8rem;
  }

  .hero__sub {
    margin-top: 1rem;
  }

  .hero__stance {
    margin-top: 1.2rem;
  }

  .hero__meta {
    margin-top: 1rem;
  }
}

/* GSAP / setup 失败时，封面必须完整可见。 */
html[data-gsap="off"] [data-hero-el],
html[data-motion="reduced"] [data-hero-el],
html[data-motion="static"] [data-hero-el] {
  opacity: 1 !important;
  visibility: visible !important;
  transform: none !important;
}
</style>
