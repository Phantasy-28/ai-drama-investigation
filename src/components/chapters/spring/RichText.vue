<script setup>
import { computed } from 'vue'

/**
 * spring 子幕专用的富文本渲染。
 *
 * spring.js 里的 html 字段只使用 <b>/<strong>/<br>，这里把这三种标签解析成
 * 结构化 token 后由 Vue 渲染，不把数据字符串交给 v-html。
 * 其它标签按纯文本处理（标签本身丢弃，文字保留）。
 */

const props = defineProps({
  html: {
    type: String,
    default: '',
  },
  tag: {
    type: String,
    default: 'p',
  },
})

const TOKEN_PATTERN = /<br\s*\/?>|<\/?b>|<\/?strong>/i

const ENTITIES = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&nbsp;': ' ',
}

function cleanText(text) {
  // 未知标签只丢标签本身，保留标签之间的文字。
  return text
    .replace(/<[^>]*>/g, '')
    .replace(/&(?:amp|lt|gt|quot|#39|nbsp);/g, (match) => ENTITIES[match] || match)
}

const tokens = computed(() => {
  const source = String(props.html || '')
  const result = []
  const pattern = new RegExp(TOKEN_PATTERN.source, 'gi')
  let bold = false
  let cursor = 0
  let match = null

  while ((match = pattern.exec(source)) !== null) {
    if (match.index > cursor) {
      result.push({ type: 'text', bold, text: cleanText(source.slice(cursor, match.index)) })
    }

    const raw = match[0].toLowerCase()
    if (raw.startsWith('<br')) {
      result.push({ type: 'br' })
    } else {
      bold = raw === '<b>' || raw === '<strong>'
    }

    cursor = match.index + match[0].length
  }

  if (cursor < source.length) {
    result.push({ type: 'text', bold, text: cleanText(source.slice(cursor)) })
  }

  return result
})
</script>

<template>
  <component :is="tag" class="rich-text">
    <template v-for="(token, index) in tokens" :key="index">
      <br v-if="token.type === 'br'" />
      <b v-else-if="token.bold">{{ token.text }}</b>
      <template v-else>{{ token.text }}</template>
    </template>
  </component>
</template>
