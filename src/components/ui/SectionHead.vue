<script setup>
import { computed } from 'vue'

const props = defineProps({
  no: {
    type: String,
    default: '',
  },
  kicker: {
    type: String,
    default: '',
  },
  title: {
    type: String,
    default: '',
  },
  lead: {
    type: String,
    default: '',
  },
  headingId: {
    type: String,
    default: undefined,
  },
})

/**
 * 只在「：，、；」后插入 <wbr>，给标题增加自然断行点。
 * 文本内容与字序完全不改，只改变浏览器可断行的位置。
 */
const titleSegments = computed(() => {
  const text = String(props.title || '')
  const segments = []
  let buffer = ''

  for (const char of text) {
    buffer += char
    if ('：，、；'.includes(char)) {
      segments.push(buffer)
      buffer = ''
    }
  }

  if (buffer) segments.push(buffer)
  return segments
})
</script>

<template>
  <header class="section-head">
    <span v-if="no" class="section-folio" aria-hidden="true">{{ no }}</span>
    <p v-if="kicker" class="section-kicker">
      <span class="section-kicker__text">{{ kicker }}</span>
    </p>
    <slot name="before-title" />
    <h2 v-if="title" :id="headingId" class="section-title">
      <template v-for="(segment, index) in titleSegments" :key="index">
        <wbr v-if="index > 0" />{{ segment }}
      </template>
    </h2>
    <p v-if="lead" class="section-lead">{{ lead }}</p>
  </header>
</template>
