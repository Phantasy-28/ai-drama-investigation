import { createApp } from 'vue'
import App from './App.vue'
import './styles/tokens.css'
import './styles/base.css'
import './styles/layout.css'
import './styles/motion.css'
import './styles/scene.css'
import { initTheme } from './composables/useTheme.js'
import { initReducedMotion } from './composables/useReducedMotion.js'

initTheme()
initReducedMotion()

createApp(App).mount('#app')
