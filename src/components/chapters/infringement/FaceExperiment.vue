<script setup>
defineProps({
  active: {
    type: Boolean,
    default: false,
  },
})

defineEmits(['complete'])
</script>

<template>
  <div class="experiment-stub" data-stub="face-experiment" hidden></div>
</template>
