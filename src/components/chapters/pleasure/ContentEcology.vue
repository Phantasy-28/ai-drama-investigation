<script setup>
import SectionHead from '@/components/ui/SectionHead.vue'
import SectionSubhead from '@/components/ui/SectionSubhead.vue'
import PaperCard from '@/components/design/PaperCard.vue'
import Pin3D from '@/components/design/Pin3D.vue'
import WordcloudEvidence from '@/components/chapters/pleasure/WordcloudEvidence.vue'
import { EVIDENCE_21 } from '@/data/chapters/pleasure.js'

const SECTION_TITLE = '四、高产的代价：内容生态、观众倦怠与创作者困境'
</script>

<template>
  <section
    id="contentEcology"
    class="chapter content-ecology"
    aria-labelledby="content-ecology-title"
    data-chapter="contentEcology"
  >
    <SectionHead
      heading-id="content-ecology-title"
      no="四"
      kicker="4.1 内容生态"
      :title="SECTION_TITLE"
    />
    <div class="chapter-body content-ecology__body">
      <SectionSubhead
        no="4.1"
        title="【互动】内容生态：爽点被批量复制，题材趋于同质"
        anchor="sub-4-1"
      />
      <PaperCard
        as="section"
        :id="EVIDENCE_21.id"
        class="content-ecology__viz"
        tone="paper"
        :aria-labelledby="`${EVIDENCE_21.id}-title`"
      >
        <Pin3D class="content-ecology__pin pin-3d--pin-top" size="lg" />
        <h3 :id="`${EVIDENCE_21.id}-title`" class="content-ecology__title">
          {{ EVIDENCE_21.title }}
        </h3>
        <p class="content-ecology__intro">{{ EVIDENCE_21.intro }}</p>
        <WordcloudEvidence :images="EVIDENCE_21.images" />
        <p class="content-ecology__concl">{{ EVIDENCE_21.conclusion }}</p>
      </PaperCard>
    </div>
  </section>
</template>

<style scoped>
.content-ecology { min-width: 0; }
.content-ecology__body { min-width: 0; }
.content-ecology__viz {
  position: relative;
  width: min(100%, 68rem);
  margin-inline: auto;
  padding: clamp(1.2rem, 3vw, 1.9rem);
}
.content-ecology__pin { top: -0.55rem; }
.content-ecology__title {
  margin: 0;
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: clamp(1.1rem, 1rem + 0.4vw, 1.32rem);
  line-height: 1.55;
}
.content-ecology__intro,
.content-ecology__concl {
  max-width: 62rem;
  margin-top: 0.75rem;
  color: var(--ink-dim);
  line-height: 1.9;
}
@media (max-width: 640px) {
  .content-ecology__viz { padding: 1rem 0.9rem; }
}
</style>
