<script setup>
import { computed } from 'vue'

/**
 * CoverRichText —— cover 目录内的极小富文本白名单渲染器。
 *
 * boot.js / site.js 里只允许 <br>、<b>、<strong> 三种行内标记；
 * 这里不生成 innerHTML，而是解析成文本片段后由 Vue 渲染，避免 v-html。
 * 单根 span 让调用方的 class / style 可以正常透传。
 */
const props = defineProps({
  html: {
    type: String,
    default: '',
  },
})

const segments = computed(() => parseSegments(props.html))

function parseSegments(input) {
  const source = String(input || '')
  const output = []
  const tagPattern = /<(\/?)(br|b|strong)\b[^>]*>/gi

  let cursor = 0
  let boldDepth = 0
  let match = tagPattern.exec(source)

  while (match) {
    if (match.index > cursor) {
      pushText(output, source.slice(cursor, match.index), boldDepth)
    }

    const closing = match[1] === '/'
    const tag = match[2].toLowerCase()

    if (tag === 'br') {
      output.push({ type: 'br' })
    } else if (closing) {
      boldDepth = Math.max(0, boldDepth - 1)
    } else {
      boldDepth += 1
    }

    cursor = tagPattern.lastIndex
    match = tagPattern.exec(source)
  }

  if (cursor < source.length) {
    pushText(output, source.slice(cursor), boldDepth)
  }

  return output
}

function pushText(output, text, boldDepth) {
  if (!text) return
  output.push({
    type: boldDepth > 0 ? 'strong' : 'text',
    text,
  })
}
</script>

<template>
  <span class="cover-rich-text"><template v-for="(segment, index) in segments" :key="index"><br v-if="segment.type === 'br'" /><b v-else-if="segment.type === 'strong'">{{ segment.text }}</b><template v-else>{{ segment.text }}</template></template></span>
</template>
