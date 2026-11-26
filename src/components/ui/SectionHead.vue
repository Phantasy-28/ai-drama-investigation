<script setup>
defineProps({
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
</script>

<template>
  <header class="section-head">
    <span v-if="no" class="section-folio" aria-hidden="true">{{ no }}</span>
    <p v-if="kicker" class="section-kicker">
      <span class="section-kicker__text">{{ kicker }}</span>
    </p>
    <h2 v-if="title" :id="headingId" class="section-title">
      {{ title }}
    </h2>
    <p v-if="lead" class="section-lead">{{ lead }}</p>
  </header>
</template>
