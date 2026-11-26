<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import SectionHead from '@/components/ui/SectionHead.vue'
import LockStamp from '@/components/ui/LockStamp.vue'
import PinBar from '@/components/layout/PinBar.vue'
import ChaseTimeline from './ChaseTimeline.vue'
import FlipEvidenceCards from './FlipEvidenceCards.vue'
import { sanitizeRich } from './richText.js'
import {
  EVIDENCE_51,
  EVIDENCE_52,
  INTRO,
  META,
  PINBAR,
} from '@/data/chapters/boundary.js'
import { useActReveal } from '@/composables/useActReveal.js'
import { useReducedMotion } from '@/composables/useReducedMotion.js'
import { isChapterUnlocked } from '@/stores/progress.js'

/**
 * 06 边界与归途 · 在狂奔中锚定方向
 *
 * 结构：H2 / lead → intro → 证物 5-1 规则追赶图（CHASE）→ 证物 5-2 三张翻转卡
 *       → boundary 组 pinbar（全站最后一个证据组，之后是拼板）。
 *
 * 门闩：沿用 CHAPTER_GATES（capacity 钉上后解锁）；reduced / static 直接展开。
 * 入场：useActReveal 只播一次 stagger，无 pin、无 scrub；解锁后重新启动本幕。
 */

const root = ref(null)
const { isReducedMotion } = useReducedMotion()

const unlocked = computed(
  () => isReducedMotion.value || isChapterUnlocked('boundary'),
)

const introHtml = computed(() => sanitizeRich(INTRO.html))

const { start, stop } = useActReveal(root, ({ gsap, root: scope }) => {
  if (!scope) return undefined
  const items = Array.from(scope.querySelectorAll('.reveal'))
  if (!items.length) return undefined

  gsap.set(items, { opacity: 0, y: 26 })

  gsap
    .timeline({
      defaults: { duration: 0.85, ease: 'power3.out' },
      scrollTrigger: {
        trigger: scope,
        start: 'top 80%',
        once: true,
      },
    })
    .to(items, {
      opacity: 1,
      y: 0,
      stagger: 0.08,
      clearProps: 'opacity,transform',
    })

  return undefined
})

// 章节门闩在 capacity 钉上后才渲染正文；解锁后重启本幕的 GSAP 场景。
watch(
  unlocked,
  async (value) => {
    if (!value) {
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
    id="boundary"
    ref="root"
    class="chapter boundary"
    :class="{ 'is-locked': !unlocked }"
    aria-labelledby="boundary-title"
    data-chapter="boundary"
  >
    <SectionHead
      heading-id="boundary-title"
      :no="META.chapter"
      :kicker="META.eyebrow"
      :title="META.title"
      :lead="META.leadText"
    />

    <div v-if="unlocked" class="chapter-body boundary__body">
      <!-- eslint-disable-next-line vue/no-v-html -->
      <p class="boundary__intro reveal" v-html="introHtml"></p>

      <ChaseTimeline :chase="EVIDENCE_51.chase" class="reveal" />

      <FlipEvidenceCards :evidence="EVIDENCE_52" class="reveal" />

      <PinBar
        group="boundary"
        :evidence-label="PINBAR.value"
        class="reveal"
      />
    </div>

    <div v-else class="chapter-seal">
      <LockStamp />
    </div>
  </section>
</template>

<style scoped>
.boundary {
  min-width: 0;
}

.boundary__body {
  display: grid;
  gap: clamp(2.1rem, 4.2vw, 3.4rem);
  min-width: 0;
}

/* 覆盖 layout.css 的 .chapter-body > * + *，间距统一交给 grid gap */
.boundary__body > * {
  margin-top: 0;
}

.boundary__intro {
  max-width: 54rem;
  padding-left: clamp(0.85rem, 1.8vw, 1.15rem);
  border-left: 2px solid var(--gold);
  color: var(--ink-dim);
  font-size: var(--text-md);
  line-height: 2;
  letter-spacing: 0.01em;
  overflow-wrap: anywhere;
}

@media (max-width: 640px) {
  .boundary__intro {
    padding-left: 0.8rem;
    font-size: var(--text-base);
    line-height: 1.95;
  }
}
</style>
