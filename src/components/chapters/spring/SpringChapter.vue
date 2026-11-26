<script setup>
import ChapterShell from '@/components/layout/ChapterShell.vue'
import CreatorAct from '@/components/chapters/spring/CreatorAct.vue'
import CapacityAct from '@/components/chapters/spring/CapacityAct.vue'
import { META } from '@/data/chapters/spring.js'

/**
 * 04 内容春天 · 产能的狂飙。
 *
 * 章头只保留结构标题，不新写 lead；两个子幕按原顺序渲染：
 * 被挤压的创作者（#creator）→ 狂飙的产能（#capacity）。
 * 每个子幕保留自己的原 H2（降为 H3）、眉题、证据与 pinbar。
 */
</script>

<template>
  <ChapterShell
    id="spring"
    :no="META.chapter"
    :kicker="META.eyebrow"
    :title="META.title"
    alt
  >
    <CreatorAct />
    <CapacityAct />
  </ChapterShell>
</template>

<style scoped>
/* 两个子幕之间给一道卷宗分隔线，避免第二幕直接贴在 pinbar 下。 */
.spring-act + .spring-act {
  margin-top: clamp(2.5rem, 5vw, 4.5rem);
  padding-top: clamp(2.5rem, 5vw, 4rem);
  border-top: 1px dashed var(--line);
}

@media (max-width: 899px) {
  .spring-act + .spring-act {
    margin-top: clamp(2rem, 7vw, 3rem);
    padding-top: clamp(2rem, 7vw, 3rem);
  }
}
</style>
