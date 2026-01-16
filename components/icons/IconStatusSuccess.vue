<template>
  <IconBase icon-name="status-success" viewBox="0 0 24 24" v-bind="$attrs" class="success-icon">
    <!-- Checkmark circle with simple scale animation -->
    <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM9.29 16.29L5.7 12.7C5.31 12.31 5.31 11.68 5.7 11.29C6.09 10.9 6.72 10.9 7.11 11.29L10 14.17L16.88 7.29C17.27 6.9 17.9 6.9 18.29 7.29C18.68 7.68 18.68 8.31 18.29 8.7L10.7 16.29C10.32 16.68 9.68 16.68 9.29 16.29Z"/>
    <circle cx="12" cy="12" r="10" fill="none" class="particle-ring"/>
  </IconBase>
</template>

<script setup lang="ts">
import IconBase from '../ui/IconBase.vue'
</script>

<style scoped>
.success-icon {
  color: #10B981; /* Default success green */
}

/* Simple pulse animation for success confirmation */
.particle-ring {
  stroke: currentColor;
  stroke-width: 2;
  opacity: 0;
  transform-origin: center;
  animation: burst 0.4s ease-out forwards;
}

@keyframes burst {
  0% { transform: scale(0.8); opacity: 1; stroke-width: 2; }
  100% { transform: scale(1.4); opacity: 0; stroke-width: 0; }
}
</style>
