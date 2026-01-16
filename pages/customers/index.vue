<template>
  <div class="min-h-screen bg-slate-50 relative overflow-hidden">
    <!-- Background -->
    <div class="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-secondary-50 to-transparent -z-10"></div>
    <div class="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-secondary-200/30 rounded-full blur-3xl -z-10"></div>
    
    <!-- Header -->
    <header class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-display font-bold text-slate-900">Customers</h1>
          <p class="text-slate-500 text-sm mt-1">Manage customer profiles</p>
        </div>
        <button
          @click="showAddModal = true"
          class="px-6 py-3 bg-gradient-to-r from-secondary-600 to-secondary-500 text-white rounded-xl font-medium shadow-soft hover:shadow-soft-lg transition-all"
        >
          + Add Customer
        </button>
      </div>
    </header>

    <!-- Main Content -->
    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      
      <!-- Search & Filters -->
      <div class="mb-6">
        <GlassCard :padding="false" class="p-4 flex flex-col sm:flex-row gap-4">
          <div class="flex-1">
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Search by name, phone, or email..."
              class="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-secondary-400 focus:ring-2 focus:ring-secondary-100 transition-all"
            />
          </div>
          
          <select
            v-model="sortBy"
            class="px-4 py-3 rounded-xl border border-slate-200 focus:border-secondary-400 focus:ring-2 focus:ring-secondary-100"
          >
            <option value="name">Sort by Name</option>
            <option value="recent">Recently Added</option>
            <option value="appointments">Most Appointments</option>
          </select>
        </GlassCard>
      </div>

      <!-- Stats Row -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <GlassCard>
          <p class="text-sm text-slate-500">Total Customers</p>
          <p class="text-3xl font-display font-bold text-slate-800 mt-1">{{ filteredCustomers.length }}</p>
        </GlassCard>
        <GlassCard>
          <p class="text-sm text-slate-500">New This Month</p>
          <p class="text-3xl font-display font-bold text-secondary-600 mt-1">12</p>
        </GlassCard>
        <GlassCard>
          <p class="text-sm text-slate-500">Active</p>
          <p class="text-3xl font-display font-bold text-green-600 mt-1">89%</p>
        </GlassCard>
        <GlassCard>
          <p class="text-sm text-slate-500">VIP Customers</p>
          <p class="text-3xl font-display font-bold text-purple-600 mt-1">24</p>
        </GlassCard>
      </div>

      <!-- Customer Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <GlassCard
          v-for="customer in filteredCustomers"
          :key="customer.id"
          :interactive="true"
          class="cursor-pointer"
          @click="viewCustomer(customer)"
        >
          <div class="flex items-start justify-between mb-4">
            <div class="flex items-center space-x-3">
              <div class="w-12 h-12 rounded-full bg-gradient-to-br from-secondary-400 to-secondary-600 flex items-center justify-center text-white font-bold text-lg">
                {{ customer.name.charAt(0) }}
              </div>
              <div>
                <h3 class="font-bold text-slate-800">{{ customer.name }}</h3>
                <p class="text-xs text-slate-500">Customer since {{ new Date(customer.created_at).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }) }}</p>
              </div>
            </div>
            
            <span v-if="customer.is_vip" class="px-2 py-1 bg-purple-100 text-purple-700 text-xs font-bold rounded-full">
              VIP
            </span>
          </div>
          
          <div class="space-y-2 text-sm">
            <div class="flex items-center text-slate-600">
              <span class="w-4">📱</span>
              <span class="ml-2">{{ customer.phone }}</span>
            </div>
            <div class="flex items-center text-slate-600">
              <span class="w-4">✉️</span>
              <span class="ml-2 truncate">{{ customer.email }}</span>
            </div>
          </div>
          
          <div class="mt-4 pt-4 border-t border-slate-100 flex justify-between items-center">
            <div>
              <p class="text-xs text-slate-500">Total Visits</p>
              <p class="font-bold text-slate-800">{{ customer.total_visits || 0 }}</p>
            </div>
            <div>
              <p class="text-xs text-slate-500">Total Spent</p>
              <p class="font-bold text-secondary-600">₹{{ customer.total_spent || 0 }}</p>
            </div>
            <button
              @click.stop="editCustomer(customer)"
              class="p-2 rounded-lg bg-slate-50 hover:bg-slate-100 transition-colors"
            >
              ✎
            </button>
          </div>
        </GlassCard>
      </div>

      <!-- Empty State -->
      <div v-if="filteredCustomers.length === 0" class="text-center py-16">
        <div class="w-20 h-20 bg-slate-100 rounded-full mx-auto mb-4 flex items-center justify-center text-4xl">👥</div>
        <h3 class="text-lg font-bold text-slate-800 mb-2">No customers found</h3>
        <p class="text-slate-500 mb-6">Try adjusting your search or add a new customer</p>
        <button
          @click="showAddModal = true"
          class="px-6 py-3 bg-secondary-600 text-white rounded-xl font-medium hover:bg-secondary-700 transition-all"
        >
          + Add First Customer
        </button>
      </div>
    </main>

    <!-- Add Customer Modal -->
    <div
      v-if="showAddModal"
      class="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      @click.self="showAddModal = false"
    >
      <GlassCard class="max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between mb-6">
          <h2 class="text-xl font-display font-bold text-slate-800">Add New Customer</h2>
          <button
            @click="showAddModal = false"
            class="p-2 rounded-lg hover:bg-slate-100 transition-colors"
          >
            ✕
          </button>
        </div>
        
        <NewCustomerForm @success="onCustomerAdded" />
      </GlassCard>
    </div>
  </div>
</template>

<script setup lang="ts">
// @ts-nocheck - Nuxt auto-imports
import { ref, computed, onMounted } from 'vue'
import GlassCard from '~/components/ui/GlassCard.vue'
import NewCustomerForm from '~/components/NewCustomerForm.vue'
import { supabasePublic } from '~/lib/supabase-admin'

definePageMeta({
  layout: false,
  middleware: 'auth'
})

const searchQuery = ref('')
const sortBy = ref('name')
const showAddModal = ref(false)
const loading = ref(false)
const customers = ref([])

const newCustomer = ref({
  name: '',
  phone: '',
  email: '',
  dob: '',
  gender: '',
  notes: '',
  isVIP: false
})

// Fetch customers from Supabase
const fetchCustomers = async () => {
  loading.value = true
  try {
    const { data, error } = await supabasePublic
      .from('customers')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw error
    
    customers.value = data || []
  } catch (error) {
    console.error('[Customers] Fetch failed:', error)
  } finally {
    loading.value = false
  }
}

// Load customers on mount
onMounted(() => {
  fetchCustomers()
})

const filteredCustomers = computed(() => {
  let filtered = customers.value
  
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(c => 
      c.name?.toLowerCase().includes(query) ||
      c.phone?.includes(query) ||
      c.email?.toLowerCase().includes(query)
    )
  }
  
  // Sorting
  if (sortBy.value === 'name') {
    filtered = [...filtered].sort((a, b) => a.name.localeCompare(b.name))
  } else if (sortBy.value === 'appointments') {
    filtered = [...filtered].sort((a, b) => (b.total_visits || 0) - (a.total_visits || 0))
  } else if (sortBy.value === 'recent') {
    filtered = [...filtered].sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
  }
  
  return filtered
})

const viewCustomer = (customer: any) => {
  navigateTo(`/customers/${customer.id}`)
}

const editCustomer = (customer: any) => {
  // Navigate to detail page for editing
  navigateTo(`/customers/${customer.id}`)
}

// Handle successful customer addition
const onCustomerAdded = async () => {
  await fetchCustomers()
  showAddModal.value = false
}
</script>
