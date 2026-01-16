<template>
  <IconBase icon-name="status-warning" viewBox="0 0 24 24" v-bind="$attrs" class="warning-icon">
    <!-- Triangle with exclamation (pulsing) -->
    <path d="M1 21H23L12 2L1 21ZM13 18H11V16H13V18ZM13 14H11V10H13V14Z" class="warning-body"/>
  </IconBase>
</template>

<script setup lang="ts">
import IconBase from '../ui/IconBase.vue'
</script>

<style scoped>
.warning-icon {
  color: #F59E0B; /* Default warning amber */
}

.warning-body {
  transform-origin: center bottom;
  animation: pulse 2s infinite cubic-bezier(0.4, 0, 0.6, 1);
}

@keyframes pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.8; transform: scale(0.95); }
}
</style>
