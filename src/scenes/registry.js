/**
 * registry.js — 场景配置 + 章节组件的解析表。
 *
 * 组件 import 集中在这里，`src/data/scenes.js` 保持纯配置：
 * 内容组件以后可以从 `useSceneNav` 反向 import store，而不会形成循环依赖。
 */

import HeroSection from '@/components/cover/HeroSection.vue'
import IntakeChapter from '@/components/chapters/intake/IntakeChapter.vue'
import HomogeneousChapter from '@/components/chapters/infringement/HomogeneousChapter.vue'
import VulgarChapter from '@/components/chapters/infringement/VulgarChapter.vue'
import ContentEcology from '@/components/chapters/pleasure/ContentEcology.vue'
import Audience from '@/components/chapters/pleasure/Audience.vue'
import CreatorAct from '@/components/chapters/spring/CreatorAct.vue'
import CapacityAct from '@/components/chapters/spring/CapacityAct.vue'
import QualityChapter from '@/components/chapters/quality/QualityChapter.vue'
import BoundaryChapter from '@/components/chapters/boundary/BoundaryChapter.vue'
import EvidenceBoard from '@/components/board/EvidenceBoard.vue'
import EndingSection from '@/components/ending/EndingSection.vue'
import SourcesSection from '@/components/ending/SourcesSection.vue'

import { SCENE_META } from '@/data/scenes.js'

/**
 * 严格按 SCENE-V2 §2 映射：
 * creator / capacity 直接使用 CreatorAct / CapacityAct，不挂 SpringChapter。
 */
const SCENE_COMPONENTS = {
  hero: HeroSection,
  intake: IntakeChapter,
  homogeneous: HomogeneousChapter,
  capacity: CapacityAct,
  contentEcology: ContentEcology,
  vulgar: VulgarChapter,
  audience: Audience,
  creator: CreatorAct,
  quality: QualityChapter,
  boundary: BoundaryChapter,
  board: EvidenceBoard,
  ending: EndingSection,
  sources: SourcesSection,
}

export const SCENES = Object.freeze(
  SCENE_META.map((meta) => {
    const component = SCENE_COMPONENTS[meta.id] || null
    return Object.freeze({ ...meta, component })
  }),
)

export const SCENE_MAP = Object.freeze(
  Object.fromEntries(SCENES.map((scene) => [scene.id, scene])),
)

export function getScene(id) {
  return SCENE_MAP[id] || null
}

export default SCENES
