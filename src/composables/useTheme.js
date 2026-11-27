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
    bg: '#0d0b08',
    bg2: '#141109',
    paper: '#1b1712',
    paper2: '#221d15',
    ink: '#efe6d3',
    inkDim: '#b7ab90',
    line: 'rgba(232,182,76,.22)',
    accent: '#e8b64c',
    accent2: '#c9a15a',
    alert: '#c0392b',
    gold: '#e8b64c',
    string: '#b33b32',
    chart: {
      background: 'transparent',
      text: '#efe6d3',
      textDim: '#b7ab90',
      axis: 'rgba(232,182,76,.4)',
      split: 'rgba(232,182,76,.13)',
      tooltipBg: '#1b1712',
      tooltipBorder: 'rgba(232,182,76,.3)',
      tooltipText: '#efe6d3',
      series: ['#e8b64c', '#c9a15a', '#d0523b', '#c9bda4', '#c44834', '#d9c6a0'],
      seriesSoft: [
        'rgba(232,182,76,.18)',
        'rgba(201,161,90,.18)',
        'rgba(208,82,59,.17)',
        'rgba(201,189,164,.18)',
        'rgba(196,72,52,.16)',
        'rgba(217,198,160,.16)',
      ],
      positive: '#e8b64c',
      negative: '#c0392b',
      warning: '#c9a15a',
      label: '#efe6d3',
      labelDim: '#b7ab90',
    },
  },
  light: {
    theme: 'light',
    bg: '#b9a888',
    bg2: '#b6a585',
    paper: '#dcccaa',
    paper2: '#d1c09d',
    ink: '#1f1a11',
    inkDim: '#3b3124',
    line: 'rgba(60,45,25,.28)',
    accent: '#6b271c',
    accent2: '#365f57',
    alert: '#8f2318',
    gold: '#6b4d17',
    string: '#9e2f27',
    chart: {
      background: 'transparent',
      text: '#1f1a11',
      textDim: '#3b3124',
      axis: 'rgba(60,45,25,.38)',
      split: 'rgba(60,45,25,.14)',
      tooltipBg: '#dcccaa',
      tooltipBorder: 'rgba(60,45,25,.3)',
      tooltipText: '#1f1a11',
      series: ['#6b271c', '#2f524a', '#8f2318', '#5c3f10', '#4f3c20', '#365f57'],
      seriesSoft: [
        'rgba(107,39,28,.14)',
        'rgba(47,82,74,.14)',
        'rgba(143,35,24,.12)',
        'rgba(92,63,16,.12)',
        'rgba(79,60,32,.12)',
        'rgba(54,95,87,.12)',
      ],
      positive: '#2f524a',
      negative: '#8f2318',
      warning: '#6b4d17',
      label: '#1f1a11',
      labelDim: '#3b3124',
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
