<template>
  <div class="min-h-screen flex flex-col items-center justify-center bg-slate-50 px-4">
    <div class="w-full max-w-sm text-center">
      <!-- Illustration -->
      <div class="mb-8 flex justify-center">
        <img src="/offline-illustration.png" alt="Offline Mode" class="w-64 h-auto drop-shadow-xl" />
      </div>

      <h1 class="text-2xl font-display font-bold text-slate-800 mb-2">You are Offline</h1>
      <p class="text-slate-500 mb-8">
        It seems you've lost internet connection. Don't worry, you can still view your schedule and existing data.
      </p>

      <button 
        @click="reload" 
        class="w-full px-6 py-3 bg-slate-800 text-white rounded-xl font-medium hover:bg-slate-900 transition-colors shadow-lg hover:shadow-xl active:scale-[0.98] transform"
      >
        Try Again
      </button>

      <div class="mt-6">
        <NuxtLink to="/dashboard" class="text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors">
          Go to Dashboard
        </NuxtLink>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const reload = () => {
    window.location.reload()
}
</script>
