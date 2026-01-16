<template>
  <IconBase icon-name="status-loading" viewBox="0 0 24 24" v-bind="$attrs">
    <!-- Three dots with phase shift -->
    <circle cx="4" cy="12" r="3" class="dot dot-1" />
    <circle cx="12" cy="12" r="3" class="dot dot-2" />
    <circle cx="20" cy="12" r="3" class="dot dot-3" />
  </IconBase>
</template>

<script setup lang="ts">
import IconBase from '../ui/IconBase.vue'
</script>

<style scoped>
.dot {
  animation: bounce 1.4s infinite ease-in-out both;
  fill: currentColor;
}

.dot-1 { animation-delay: -0.32s; }
.dot-2 { animation-delay: -0.16s; }

@keyframes bounce {
  0%, 80%, 100% { transform: scale(0); }
  40% { transform: scale(1); }
}
</style>
