<script setup>
import { computed } from 'vue'
import SectionHead from '@/components/ui/SectionHead.vue'
import LockStamp from '@/components/ui/LockStamp.vue'
import { isChapterUnlocked } from '@/stores/progress.js'
import { useReducedMotion } from '@/composables/useReducedMotion.js'

const props = defineProps({
  id: {
    type: String,
    required: true,
  },
  no: {
    type: String,
    default: '',
  },
  kicker: {
    type: String,
    default: '',
  },
  title: {
    type: String,
    default: '',
  },
  lead: {
    type: String,
    default: '',
  },
  alt: {
    type: Boolean,
    default: false,
  },
})

const { isReducedMotion } = useReducedMotion()

/**
 * 静态/减弱动效模式按 BRIEF 4.4 展开所有幕；完整动效模式下才使用门闩。
 * 门闩本身只读 store，不在这里自动补钉。
 */
const unlocked = computed(() => isReducedMotion.value || isChapterUnlocked(props.id))
const headingId = computed(() => (props.title ? `${props.id}-title` : undefined))
</script>

<template>
  <section
    :id="id"
    class="chapter"
    :class="{ 'chapter-alt': alt, 'is-locked': !unlocked }"
    :aria-labelledby="headingId"
    :data-chapter="id"
  >
    <SectionHead
      :heading-id="headingId"
      :no="no"
      :kicker="kicker"
      :title="title"
      :lead="lead"
    >
      <template #before-title>
        <slot name="before-title" />
      </template>
    </SectionHead>

    <div v-if="unlocked" class="chapter-body">
      <slot />
    </div>

    <div v-else class="chapter-seal">
      <LockStamp />
    </div>
  </section>
</template>
