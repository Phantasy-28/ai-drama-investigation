<script setup>
import { computed } from 'vue'
import { sanitizeRich } from './richText.js'

/**
 * boundary 章节的证物块外壳：卷宗边线、金/青绿角标、标题与富文本 lead。
 * 只负责视觉与结构，内容由各证物子组件以默认插槽传入。
 */

const props = defineProps({
  id: {
    type: String,
    default: '',
  },
  title: {
    type: String,
    default: '',
  },
  leadHtml: {
    type: String,
    default: '',
  },
})

const headingId = computed(() => `${props.id || 'boundary-evidence'}-title`)
const safeLead = computed(() => sanitizeRich(props.leadHtml))
</script>

<template>
  <article :id="id || undefined" class="viz-block" :aria-labelledby="headingId">
    <header class="viz-head">
      <h3 :id="headingId" class="viz-title">{{ title }}</h3>
      <!-- eslint-disable-next-line vue/no-v-html -->
      <p v-if="safeLead" class="viz-lead" v-html="safeLead"></p>
    </header>

    <div class="viz-body">
      <slot />
    </div>
  </article>
</template>

<style scoped>
.viz-block {
  position: relative;
  min-width: 0;
  padding: clamp(1.2rem, 2.6vw, 2rem) clamp(0.95rem, 2.6vw, 2rem)
    clamp(1.3rem, 2.8vw, 2.15rem);
  border: 1px solid var(--line);
  background:
    linear-gradient(
      180deg,
      color-mix(in srgb, var(--paper-2) 82%, transparent),
      var(--paper)
    );
  box-shadow: var(--shadow-1);
  scroll-margin-top: var(--space-6);
}

/* 卷宗角标：左上金、右下青绿 */
.viz-block::before,
.viz-block::after {
  content: "";
  position: absolute;
  width: 1.45rem;
  height: 1.45rem;
  pointer-events: none;
}

.viz-block::before {
  top: -1px;
  left: -1px;
  border-top: 2px solid var(--gold);
  border-left: 2px solid var(--gold);
}

.viz-block::after {
  right: -1px;
  bottom: -1px;
  border-right: 2px solid var(--accent);
  border-bottom: 2px solid var(--accent);
  opacity: 0.8;
}

.viz-head {
  position: relative;
  min-width: 0;
  padding-left: clamp(0.7rem, 1.4vw, 1rem);
  border-left: 2px solid var(--gold);
}

.viz-title {
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: clamp(1.18rem, 1.1vw + 0.9rem, 1.6rem);
  font-weight: 600;
  letter-spacing: 0.015em;
  line-height: 1.45;
  text-wrap: pretty;
  overflow-wrap: anywhere;
}

.viz-lead {
  max-width: 48rem;
  margin-top: 0.5rem;
  color: var(--ink-dim);
  font-size: var(--text-sm);
  letter-spacing: 0.01em;
  line-height: 1.9;
  overflow-wrap: anywhere;
}

.viz-lead :deep(b),
.viz-lead :deep(strong) {
  color: color-mix(in srgb, var(--alert) 82%, var(--ink));
}

.viz-body {
  min-width: 0;
  margin-top: clamp(1rem, 2vw, 1.4rem);
}

@media (max-width: 640px) {
  .viz-block {
    padding: 1rem 0.85rem 1.15rem;
  }

  .viz-block::before,
  .viz-block::after {
    width: 1rem;
    height: 1rem;
  }
}

@media (max-width: 899px) {
  .viz-block {
    scroll-margin-top: calc(
      var(--mobile-bar-height) + env(safe-area-inset-top) + var(--space-3)
    );
  }
}
</style>
