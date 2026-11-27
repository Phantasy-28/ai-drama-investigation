import { computed } from 'vue'
import {
  cards,
  completeAndGo,
  current,
  currentScene,
  goTo,
  goToNext,
  isCurrent,
  isLocked,
  isTransitioning,
  isVisited,
  nextScene,
  pinAndGo,
  pinnedGroups,
  visit,
  visited,
} from '@/stores/scene.js'

/**
 * useSceneNav —— 场景导航对内容组件公开的唯一接口。
 *
 * 用法（内容组件内）：
 *   const { pinAndGo, goToNext, isVisited } = useSceneNav()
 *   pinAndGo('intake', 'homogeneous')   // 法庭收槌
 *   goToNext('vulgar')                  // 洗稿完成
 *
 * 所有方法都有幂等 / 转场守卫，重复点击不会叠加转场。
 */
export function useSceneNav() {
  return {
    /** 当前主幕 id（ref）。 */
    current,
    /** 当前主幕配置（ref）。 */
    currentScene,
    /** 下一幕配置（ref，可能为 null）。 */
    nextScene,
    /** 已访问 id 列表（只读快照）。 */
    visited,
    /** 已钉证据组（progress store 的只读快照）。 */
    pinnedGroups,
    /** 三卡完成状态快照（只读，不再用于解锁）。 */
    cards,
    /** 转场中；内容按钮可用它做禁用态。 */
    transitioning: isTransitioning,
    /** 只允许已访问幕。 */
    goTo,
    /** 标记目标幕 visited 并推进。 */
    completeAndGo,
    /** 先 pin 证据组，再推进到下一幕。 */
    pinAndGo,
    /** 推进到当前幕的 next（可传兜底 id）。 */
    goToNext,
    /** 只登记访问，不切 current。 */
    visit,
    isVisited,
    isLocked,
    isCurrent,
  }
}

export default useSceneNav
