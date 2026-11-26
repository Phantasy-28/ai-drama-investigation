<script setup>
import { ref } from 'vue'
import { hero, site } from '@/data/site.js'
import { useActReveal } from '@/composables/useActReveal.js'

/**
 * HeroSection —— 卷宗封面。
 * 原文标题 / 案由 / 副题 / 立场 / 数据日期 / 滚动提示；
 * 桌面端 pin 约 1 屏（4 个关键 pin 之一），移动端 / reduced / static 不 pin。
 */
const rootRef = ref(null)

useActReveal(rootRef, ({ gsap, mm, registerCleanup }) => {
  const alreadyEntered =
    typeof document !== 'undefined' &&
    document.documentElement.dataset.coverEntered === '1'

  let introPlayed = false
  let introContext = null
  let onCoverEntered = null

  function playIntro() {
    if (introPlayed) return
    introPlayed = true

    introContext = gsap.context(() => {
      const intro = gsap.timeline({ defaults: { ease: 'power3.out', duration: 0.85 } })
      intro.to('[data-hero-el]', {
        y: 0,
        autoAlpha: 1,
        duration: 0.85,
        stagger: 0.08,
        clearProps: 'all',
      })
    }, rootRef.value)
  }

  if (alreadyEntered) {
    introPlayed = true
  } else {
    // 开屏还在时先把封面藏好，退场瞬间再揭示，避免先闪一帧最终态。
    gsap.set('[data-hero-el]', { y: 24, autoAlpha: 0 })

    if (typeof window !== 'undefined') {
      onCoverEntered = () => playIntro()
      window.addEventListener('cover:entered', onCoverEntered, { once: true })

      registerCleanup(() => {
        if (onCoverEntered) window.removeEventListener('cover:entered', onCoverEntered)
        if (introContext) introContext.revert()
      })
    } else {
      playIntro()
    }
  }

  mm.add(
    '(min-width: 900px) and (prefers-reduced-motion: no-preference) and (pointer: fine)',
    () => {
      const pinTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: rootRef.value,
          start: 'top top',
          end: '+=100%',
          pin: true,
          pinSpacing: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          scrub: 0.5,
        },
      })

      pinTimeline.to('.hero__inner', { y: -22, ease: 'none', duration: 1 }, 0)

      return () => {
        if (pinTimeline.scrollTrigger) pinTimeline.scrollTrigger.kill()
        pinTimeline.kill()
      }
    },
  )
})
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
        一张素人肖像的年授权价低至百元，一条明星声线的克隆价是 <b>1.98 元</b>——<br class="hero__br" />我们顺着举报立案四条线索，一环查一环。<br class="hero__br" /><span class="hero__chain"><span>隐形的侵权</span> → <span>复制的爽感</span> → <span>被挤压的创作者</span> → <span>狂飙的产能</span></span><br class="hero__br" />每一环都会牵出下一环，查完最后一环，我们写下结案陈词。
      </p>

      <div class="hero__stance" data-hero-el>
        <span class="hero__stance-tag">{{ hero.stanceTag }}</span>
        <p>
          AI 将创作成本降至千分之一，技术本身无罪。<b>真正的问题，是有人盗用他人面部、声音，挪用原创故事，用这项技术去产出侵权内容。</b>
        </p>
      </div>

      <p class="hero__meta" data-hero-el>{{ site.dataDate }}</p>
    </div>

    <p class="hero__hint" aria-hidden="true">▼</p>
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

.hero__inner {
  position: relative;
  z-index: 1;
  display: flex;
  width: min(100%, 72rem);
  flex-direction: column;
  align-items: center;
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
  max-width: 46rem;
  margin-top: clamp(1.3rem, 3vh, 2rem);
  color: var(--ink-dim);
  font-size: clamp(0.94rem, 1.5vw, 1.08rem);
  line-height: 1.95;
}

.hero__sub b {
  color: var(--ink);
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
  border-radius: var(--radius-sm);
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
  border-radius: var(--radius-sm);
  background: var(--alert);
  color: #f7f1e3;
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

.hero__hint {
  position: absolute;
  bottom: clamp(1.1rem, 3vh, 2rem);
  left: 50%;
  color: var(--accent);
  font-family: var(--font-mono);
  font-size: 1rem;
  line-height: 1;
  transform: translateX(-50%);
  animation: hero-hint 1.8s infinite;
}

@keyframes hero-hint {
  50% {
    opacity: 0.38;
    transform: translate(-50%, 0.5rem);
  }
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

  .hero__hint {
    bottom: 1.2rem;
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

@media (prefers-reduced-motion: reduce) {
  .hero__hint {
    animation: none;
  }
}

/* GSAP 或 setup 失败时，封面必须完整可见（与 motion.css 的 .reveal 兜底同义）。 */
html[data-gsap="off"] [data-hero-el],
html[data-motion="reduced"] [data-hero-el],
html[data-motion="static"] [data-hero-el] {
  opacity: 1 !important;
  visibility: visible !important;
  transform: none !important;
}
</style>
