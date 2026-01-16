<template>
  <div 
    class="relative overflow-hidden rounded-3xl transition-all duration-300"
    :class="[
      variant === 'glass' ? 'bg-white/70 backdrop-blur-xl border border-white/40 shadow-glass' : '',
      variant === 'solid' ? 'bg-white shadow-soft-lg' : '',
      interactive ? 'hover:-translate-y-1 hover:shadow-soft-lg cursor-pointer group' : '',
      padding ? 'p-6' : '',
      className
    ]"
  >
    <!-- Optional Gradient Glow Effect -->
    <div 
      v-if="glow" 
      class="absolute -top-20 -right-20 w-40 h-40 bg-primary-400/20 rounded-full blur-3xl group-hover:bg-primary-400/30 transition-all duration-700"
    ></div>

    <!-- Content -->
    <div class="relative z-10">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps({
  variant: {
    type: String as PropType<'glass' | 'solid' | 'transparent'>,
    default: 'glass'
  },
  interactive: {
    type: Boolean,
    default: false
  },
  padding: {
    type: Boolean,
    default: true
  },
  glow: {
    type: Boolean,
    default: false
  },
  className: {
    type: String,
    default: ''
  }
})
</script>
