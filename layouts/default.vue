<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Navigation -->
    <nav class="bg-white shadow-sm border-b border-gray-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between h-16">
          <div class="flex items-center">
            <div class="h-10 w-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center shadow-md">
              <span class="text-xl font-bold text-white">Z</span>
            </div>
            <span class="ml-3 text-xl font-bold text-gray-900">Zorion Salon</span>
          </div>

          <div class="flex items-center space-x-4">
            <div class="flex items-center space-x-3 text-sm">
              <div class="text-right">
                <p class="font-medium text-gray-900">{{ authStore.user?.name }}</p>
                <p class="text-xs text-gray-500 capitalize">{{ authStore.user?.role?.toLowerCase() }}</p>
              </div>
              <div class="h-10 w-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-white font-medium shadow-md">
                {{ authStore.user?.name?.[0] }}
              </div>
            </div>
            <button
              @click="handleLogout"
              class="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>

    <!-- Sidebar + Main Content -->
    <div class="flex">
      <!-- Sidebar -->
      <aside class="w-64 bg-white min-h-screen shadow-sm border-r border-gray-200">
        <nav class="mt-5 px-3 space-y-1">
          <NuxtLink
            v-for="item in navigation"
            :key="item.name"
            :to="item.href"
            class="group flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors"
            active-class="bg-indigo-50 text-indigo-600"
            inactive-class="text-gray-700 hover:bg-gray-50"
          >
            <span class="mr-3" v-html="item.icon"></span>
            {{ item.name }}
          </NuxtLink>
        </nav>
      </aside>

      <!-- Main Content -->
      <main class="flex-1 p-6">
        <slot />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
// @ts-nocheck - Nuxt auto-imports
import { useAuthStore } from '~/stores/auth-store'

const authStore = useAuthStore()
const router = useRouter()

const navigation = [
  { name: 'Dashboard', href: '/', icon: '📊' },
  { name: 'Appointments', href: '/appointments', icon: '📅' },
  { name: 'Customers', href: '/customers', icon: '👥' },
  { name: 'Services', href: '/services', icon: '✂️' },
  { name: 'Invoices', href: '/invoices', icon: '💰' },
  { name: 'Inventory', href: '/inventory', icon: '📦' },
  { name: 'Staff', href: '/staff', icon: '👨‍💼' }
]

const handleLogout = async () => {
  await authStore.logout()
}

// Check authentication on mount
onMounted(() => {
  if (!authStore.isAuthenticated) {
    router.push('/login')
  }
})
</script>
