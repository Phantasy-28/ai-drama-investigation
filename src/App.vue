<script setup>
import BootCover from '@/components/cover/BootCover.vue'
import AppNav from '@/components/layout/AppNav.vue'
import ReadingProgress from '@/components/layout/ReadingProgress.vue'
import HeroSection from '@/components/cover/HeroSection.vue'
import IntakeChapter from '@/components/chapters/intake/IntakeChapter.vue'
import HomogeneousChapter from '@/components/chapters/infringement/HomogeneousChapter.vue'
import VulgarChapter from '@/components/chapters/infringement/VulgarChapter.vue'
import PleasureChapter from '@/components/chapters/pleasure/PleasureChapter.vue'
import SpringChapter from '@/components/chapters/spring/SpringChapter.vue'
import QualityChapter from '@/components/chapters/quality/QualityChapter.vue'
import BoundaryChapter from '@/components/chapters/boundary/BoundaryChapter.vue'
import EvidenceBoard from '@/components/board/EvidenceBoard.vue'
import EndingSection from '@/components/ending/EndingSection.vue'
import SourcesSection from '@/components/ending/SourcesSection.vue'
import BackToTop from '@/components/layout/BackToTop.vue'
import StaticFallback from '@/components/layout/StaticFallback.vue'
</script>

<template>
  <a class="skip-link" href="#main">跳到正文</a>

  <BootCover />
  <AppNav />
  <ReadingProgress />

  <main id="main" class="site-main" tabindex="-1">
    <HeroSection />
    <IntakeChapter />
    <HomogeneousChapter />
    <VulgarChapter />
    <PleasureChapter />
    <SpringChapter />
    <QualityChapter />
    <BoundaryChapter />
    <EvidenceBoard />
    <EndingSection />
    <SourcesSection />
  </main>

  <BackToTop />
  <StaticFallback />
</template>
