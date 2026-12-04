<script setup>
import SectionHead from '@/components/ui/SectionHead.vue'
import SectionSubhead from '@/components/ui/SectionSubhead.vue'
import PaperCard from '@/components/design/PaperCard.vue'
import Pin3D from '@/components/design/Pin3D.vue'
import Stamp3D from '@/components/design/Stamp3D.vue'
import ScissorsChart from '@/components/charts/ScissorsChart.vue'
import { EVIDENCE_22, TESTIMONY } from '@/data/chapters/pleasure.js'

const SECTION_TITLE = '四、高产的代价：内容生态、观众倦怠与创作者困境'
</script>

<template>
  <section
    id="audience"
    class="chapter audience"
    aria-labelledby="audience-title"
    data-chapter="audience"
  >
    <SectionHead
      heading-id="audience-title"
      no="四"
      kicker="4.3 观众倦怠"
      :title="SECTION_TITLE"
    />
    <div class="chapter-body audience__body">
      <SectionSubhead
        no="4.3"
        title="【互动】观众倦怠：使用时长上升，完播率却持续走低"
        anchor="sub-4-3"
      />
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
        class="audience-viz"
        tone="paper"
        :aria-labelledby="`${EVIDENCE_22.id}-title`"
      >
        <Pin3D class="audience-viz__pin pin-3d--pin-top" size="lg" />
        <h3 :id="`${EVIDENCE_22.id}-title`" class="audience-viz__title">
          {{ EVIDENCE_22.title }}
        </h3>
        <div class="audience-viz__chart"><ScissorsChart /></div>
        <div class="audience-viz__cap">
          <p v-for="(para, index) in EVIDENCE_22.capParas" :key="index">{{ para }}</p>
        </div>
        <div class="audience-viz__concl">
          <p v-for="(para, index) in EVIDENCE_22.conclusionParas" :key="index">{{ para }}</p>
        </div>
      </PaperCard>
    </div>
  </section>
</template>

<style scoped>
.audience { min-width: 0; }
.audience__body { min-width: 0; }
.audience__body > * + * { margin-top: clamp(1.6rem, 3.5vw, 2.6rem); }
.audience-testimony,
.audience-viz {
  width: min(100%, 64rem);
  margin-inline: auto;
  position: relative;
  padding: clamp(1.2rem, 3vw, 1.9rem);
}
.audience-testimony { border-left: 3px solid var(--alert); }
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
.audience-testimony__note { margin-top: 0.8rem; color: var(--ink-dim); font-size: var(--text-sm); line-height: 1.75; }
.audience-viz__pin { top: -0.55rem; }
.audience-viz__title {
  margin: 0;
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: clamp(1.08rem, 1rem + 0.35vw, 1.28rem);
  line-height: 1.55;
}
.audience-viz__chart { margin-top: 1rem; }
.audience-viz__cap,
.audience-viz__concl {
  max-width: 60rem;
  margin-top: 1rem;
  color: var(--ink-dim);
  line-height: 1.9;
}
.audience-viz__cap p,
.audience-viz__concl p { margin: 0; }
.audience-viz__cap p + p,
.audience-viz__concl p + p { margin-top: 0.5rem; }
@media (max-width: 640px) {
  .audience-testimony,
  .audience-viz { padding: 1rem 0.9rem; }
}
</style>
