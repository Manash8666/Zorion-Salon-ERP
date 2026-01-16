<template>
  <div class="space-y-6">
    <div v-if="errorMessage" class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
      {{ errorMessage }}
    </div>

    <div class="space-y-5">
      <div>
        <label for="phone" class="block text-sm font-medium text-gray-700 mb-1">
          Mobile Number
        </label>
        <div class="flex">
          <span class="inline-flex items-center px-3 text-sm text-gray-900 bg-gray-50 border border-r-0 border-gray-300 rounded-l-lg">
            +91
          </span>
          <input
            id="phone"
            v-model="phoneNumber"
            type="tel"
            maxlength="10"
            pattern="[0-9]{10}"
            required
            class="flex-1 appearance-none relative block w-full px-4 py-3 border border-gray-300 placeholder-gray-400 text-gray-900 rounded-r-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            placeholder="9876543210"
            @input="validatePhone"
          />
        </div>
      </div>

      <div>
        <label for="pin" class="block text-sm font-medium text-gray-700 mb-1">
          PIN Code
        </label>
        <input
          id="pin"
          v-model="pin"
          type="password"
          maxlength="6"
          required
          class="appearance-none relative block w-full px-4 py-3 border border-gray-300 placeholder-gray-400 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-center text-lg tracking-widest font-mono"
          placeholder="A#5654"
          @input="validatePin"
        />
        <p class="mt-1 text-xs text-gray-500">
          Format: 1 Letter + 1 Symbol + 4 Digits (e.g., A#5654)
        </p>
        <div v-if="pin && !isPinValid" class="mt-1 text-xs text-red-600">
          ⚠️ {{ pinError }}
        </div>
      </div>
    </div>

    <div class="flex items-center justify-between">
      <div class="flex items-center">
        <input
          id="remember-me"
          v-model="rememberMe"
          name="remember-me"
          type="checkbox"
          class="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
        />
        <label for="remember-me" class="ml-2 block text-sm text-gray-700">
          Remember me
        </label>
      </div>
    </div>

    <button
      type="button"
      @click="handleLogin"
      :disabled="!isFormValid || loading"
      class="w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
    >
      <span v-if="!loading">Sign in</span>
      <span v-else class="flex items-center">
        <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        Signing in...
      </span>
    </button>
  </div>
</template>

<script setup lang="ts">
// @ts-nocheck - Nuxt auto-imports
import { useAuthStore } from '~/stores/auth-store'

const authStore = useAuthStore()
const emit = defineEmits(['success', 'error'])

const phoneNumber = ref('')
const pin = ref('')
const rememberMe = ref(true)
const loading = ref(false)
const errorMessage = ref('')
const pinError = ref('')

// Validate phone number (Indian format)
const isPhoneValid = computed(() => {
  return /^[6-9][0-9]{9}$/.test(phoneNumber.value)
})

const validatePhone = () => {
  phoneNumber.value = phoneNumber.value.replace(/[^0-9]/g, '').slice(0, 10)
}

// Validate PIN format: 1 uppercase letter + 1 special char + 4 non-repeating digits
const isPinValid = computed(() => {
  if (pin.value.length !== 6) {
    pinError.value = 'PIN must be exactly 6 characters'
    return false
  }

  // Check format: Letter + Symbol + 4 digits
  const pinRegex = /^[A-Z][!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?][0-9]{4}$/
  if (!pinRegex.test(pin.value)) {
    pinError.value = 'Format: 1 Letter + 1 Symbol + 4 Digits (e.g., A#5654)'
    return false
  }

  // Check no repeating digits in last 4 characters
  const digits = pin.value.slice(2)
  const uniqueDigits = new Set(digits.split(''))
  if (uniqueDigits.size !== 4) {
    pinError.value = 'Digits cannot repeat'
    return false
  }

  pinError.value = ''
  return true
})

const validatePin = () => {
  // Allow only valid characters
  pin.value = pin.value.toUpperCase().slice(0, 6)
}

const isFormValid = computed(() => {
  return isPhoneValid.value && isPinValid.value
})

const handleLogin = async () => {
  if (!isFormValid.value) return

  loading.value = true
  errorMessage.value = ''

  try {
    const fullPhone = `+91${phoneNumber.value}`
    const result = await authStore.loginWithPin(fullPhone, pin.value)

    if (result.success) {
      emit('success', result.user)
    } else {
      errorMessage.value = result.error || 'Invalid phone number or PIN'
    }
  } catch (error: any) {
    errorMessage.value = error.message || 'Login failed. Please try again.'
  } finally {
    loading.value = false
  }
}
</script>
