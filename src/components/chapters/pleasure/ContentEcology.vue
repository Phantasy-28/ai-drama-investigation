<script setup>
import SectionHead from '@/components/ui/SectionHead.vue'
import SectionSubhead from '@/components/ui/SectionSubhead.vue'
import PaperCard from '@/components/design/PaperCard.vue'
import Pin3D from '@/components/design/Pin3D.vue'
import Stamp3D from '@/components/design/Stamp3D.vue'
import WordcloudEvidence from '@/components/chapters/pleasure/WordcloudEvidence.vue'
import ScissorsChart from '@/components/charts/ScissorsChart.vue'
import { EVIDENCE_21, EVIDENCE_22, TESTIMONY } from '@/data/chapters/pleasure.js'

const SECTION_TITLE = '五、高产的代价：内容生态、观众倦怠与创作者困境'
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
      no="五"
      kicker="5.1 内容生态"
      :title="SECTION_TITLE"
    />
    <div class="chapter-body content-ecology__body">
      <SectionSubhead
        no="5.1"
        title="内容生态：题材趋于同质，观众倦怠，完播率持续走低"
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

      <PaperCard :id="TESTIMONY.id" as="figure" class="audience-testimony" tone="paper">
        <Stamp3D class="wax-seal--corner" tone="wax" size="sm" />
        <div class="audience-testimony__head">
          <span class="audience-testimony__name">
            {{ TESTIMONY.name }}
            <b class="audience-testimony__meta">{{ TESTIMONY.meta }}</b>
          </span>
        </div>
        <blockquote class="audience-testimony__quote">{{ TESTIMONY.quote }}</blockquote>
        <figcaption class="audience-testimony__note">{{ TESTIMONY.note }}</figcaption>
      </PaperCard>

      <PaperCard
        as="section"
        :id="EVIDENCE_22.id"
        class="content-ecology__viz"
        tone="paper"
        :aria-labelledby="`${EVIDENCE_22.id}-title`"
      >
        <Pin3D class="content-ecology__pin pin-3d--pin-top" size="lg" />
        <h3 :id="`${EVIDENCE_22.id}-title`" class="content-ecology__title">
          {{ EVIDENCE_22.title }}
        </h3>
        <div class="content-ecology__chart"><ScissorsChart /></div>
        <div class="content-ecology__cap">
          <p v-for="(para, index) in EVIDENCE_22.capParas" :key="index">{{ para }}</p>
        </div>
        <div class="content-ecology__concl">
          <p v-for="(para, index) in EVIDENCE_22.conclusionParas" :key="index">{{ para }}</p>
        </div>
      </PaperCard>
    </div>
  </section>
</template>

<style scoped>
.content-ecology { min-width: 0; }
.content-ecology__body { min-width: 0; }
.content-ecology__body > * + * { margin-top: clamp(1.6rem, 3.5vw, 2.6rem); }
.content-ecology__viz,
.audience-testimony {
  position: relative;
  width: min(100%, 68rem);
  margin-inline: auto;
  padding: clamp(1.2rem, 3vw, 1.9rem);
}
.audience-testimony {
  width: min(100%, 64rem);
  border-left: 3px solid var(--alert);
}
.content-ecology__pin { top: -0.55rem; }
.content-ecology__title {
  margin: 0;
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: clamp(1.08rem, 1rem + 0.35vw, 1.3rem);
  line-height: 1.55;
}
.content-ecology__intro,
.content-ecology__concl {
  max-width: 62rem;
  margin-top: 0.75rem;
  color: var(--ink-dim);
  line-height: 1.9;
}
.content-ecology__chart { margin-top: 1rem; }
.content-ecology__cap {
  max-width: 60rem;
  margin-top: 1rem;
  color: var(--ink-dim);
  line-height: 1.9;
}
.content-ecology__cap p,
.content-ecology__concl p { margin: 0; }
.content-ecology__cap p + p,
.content-ecology__concl p + p { margin-top: 0.5rem; }
.audience-testimony__head { display: flex; flex-wrap: wrap; gap: 0.4rem 0.8rem; }
.audience-testimony__name {
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: var(--text-lg);
}
.audience-testimony__meta {
  color: var(--ink-dim);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  font-weight: 400;
}
.audience-testimony__quote {
  margin: 0.9rem 0 0;
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: var(--text-md);
  line-height: 1.9;
}
.audience-testimony__note {
  margin-top: 0.8rem;
  color: var(--ink-dim);
  font-size: var(--text-sm);
  line-height: 1.75;
}
@media (max-width: 640px) {
  .content-ecology__viz,
  .audience-testimony { padding: 1rem 0.9rem; }
}
</style>
