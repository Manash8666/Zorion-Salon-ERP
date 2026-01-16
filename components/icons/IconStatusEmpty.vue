<template>
  <IconBase icon-name="status-empty" viewBox="0 0 24 24" v-bind="$attrs" class="empty-icon">
    <!-- Mountain with sun (Empty State) -->
    <path d="M14 6L10.07 11.9L8.43 9.71L3 17H21L14 6ZM18.5 15H17.21L15.5 12.71L14.79 13.66L15.54 14.66H15.5V15H5.49L8.43 11.08L10.07 13.27L14 8.03L18.5 15Z" opacity="0.3"/>
    <circle cx="18" cy="6" r="3" opacity="0.5"/>
    <path d="M2 20H22" stroke="currentColor" stroke-width="1" stroke-dasharray="2 2" opacity="0.4"/>
  </IconBase>
</template>

<script setup lang="ts">
import IconBase from '../ui/IconBase.vue'
</script>

<style scoped>
.empty-icon {
  color: #9CA3AF; /* Neutral gray */
}
</style>
