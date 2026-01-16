<template>
  <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-ind igo-50 via-white to-purple-50 py-12 px-4 sm:px-6 lg:px-8">
    <div class="max-w-md w-full space-y-8">
      <!-- Header -->
      <div class="text-center">
        <div class="mx-auto h-16 w-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
          <span class="text-3xl font-bold text-white">Z</span>
        </div>
        <h2 class="mt-6 text-4xl font-extrabold text-gray-900">
          Zorion Salon ERP
        </h2>
        <p class="mt-2 text-sm text-gray-600">
          Sign in to your account
        </p>
      </div>

      <!-- Login Type Toggle -->
      <div class="flex bg-gray-100 rounded-lg p-1">
        <button
          @click="loginType = 'pin'"
          :class="[
            'flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all',
            loginType === 'pin' 
              ? 'bg-white text-indigo-600 shadow-sm' 
              : 'text-gray-600 hover:text-gray-900'
          ]"
        >
          🔐 Staff PIN
        </button>
        <button
          @click="loginType = 'email'"
          :class="[
            'flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all',
            loginType === 'email' 
              ? 'bg-white text-indigo-600 shadow-sm' 
              : 'text-gray-600 hover:text-gray-900'
          ]"
        >
          ✉️ Owner Login
        </button>
      </div>

      <!-- Login Forms -->
      <div class="bg-white p-8 rounded-2xl shadow-xl">
        <PhoneLogin v-if="loginType === 'pin'" @success="handleLoginSuccess" />
        <EmailLogin v-else @success="handleLoginSuccess" />

        <div class="mt-6 text-center text-xs text-gray-500">
          <p v-if="loginType === 'pin'">
            Staff members: Use your phone number + 6-character PIN
          </p>
          <p v-else>
            Owner: Use your Gmail address to login
          </p>
        </div>
      </div>

      <!-- Offline Indicator -->
      <div v-if="!isOnline" class="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <div class="flex items-center">
          <span class="text-yellow-600 text-xs font-medium">
            ⚠️ You're offline. Only cached logins will work.
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// @ts-nocheck - Nuxt auto-imports
import PhoneLogin from '~/components/PhoneLogin.vue'
import EmailLogin from '~/components/EmailLogin.vue'
import { useAuthStore } from '~/stores/auth-store'

definePageMeta({
  layout: false
})

const authStore = useAuthStore()
const router = useRouter()

const loginType = ref<'pin' | 'email'>('pin')
const isOnline = ref(navigator.onLine)

// Handle successful login
const handleLoginSuccess = (user: any) => {
  router.push(authStore.dashboardRoute)
}

// Update online status
onMounted(() => {
  window.addEventListener('online', () => isOnline.value = true)
  window.addEventListener('offline', () => isOnline.value = false)

  // Redirect if already logged in
  if (authStore.isAuthenticated) {
    router.push(authStore.dashboardRoute)
  }
})
</script>
