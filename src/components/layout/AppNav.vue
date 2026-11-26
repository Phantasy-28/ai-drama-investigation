<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { lockCopy, nav, site } from '@/data/site.js'
import { isChapterUnlocked } from '@/stores/progress.js'
import { useFocusTrap } from '@/composables/useFocusTrap.js'
import { useReducedMotion } from '@/composables/useReducedMotion.js'
import { useScrollLock } from '@/composables/useScrollLock.js'
import ThemeToggle from './ThemeToggle.vue'

const drawerOpen = ref(false)
const drawerRef = ref(null)
const activeId = ref(nav[0]?.id || 'hero')

const { isReducedMotion } = useReducedMotion()
const { lock, unlock } = useScrollLock()

/**
 * 锁章状态与 ChapterShell 保持同一规则：静态/减弱动效模式全部展开。
 */
const navItems = computed(() =>
  nav.map((item) => ({
    ...item,
    locked: !isReducedMotion.value && !isChapterUnlocked(item.id),
  })),
)

useFocusTrap(drawerRef, {
  active: drawerOpen,
  onEscape: () => closeDrawer(),
})

watch(drawerOpen, (open) => {
  if (open) lock()
  else unlock()
})

let frame = 0
let disposed = false

function scheduleActiveUpdate() {
  if (frame || disposed) return
  frame = requestAnimationFrame(updateActive)
}

function updateActive() {
  frame = 0
  if (typeof document === 'undefined') return

  const probe = window.scrollY + Math.max(160, window.innerHeight * 0.35)
  let next = navItems.value[0]?.id || 'hero'

  for (const item of navItems.value) {
    const element = document.getElementById(item.id)
    if (!element) continue
    const top = element.getBoundingClientRect().top + window.scrollY
    if (top <= probe) next = item.id
  }

  const doc = document.documentElement
  if (window.innerHeight + window.scrollY >= doc.scrollHeight - 2) {
    next = navItems.value[navItems.value.length - 1]?.id || next
  }

  activeId.value = next
}

function openDrawer() {
  drawerOpen.value = true
}

function closeDrawer() {
  drawerOpen.value = false
}

function handleNavClick(event, item) {
  if (!item) return
  event.preventDefault()

  activeId.value = item.id
  const target = document.getElementById(item.id)
  if (!target) return

  if (drawerOpen.value) drawerOpen.value = false

  try {
    if (window.location.hash !== item.href) {
      window.history.pushState(null, '', item.href)
    }
  } catch (error) {
    /* file:// 或受限环境下忽略 URL 写入 */
  }

  const behavior = isReducedMotion.value ? 'auto' : 'smooth'

  nextTick(() => {
    target.scrollIntoView({ behavior, block: 'start' })
  })
}

function handleResize() {
  if (drawerOpen.value && window.innerWidth >= 900) closeDrawer()
  scheduleActiveUpdate()
}

onMounted(() => {
  window.addEventListener('scroll', scheduleActiveUpdate, { passive: true })
  window.addEventListener('resize', handleResize)
  window.addEventListener('hashchange', scheduleActiveUpdate)
  window.addEventListener('load', scheduleActiveUpdate, { once: true })

  nextTick(scheduleActiveUpdate)

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready
      .then(() => {
        if (!disposed) scheduleActiveUpdate()
      })
      .catch(() => {
        /* 字体加载失败不影响导航 */
      })
  }
})

onBeforeUnmount(() => {
  disposed = true
  window.removeEventListener('scroll', scheduleActiveUpdate)
  window.removeEventListener('resize', handleResize)
  window.removeEventListener('hashchange', scheduleActiveUpdate)
  window.removeEventListener('load', scheduleActiveUpdate)
  if (frame) {
    cancelAnimationFrame(frame)
    frame = 0
  }
})
</script>

<template>
  <header class="mobile-bar" aria-label="移动端卷宗导航">
    <a
      class="mobile-bar__brand"
      href="#hero"
      @click="handleNavClick($event, nav[0])"
    >
      <span class="mobile-bar__brand-mark" aria-hidden="true">AI</span>
      <span class="mobile-bar__brand-title">{{ site.name }}</span>
    </a>

    <div class="mobile-bar__actions">
      <ThemeToggle variant="nav" />
      <button
        type="button"
        class="icon-button mobile-bar__menu"
        aria-label="打开卷宗导航"
        aria-controls="mobile-nav-drawer"
        aria-haspopup="dialog"
        :aria-expanded="drawerOpen"
        @click="openDrawer"
      >
        <span class="menu-icon" aria-hidden="true">
          <i></i>
          <i></i>
          <i></i>
        </span>
      </button>
    </div>
  </header>

  <aside class="app-nav" aria-label="卷宗导航">
    <a class="app-nav__brand" href="#hero" @click="handleNavClick($event, nav[0])">
      <span class="app-nav__brand-mark" aria-hidden="true">AI</span>
      <span class="app-nav__brand-text">
        <span class="app-nav__brand-title">{{ site.name }}</span>
        <span class="app-nav__case">{{ site.caseNo }}</span>
      </span>
    </a>

    <nav class="app-nav__list" aria-label="章节导航">
      <a
        v-for="item in navItems"
        :key="item.id"
        :href="item.href"
        class="nav-link"
        :class="{ 'is-active': activeId === item.id, 'is-locked': item.locked }"
        :aria-current="activeId === item.id ? 'location' : undefined"
        :aria-label="item.locked ? `${item.label}，封存中` : undefined"
        :title="item.locked ? lockCopy.sealedNav : undefined"
        @click="handleNavClick($event, item)"
      >
        <span class="nav-link__mark" aria-hidden="true"></span>
        <span class="nav-link__label">{{ item.label }}</span>
        <span v-if="item.locked" class="nav-lock">{{ lockCopy.sealedNav }}</span>
      </a>
    </nav>

    <div class="app-nav__footer">
      <p class="app-nav__footer-note">{{ site.dataDate }}</p>
      <ThemeToggle variant="nav" />
    </div>
  </aside>

  <Teleport to="body">
    <Transition name="drawer">
      <div v-if="drawerOpen" class="nav-drawer-layer">
        <div class="nav-scrim" aria-hidden="true" @click="closeDrawer"></div>

        <div
          id="mobile-nav-drawer"
          ref="drawerRef"
          class="nav-drawer"
          role="dialog"
          aria-modal="true"
          aria-labelledby="mobile-nav-title"
        >
          <div class="nav-drawer__head">
            <h2 id="mobile-nav-title" class="nav-drawer__title">卷宗导航</h2>
            <button
              type="button"
              class="nav-drawer__close"
              aria-label="关闭卷宗导航"
              @click="closeDrawer"
            >
              <span aria-hidden="true">×</span>
            </button>
          </div>

          <nav class="app-nav__list" aria-label="章节导航">
            <a
              v-for="item in navItems"
              :key="`drawer-${item.id}`"
              :href="item.href"
              class="nav-link"
              :class="{ 'is-active': activeId === item.id, 'is-locked': item.locked }"
              :aria-current="activeId === item.id ? 'location' : undefined"
              :aria-label="item.locked ? `${item.label}，封存中` : undefined"
              @click="handleNavClick($event, item)"
            >
              <span class="nav-link__mark" aria-hidden="true"></span>
              <span class="nav-link__label">{{ item.label }}</span>
              <span v-if="item.locked" class="nav-lock">{{ lockCopy.sealedNav }}</span>
            </a>
          </nav>

          <div class="nav-drawer__footer">
            <ThemeToggle variant="nav" />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.menu-icon {
  display: flex;
  width: 1.1rem;
  flex-direction: column;
  gap: 0.24rem;
}

.menu-icon i {
  display: block;
  width: 100%;
  height: 1px;
  background: currentColor;
}

.menu-icon i:nth-child(2) {
  width: 74%;
}
</style>
