<script setup>
import { computed } from 'vue'
import { evidenceMap, lockCopy } from '@/data/site.js'
import { isPinned as isGroupPinned, pinGroup } from '@/stores/progress.js'

const props = defineProps({
  group: {
    type: String,
    required: true,
  },
  evidenceLabel: {
    type: String,
    default: '',
  },
})

const emit = defineEmits(['pinned'])

const meta = computed(() => evidenceMap[props.group] || null)
const pinned = computed(() => isGroupPinned(props.group))
const kicker = computed(() => meta.value?.label || '本章结案证据')
const label = computed(() => props.evidenceLabel || meta.value?.title || '')

function handlePin() {
  if (pinned.value) return
  if (pinGroup(props.group)) emit('pinned', props.group)
}
</script>

<template>
  <div class="pinbar" :class="{ 'is-pinned': pinned }" :data-group="group" aria-live="polite">
    <div class="pinbar__text">
      <span class="pinbar__kicker">{{ kicker }}</span>
      <span v-if="label" class="pinbar__label">{{ label }}</span>
    </div>

    <button
      v-if="!pinned"
      type="button"
      class="pinbar__btn"
      @click="handlePin"
    >
      {{ lockCopy.pin }}
    </button>

    <a v-else href="#board" class="pinbar__btn is-pinned">
      {{ lockCopy.pinned }}
      <span aria-hidden="true">→</span>
    </a>
  </div>
</template>
