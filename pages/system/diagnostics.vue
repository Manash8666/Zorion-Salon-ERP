// File: pages/system/diagnostics.vue
<template>
  <div v-if="authenticated" class="min-h-screen bg-slate-50 p-8">
    <div class="max-w-6xl mx-auto">
      <div class="bg-white rounded-xl shadow-soft p-6 mb-6">
        <h1 class="text-2xl font-bold text-slate-900 mb-2">System Diagnostics</h1>
        <p class="text-sm text-slate-500">Administrative access • {{ currentTime }}</p>
      </div>

      <!-- Hidden admin interface -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div class="bg-white rounded-xl shadow-soft p-6">
          <h2 class="text-lg font-bold text-slate-800 mb-4">Data Management</h2>
          <div class="space-y-3">
            <button 
              @click="viewAllSubmissions"
              class="w-full px-4 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              📊 View All Submissions
            </button>
            <button 
              @click="viewPriorityList"
              class="w-full px-4 py-3 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 transition-colors"
            >
              ⭐ View Priority List
            </button>
          </div>
        </div>

        <div class="bg-white rounded-xl shadow-soft p-6">
          <h2 class="text-lg font-bold text-slate-800 mb-4">System Operations</h2>
          <div class="space-y-3">
            <button 
              @click="runSystemQuery"
              class="w-full px-4 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors"
            >
              🔧 Run Maintenance Query
            </button>
            <button 
              @click="exportData"
              class="w-full px-4 py-3 bg-orange-600 text-white rounded-lg font-medium hover:bg-orange-700 transition-colors"
            >
              💾 Export Data
            </button>
          </div>
        </div>
      </div>

      <!-- Results Display -->
      <div v-if="queryResults" class="bg-white rounded-xl shadow-soft p-6 mt-6">
        <h2 class="text-lg font-bold text-slate-800 mb-4">Results</h2>
        <pre class="bg-slate-50 p-4 rounded-lg overflow-auto text-sm">{{ queryResults }}</pre>
      </div>
    </div>
  </div>
  
  <div v-else class="min-h-screen flex items-center justify-center bg-slate-900">
    <div class="text-center">
      <h1 class="text-6xl font-bold text-slate-700 mb-4">404</h1>
      <p class="text-slate-500">Page not found</p>
    </div>
  </div>
</template>

<script setup lang="ts">
// @ts-nocheck - Nuxt auto-imports
import { ref, onMounted } from 'vue'

const sysCookie = useCookie('sys_diag')
const authenticated = ref(false)
const queryResults = ref<any>(null)
const currentTime = new Date().toLocaleString()

onMounted(() => {
  // A basic check for the presence and format of the token
  if (sysCookie.value && typeof sysCookie.value === 'string') {
    try {
      const tokenData = JSON.parse(Buffer.from(sysCookie.value, 'base64url').toString())
      // Optional: add expiry check (e.g., tokenData.t > 24 hours ago)
      const tokenAge = Date.now() - tokenData.t
      const maxAge = 24 * 60 * 60 * 1000 // 24 hours
      
      if (tokenData.v === 'sys' && tokenAge < maxAge) {
        authenticated.value = true
        return
      }
    } catch (e) {
      // Invalid token format
      console.warn('Invalid token format')
    }
  }
  // If any check fails, clear the cookie and show no access
  sysCookie.value = null
})

const viewAllSubmissions = async () => {
  try {
    const data = await $fetch('/api/diagnostics/submissions')
    queryResults.value = data
  } catch (error) {
    queryResults.value = { error: 'Failed to fetch submissions' }
  }
}

const viewPriorityList = async () => {
  try {
    const data = await $fetch('/api/diagnostics/priority')
    queryResults.value = data
  } catch (error) {
    queryResults.value = { error: 'Failed to fetch priority list' }
  }
}

const runSystemQuery = async () => {
  try {
    const data = await $fetch('/api/diagnostics/query', { method: 'POST' })
    queryResults.value = data
  } catch (error) {
    queryResults.value = { error: 'Query execution failed' }
  }
}

const exportData = async () => {
  try {
    const data = await $fetch('/api/diagnostics/export')
    // Trigger download
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `system-export-${Date.now()}.json`
    a.click()
    queryResults.value = { success: 'Data exported successfully' }
  } catch (error) {
    queryResults.value = { error: 'Export failed' }
  }
}
</script>
