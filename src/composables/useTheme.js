import { computed, ref } from 'vue'
import { themes as themeDefinitions } from '@/data/site.js'

/**
 * useTheme —— 全站双主题唯一状态源。
 * 封面切换器与导航切换器共用这里的 theme / setTheme。
 */

const STORAGE_KEY = 'drama-theme'
const LEGACY_STORAGE_KEY = 'drama-boot-theme'
const LIGHT_QUERY = '(prefers-color-scheme: light)'

const PALETTES = {
  dark: {
    theme: 'dark',
    bg: '#07110f',
    bg2: '#0b1815',
    paper: '#10201c',
    paper2: '#142823',
    ink: '#e9e2d0',
    inkDim: '#a7b8ae',
    line: 'rgba(120,190,175,.22)',
    accent: '#5cc9b8',
    accent2: '#7fa8c9',
    alert: '#c8563f',
    gold: '#c9a15a',
    string: '#b33b32',
    chart: {
      background: 'transparent',
      text: '#e9e2d0',
      textDim: '#a7b8ae',
      axis: 'rgba(120,190,175,.4)',
      split: 'rgba(120,190,175,.13)',
      tooltipBg: '#10201c',
      tooltipBorder: 'rgba(120,190,175,.28)',
      tooltipText: '#e9e2d0',
      series: ['#5cc9b8', '#7fa8c9', '#c8563f', '#c9a15a', '#3f9f92', '#5b83a8'],
      seriesSoft: [
        'rgba(92,201,184,.18)',
        'rgba(127,168,201,.18)',
        'rgba(200,86,63,.16)',
        'rgba(201,161,90,.16)',
        'rgba(63,159,146,.16)',
        'rgba(91,131,168,.16)',
      ],
      positive: '#5cc9b8',
      negative: '#c8563f',
      warning: '#c9a15a',
      label: '#e9e2d0',
      labelDim: '#a7b8ae',
    },
  },
  light: {
    theme: 'light',
    bg: '#e6e8e3',
    bg2: '#dde1dc',
    paper: '#f4f5f1',
    paper2: '#edf0ea',
    ink: '#1c2a27',
    inkDim: '#5b6a62',
    line: 'rgba(28,42,39,.18)',
    accent: '#0e6e64',
    accent2: '#2f5c86',
    alert: '#a63b2b',
    gold: '#8a6a34',
    string: '#9e2f27',
    chart: {
      background: 'transparent',
      text: '#1c2a27',
      textDim: '#5b6a62',
      axis: 'rgba(28,42,39,.35)',
      split: 'rgba(28,42,39,.12)',
      tooltipBg: '#f4f5f1',
      tooltipBorder: 'rgba(28,42,39,.18)',
      tooltipText: '#1c2a27',
      series: ['#0e6e64', '#2f5c86', '#a63b2b', '#8a6a34', '#3a948a', '#5b83a8'],
      seriesSoft: [
        'rgba(14,110,100,.14)',
        'rgba(47,92,134,.14)',
        'rgba(166,59,43,.12)',
        'rgba(138,106,52,.12)',
        'rgba(58,148,138,.12)',
        'rgba(91,131,168,.12)',
      ],
      positive: '#0e6e64',
      negative: '#a63b2b',
      warning: '#8a6a34',
      label: '#1c2a27',
      labelDim: '#5b6a62',
    },
  },
}

export const theme = ref('dark')
export const isDark = computed(() => theme.value === 'dark')
export const palette = computed(() => PALETTES[theme.value] || PALETTES.dark)
export const themeMeta = computed(() => themeDefinitions[theme.value] || themeDefinitions.dark)

let initialized = false
let userChosen = false
let systemQuery = null
let systemListenerBound = false

function readStoredTheme() {
  if (typeof window === 'undefined') return null

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (stored === 'dark' || stored === 'light') return stored

    const legacy = window.localStorage.getItem(LEGACY_STORAGE_KEY)
    if (legacy === 'dark' || legacy === 'light') {
      // 兼容旧开屏键，迁移一次后删除。
      window.localStorage.setItem(STORAGE_KEY, legacy)
      window.localStorage.removeItem(LEGACY_STORAGE_KEY)
      return legacy
    }
  } catch (error) {
    return null
  }

  return null
}

function readSystemTheme() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return 'dark'
  try {
    return window.matchMedia(LIGHT_QUERY).matches ? 'light' : 'dark'
  } catch (error) {
    return 'dark'
  }
}

function writeStoredTheme(value) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, value)
    window.localStorage.removeItem(LEGACY_STORAGE_KEY)
  } catch (error) {
    /* 存储不可用时只保留本次会话状态。 */
  }
}

function updateThemeColor(value) {
  if (typeof document === 'undefined') return
  const meta = document.querySelector('meta[name="theme-color"]')
  const color = (themeDefinitions[value] || themeDefinitions.dark).themeColor
  if (!meta) {
    const created = document.createElement('meta')
    created.setAttribute('name', 'theme-color')
    created.setAttribute('content', color)
    document.head.appendChild(created)
    return
  }
  meta.setAttribute('content', color)
}

function applyDom(value) {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  root.setAttribute('data-theme', value)
  root.style.colorScheme = value
  updateThemeColor(value)
}

export function setTheme(next, options = {}) {
  if (next !== 'dark' && next !== 'light') return theme.value

  const { persist = true } = options
  theme.value = next

  if (persist) {
    userChosen = true
    writeStoredTheme(next)
  }

  applyDom(next)
  return next
}

export function toggleTheme() {
  return setTheme(theme.value === 'dark' ? 'light' : 'dark')
}

export const toggle = toggleTheme

function handleSystemChange(event) {
  if (userChosen) return
  const next = event.matches ? 'light' : 'dark'
  theme.value = next
  applyDom(next)
}

function bindSystemListener() {
  if (systemListenerBound || typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return
  }

  try {
    systemQuery = window.matchMedia(LIGHT_QUERY)
    if (typeof systemQuery.addEventListener === 'function') {
      systemQuery.addEventListener('change', handleSystemChange)
    } else if (typeof systemQuery.addListener === 'function') {
      systemQuery.addListener(handleSystemChange)
    }
    systemListenerBound = true
  } catch (error) {
    /* 忽略不支持的颜色查询。 */
  }
}

export function initTheme() {
  if (!initialized) {
    initialized = true

    const stored = readStoredTheme()
    if (stored) {
      theme.value = stored
      userChosen = true
    } else {
      // 首访默认「深 · 暗房」；主题切换后写入 drama-theme。
      theme.value = 'dark'
    }

    bindSystemListener()
  }

  applyDom(theme.value)
  return theme.value
}

export function getPalette(name = theme.value) {
  return PALETTES[name] || PALETTES.dark
}

// SPA 模块加载时立即同步，main.js 也会调用一次（幂等）。
initTheme()

export function useTheme() {
  initTheme()

  return {
    theme,
    palette,
    themeMeta,
    isDark,
    setTheme,
    toggleTheme,
    toggle,
    init: initTheme,
    initTheme,
  }
}

export default useTheme
