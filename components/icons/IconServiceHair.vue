<template>
  <IconBase icon-name="service-hair" viewBox="0 0 24 24" v-bind="$attrs">
    <!-- Stylized hair strand with scissors -->
    <path d="M6 2C6 2 5 6 8 8C11 10 10 13 8 15C6 17 6 20 6 20" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M16 4L14 8L18 10L20 6L16 4Z" fill="currentColor"/>
    <rect x="15" y="4" width="2" height="12" transform="rotate(-30 15 4)" fill="currentColor"/>
    <rect x="18" y="10" width="2" height="12" transform="rotate(-30 18 10)" fill="currentColor"/>
  </IconBase>
</template>

<script setup lang="ts">
import IconBase from '../ui/IconBase.vue'
</script>
