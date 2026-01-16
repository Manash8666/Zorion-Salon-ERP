<template>
  <div>
    <div class="mb-6">
      <h1 class="text-3xl font-bold text-gray-900">Dashboard</h1>
      <p class="text-gray-600 mt-1">Welcome back, {{ authStore.user?.name }}!</p>
    </div>

    <!-- Stats Grid -->
    <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-8">
      <div v-for="stat in stats" :key="stat.name" class="bg-white overflow-hidden rounded-xl shadow-sm hover:shadow-md transition-shadow border border-gray-100">
        <div class="p-5">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <div class="h-12 w-12 rounded-lg flex items-center justify-center text-2xl" :class="stat.bgColor">
                {{ stat.icon }}
              </div>
            </div>
            <div class="ml-5 w-0 flex-1">
              <dl>
                <dt class="text-sm font-medium text-gray-500 truncate">
                  {{ stat.name }}
                </dt>
                <dd class="flex items-baseline">
                  <div class="text-2xl font-semibold text-gray-900">
                    {{ stat.value }}
                  </div>
                </dd>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Quick Actions -->
    <div class="bg-white rounded-xl shadow-sm p-6 mb-8 border border-gray-100">
      <h2 class="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <NuxtLink
          to="/appointments?action=new"
          class="flex items-center p-4 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg hover:from-indigo-100 hover:to-purple-100 transition-colors border border-indigo-100"
        >
          <span class=" text-2xl mr-3">📅</span>
          <span class="font-medium text-gray-900">New Appointment</span>
        </NuxtLink>
        <NuxtLink
          to="/customers?action=new"
          class="flex items-center p-4 bg-gradient-to-r from-green-50 to-teal-50 rounded-lg hover:from-green-100 hover:to-teal-100 transition-colors border border-green-100"
        >
          <span class="text-2xl mr-3">👤</span>
          <span class="font-medium text-gray-900">Add Customer</span>
        </NuxtLink>
        <NuxtLink
          to="/invoices"
          class="flex items-center p-4 bg-gradient-to-r from-amber-50 to-orange-50 rounded-lg hover:from-amber-100 hover:to-orange-100 transition-colors border border-amber-100"
        >
          <span class="text-2xl mr-3">💰</span>
          <span class="font-medium text-gray-900">View Invoices</span>
        </NuxtLink>
      </div>
    </div>

    <!-- Recent Activity -->
    <div class="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
      <h2 class="text-xl font-semibold text-gray-900 mb-4">Today's Appointments</h2>
      <div class="text-center py-12 text-gray-500">
        <p class="text-sm">Connect Supabase to see upcoming appointments</p>
        <p class="text-xs mt-2">Add your Supabase credentials to .env to get started</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// @ts-nocheck - Nuxt auto-imports
import { useAuthStore } from '~/stores/auth-store'

definePageMeta({
  middleware: ['auth']
})

const authStore = useAuthStore()
const router = useRouter()

// Redirect to role-specific dashboard
const role = authStore.userRole
if (role === 'OWNER') router.push('/dashboard/owner')
else if (role === 'ADMIN') router.push('/dashboard/admin')
else if (role === 'RECEPTIONIST') router.push('/dashboard/reception')
else if (role === 'EMPLOYEE') router.push('/dashboard/employee')

const stats = ref([
  { name: 'Total Appointments', value: '--', icon: '📅', bgColor: 'bg-indigo-100' },
  { name: 'Active Customers', value: '--', icon: '👥', bgColor: 'bg-green-100' },
  { name: 'Revenue (INR)', value: '--', icon: '💰', bgColor: 'bg-amber-100' },
  { name: 'Services', value: '--', icon: '✂️', bgColor: 'bg-purple-100' }
])

// In a real app, fetch dashboard data here
onMounted(() => {
  // Page redirects based on role; no data fetch needed here.
})
</script>
