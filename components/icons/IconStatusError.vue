<template>
  <IconBase icon-name="status-error" viewBox="0 0 24 24" v-bind="$attrs" class="error-icon">
    <!-- Octagon with X (shaking) -->
    <path d="M15.73 3H8.27L3 8.27V15.73L8.27 21H15.73L21 15.73V8.27L15.73 3ZM17 15.74L15.74 17L12 13.26L8.26 17L7 15.74L10.74 12L7 8.26L8.26 7L12 10.74L15.74 7L17 8.26L13.26 12L17 15.74Z" class="error-body"/>
  </IconBase>
</template>

<script setup lang="ts">
import IconBase from '../ui/IconBase.vue'
</script>

<style scoped>
.error-icon {
  color: #EF4444; /* Default error red */
}

/* Shake animation triggered on mount (or could be hover/class based) */
.error-icon:hover .error-body, .error-icon-active .error-body {
  animation: shake 0.5s cubic-bezier(.36,.07,.19,.97) both;
}

@keyframes shake {
  10%, 90% { transform: translate3d(-1px, 0, 0); }
  20%, 80% { transform: translate3d(2px, 0, 0); }
  30%, 50%, 70% { transform: translate3d(-4px, 0, 0); }
  40%, 60% { transform: translate3d(4px, 0, 0); }
}
</style>
