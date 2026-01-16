<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>

<script setup lang="ts">
// @ts-nocheck - Nuxt auto-imports
import { useAuthStore } from '~/stores/auth-store'
import '@fontsource/inter'
import '@fontsource/outfit'
import '@fontsource/plus-jakarta-sans'
import '~/assets/css/main.css'

const authStore = useAuthStore()

// Initialize auth on app mount
onMounted(async () => {
  await authStore.initialize()
})
</script>
