<script setup>
import { computed } from 'vue'
import Pin3D from '@/components/design/Pin3D.vue'
import { sanitizeRich } from './richText.js'

/**
 * boundary 章节的证物块外壳：厚纸卡、图钉、标题与富文本 lead。
 * 纸边 / 多层阴影 / 轻微旋转交给全局 .evidence-thick（3d.css），
 * 图钉高光交给 E 的 Pin3D；这里只保留卷宗排版与角标线。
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
  <article :id="id || undefined" class="viz-block evidence-thick" :aria-labelledby="headingId">
    <Pin3D class="pin-3d--pin-top viz-block__pin" tone="brass" />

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
/* 旋转角固定为 0：整幅纸卡不倾斜，避免窄屏出现横向溢出；
   厚度、纸边、内框与阴影由 .evidence-thick 提供。 */
.viz-block {
  --ec-rotate: 0deg;
  position: relative;
  min-width: 0;
  padding: clamp(1.45rem, 2.8vw, 2.1rem) clamp(0.95rem, 2.6vw, 2rem)
    clamp(1.35rem, 2.8vw, 2.2rem);
  scroll-margin-top: var(--space-6);
}

.viz-block__pin {
  top: -0.62rem;
  z-index: 5;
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
    padding: 1.1rem 0.85rem 1.2rem;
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
