<template>
  <div class="min-h-screen bg-slate-50 relative overflow-hidden font-sans">
    <!-- Background Decor -->
    <div class="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-primary-50 to-transparent -z-10"></div>

    <!-- Header -->
    <header class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-display font-bold text-slate-900">Staff Management</h1>
          <p class="text-slate-500 text-sm mt-1">Manage team members, roles & permissions</p>
        </div>
        <button
          @click="showAddModal = true"
          class="px-6 py-3 bg-gradient-to-r from-primary-600 to-primary-500 text-white rounded-xl font-medium shadow-soft hover:shadow-soft-lg transition-all"
        >
          + Add Staff Member
        </button>
      </div>
    </header>

    <!-- Main Content -->
    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      
      <!-- Stats -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <GlassCard>
          <p class="text-sm text-slate-500">Total Staff</p>
          <p class="text-3xl font-display font-bold text-slate-800 mt-1">{{ staffList.length }}</p>
        </GlassCard>
        <GlassCard>
          <p class="text-sm text-slate-500">Active Now</p>
          <p class="text-3xl font-display font-bold text-green-600 mt-1">5</p>
        </GlassCard>
        <GlassCard>
          <p class="text-sm text-slate-500">Avg. Commission</p>
          <p class="text-3xl font-display font-bold text-secondary-600 mt-1">12%</p>
        </GlassCard>
        <GlassCard>
          <p class="text-sm text-slate-500">Total Payroll</p>
          <p class="text-3xl font-display font-bold text-slate-800 mt-1">₹1.2L</p>
        </GlassCard>
      </div>

      <!-- Staff Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <GlassCard
          v-for="member in staffList"
          :key="member.id"
          class="relative group"
        >
          <div class="flex items-start justify-between mb-4">
            <div class="flex items-center space-x-3">
              <div class="w-12 h-12 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-bold text-lg shadow-md">
                {{ member.name.charAt(0) }}
              </div>
              <div>
                <h3 class="font-bold text-slate-800">{{ member.name }}</h3>
                <p class="text-xs text-slate-500">{{ member.phone }}</p>
              </div>
            </div>
            
            <span :class="getRoleBadge(member.role)" class="px-2 py-1 text-xs font-bold rounded-full capitalize">
              {{ member.role }}
            </span>
          </div>
          
          <div class="space-y-3 text-sm py-2 border-t border-b border-slate-100 my-4">
            <div class="flex justify-between">
              <span class="text-slate-600">Commission Rate</span>
              <span class="font-bold text-slate-800">{{ member.commission_rate || 0 }}%</span>
            </div>
            <div class="flex justify-between">
              <span class="text-slate-600">Joined</span>
              <span class="font-medium text-slate-800">{{ new Date(member.created_at).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }) }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-slate-600">PIN Access</span>
              <span class="text-green-600 font-bold">Enabled</span>
            </div>
          </div>
          
          <div class="flex gap-2">
            <button
              @click="editStaff(member)"
              class="flex-1 py-2 rounded-lg bg-slate-50 text-slate-700 font-medium hover:bg-slate-100 transition-colors"
            >
              Edit Details
            </button>
            <button
              @click="resetPin(member)"
              class="flex-1 py-2 rounded-lg bg-red-50 text-red-600 font-medium hover:bg-red-100 transition-colors"
            >
              Reset PIN
            </button>
          </div>
        </GlassCard>
      </div>
    </main>

    <!-- Add/Edit Staff Modal -->
    <div
      v-if="showAddModal"
      class="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      @click.self="closeModal"
    >
      <GlassCard class="max-w-2xl w-full">
        <div class="flex items-center justify-between mb-6">
          <h2 class="text-xl font-display font-bold text-slate-800">{{ editingMember ? 'Edit' : 'Add New' }} Staff</h2>
          <button @click="closeModal" class="p-2 rounded-lg hover:bg-slate-100">✕</button>
        </div>
        
        <form @submit.prevent="saveStaff" class="space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-2">Full Name *</label>
              <input
                v-model="formData.name"
                type="text"
                required
                class="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
              />
            </div>
            
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-2">Phone Number *</label>
              <input
                v-model="formData.phone"
                type="tel"
                required
                class="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
              />
            </div>
          </div>
          
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-2">Role *</label>
              <select
                v-model="formData.role"
                required
                class="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
              >
                <option value="stylist">Stylist</option>
                <option value="receptionist">Receptionist</option>
                <option value="admin">Admin</option>
                <option value="manager">Manager</option>
              </select>
            </div>
            
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-2">Commission Rate (%)</label>
              <input
                v-model.number="formData.commission"
                type="number"
                min="0"
                max="100"
                class="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
              />
            </div>
          </div>
          
          <div v-if="!editingMember">
            <label class="block text-sm font-medium text-slate-700 mb-2">Initial PIN *</label>
            <input
              v-model="formData.pin"
              type="text"
              required
              pattern="[A-Z][#@$][0-9]{4}"
              placeholder="Format: A#1234"
              class="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
            />
            <p class="text-xs text-slate-500 mt-1">Must start with Uppercase letter, then symbol (#@$), then 4 unique digits.</p>
          </div>
          
          <div class="flex gap-3 pt-4">
            <button
              type="button"
              @click="closeModal"
              class="flex-1 px-6 py-3 bg-white border border-slate-200 text-slate-700 rounded-xl font-medium hover:bg-slate-50 transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              class="flex-1 px-6 py-3 bg-gradient-to-r from-primary-600 to-primary-500 text-white rounded-xl font-medium shadow-soft hover:shadow-soft-lg transition-all"
            >
              {{ editingMember ? 'Update' : 'Create' }} Account
            </button>
          </div>
        </form>
      </GlassCard>
    </div>
  </div>
</template>

<script setup lang="ts">
// @ts-nocheck - Nuxt auto-imports
import { ref, onMounted } from 'vue'
import GlassCard from '~/components/ui/GlassCard.vue'
import { supabaseAdmin } from '~/lib/supabase-admin'

definePageMeta({
  layout: false,
  middleware: 'auth'
})

const showAddModal = ref(false)
const editingMember = ref(null)
const loading = ref(false)
const staffList = ref([])

const formData = ref({
  name: '',
  phone: '',
  role: 'stylist',
  commission: 10,
  pin: ''
})

// Hash PIN using SHA-256
const hashPin = async (pin: string) => {
  const encoder = new TextEncoder()
  const data = encoder.encode(pin)
  const hash = await crypto.subtle.digest('SHA-256', data)
  const hashArray = Array.from(new Uint8Array(hash))
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
}

// Fetch staff from Supabase
const fetchStaff = async () => {
  loading.value = true
  try {
    const { data, error } = await supabaseAdmin
      .from('users')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw error
    
    staffList.value = data || []
  } catch (error) {
    console.error('[Staff] Fetch failed:', error)
  } finally {
    loading.value = false
  }
}

// Load staff on mount
onMounted(() => {
  fetchStaff()
})

const getRoleBadge = (role: string) => {
  const colors = {
    stylist: 'bg-purple-100 text-purple-700',
    receptionist: 'bg-blue-100 text-blue-700',
    admin: 'bg-red-100 text-red-700',
    manager: 'bg-orange-100 text-orange-700',
    owner: 'bg-green-100 text-green-700'
  }
  return colors[role] || 'bg-gray-100 text-gray-700'
}

const editStaff = (member: any) => {
  editingMember.value = member
  formData.value = { 
    name: member.name,
    phone: member.phone,
    role: member.role,
    commission: member.commission_rate || 0,
    pin: '' 
  }
  showAddModal.value = true
}

const resetPin = async (member: any) => {
  const newPin = prompt(`Enter NEW PIN for ${member.name}:\nFormat: A#1234 (Letter + Symbol + 4 digits)`)
  
  if (!newPin) return
  
  // Validate PIN format
  const pinRegex = /^[A-Z][#@$][0-9]{4}$/
  if (!pinRegex.test(newPin)) {
    alert('Invalid PIN format! Must be: Uppercase letter, symbol (#@$), then 4 unique digits.')
    return
  }
  
  try {
    const hashedPin = await hashPin(newPin)
    
    const { error } = await supabaseAdmin
      .from('users')
      .update({ pin_hash: hashedPin })
      .eq('id', member.id)

    if (error) throw error
    
    alert(`PIN reset successful for ${member.name}`)
  } catch (error) {
    console.error('[Staff] PIN reset failed:', error)
    alert('Failed to reset PIN. Please try again.')
  }
}

const closeModal = () => {
  showAddModal.value = false
  editingMember.value = null
  formData.value = {
    name: '',
    phone: '',
    role: 'stylist',
    commission: 10,
    pin: ''
  }
}

const saveStaff = async () => {
  loading.value = true
  try {
    if (editingMember.value) {
      // Update existing staff
      const { error } = await supabaseAdmin
        .from('users')
        .update({
          name: formData.value.name,
          phone: formData.value.phone,
          role: formData.value.role,
          commission_rate: formData.value.commission
        })
        .eq('id', editingMember.value.id)

      if (error) throw error
    } else {
      // Add new staff member with hashed PIN
      const hashedPin = await hashPin(formData.value.pin)
      
      const { error } = await supabaseAdmin
        .from('users')
        .insert([{
          name: formData.value.name,
          phone: formData.value.phone,
          role: formData.value.role,
          commission_rate: formData.value.commission,
          pin_hash: hashedPin,
          email: null // PIN-based login doesn't require email
        }])

      if (error) throw error
    }

    // Refresh staff list
    await fetchStaff()
    closeModal()
  } catch (error) {
    console.error('[Staff] Save failed:', error)
    alert('Failed to save staff member. Please try again.')
  } finally {
    loading.value = false
  }
}
</script>
