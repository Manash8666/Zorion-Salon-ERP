<template>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    :width="size"
    :height="size"
    :viewBox="viewBox"
    :aria-labelledby="iconName"
    role="presentation"
    class="rondesign-icon"
  >
    <title :id="iconName" lang="en">{{ iconName }} icon</title>
    <g :fill="iconColor">
      <slot />
    </g>
  </svg>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps({
  iconName: {
    type: String,
    default: 'icon'
  },
  width: {
    type: [Number, String],
    default: 24
  },
  height: {
    type: [Number, String],
    default: 24
  },
  iconColor: {
    type: String,
    default: 'currentColor'
  },
  viewBox: {
    type: String,
    default: '0 0 24 24'
  }
})

const size = computed(() => {
  return props.width
})
</script>

<style scoped>
.rondesign-icon {
  display: inline-block;
  vertical-align: middle;
  transition: transform 0.2s cubic-bezier(0.33, 1, 0.68, 1);
}

.rondesign-icon:hover {
  transform: translateY(-1px);
}
</style>
