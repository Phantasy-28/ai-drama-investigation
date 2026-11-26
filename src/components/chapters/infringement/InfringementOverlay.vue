<script setup>
defineProps({
  card: {
    type: String,
    default: null,
    validator: (value) => value === null || ['face', 'voice', 'wash'].includes(value),
  },
})

defineEmits(['close', 'complete'])
</script>

<template>
  <div class="overlay-stub" data-stub="infringement-overlay" hidden></div>
</template>
