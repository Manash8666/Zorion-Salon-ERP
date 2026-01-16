<template>
  <div class="min-h-screen bg-slate-50 relative overflow-hidden">
    <!-- Background -->
    <div class="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-purple-50 to-transparent -z-10"></div>
    
    <!-- Header -->
    <header class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-display font-bold text-slate-900">Service Catalog</h1>
          <p class="text-slate-500 text-sm mt-1">Manage services and pricing</p>
        </div>
        <button
          @click="showAddModal = true"
          class="px-6 py-3 bg-gradient-to-r from-purple-600 to-purple-500 text-white rounded-xl font-medium shadow-soft hover:shadow-soft-lg transition-all"
        >
          + Add Service
        </button>
      </div>
    </header>

    <!-- Main Content -->
    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      
      <!-- Category Tabs -->
      <div class="mb-6">
        <div class="flex space-x-2 overflow-x-auto pb-2">
          <button
            v-for="cat in categories"
            :key="cat"
            @click="selectedCategory = cat"
            :class="selectedCategory === cat 
              ? 'bg-white text-purple-600 shadow-soft' 
              : 'bg-white/50 text-slate-600 hover:bg-white'"
            class="px-6 py-3 rounded-xl font-medium whitespace-nowrap transition-all"
          >
            {{ cat }}
          </button>
        </div>
      </div>

      <!-- Services Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <GlassCard
          v-for="service in filteredServices"
          :key="service.id"
          :interactive="true"
          class="cursor-pointer group"
        >
          <div class="flex items-start justify-between mb-4">
            <div class="flex-1">
              <h3 class="font-bold text-lg text-slate-800 mb-1">{{ service.name }}</h3>
              <p class="text-sm text-slate-500">{{ service.description }}</p>
            </div>
            
            <div class="flex items-center space-x-2">
              <button
                @click.stop="editService(service)"
                class="opacity-0 group-hover:opacity-100 p-2 rounded-lg bg-slate-50 hover:bg-slate-100 transition-all"
              >
                ✎
              </button>
              <div
                :class="service.is_active ? 'bg-green-100' : 'bg-slate-100'"
                class="w-2 h-2 rounded-full"
              ></div>
            </div>
          </div>
          
          <div class="flex items-center justify-between pt-4 border-t border-slate-100">
            <div>
              <p class="text-xs text-slate-500">Duration</p>
              <p class="font-bold text-slate-800">{{ service.duration }} mins</p>
            </div>
            <div>
              <p class="text-xs text-slate-500">Category</p>
              <p class="text-sm font-medium text-slate-600">{{ service.category }}</p>
            </div>
            <div class="text-right">
              <p class="text-xs text-slate-500">Price</p>
              <p class="text-2xl font-display font-bold text-gradient">₹{{ service.price }}</p>
            </div>
          </div>
          
          <div class="mt-4 flex gap-2">
            <button
              @click.stop="toggleActive(service)"
              :class="service.is_active ? 'bg-green-50 text-green-700' : 'bg-slate-100 text-slate-600'"
              class="flex-1 px-4 py-2 rounded-lg text-sm font-medium hover:opacity-80 transition-all"
            >
              {{ service.is_active ? 'Active' : 'Inactive' }}
            </button>
          </div>
        </GlassCard>
      </div>

      <!-- Empty State -->
      <div v-if="filteredServices.length === 0" class="text-center py-16">
        <div class="w-20 h-20 bg-slate-100 rounded-full mx-auto mb-4 flex items-center justify-center text-4xl">✂️</div>
        <h3 class="text-lg font-bold text-slate-800 mb-2">No services in {{ selectedCategory }}</h3>
        <p class="text-slate-500 mb-6">Add services to this category</p>
        <button
          @click="showAddModal = true"
          class="px-6 py-3 bg-purple-600 text-white rounded-xl font-medium hover:bg-purple-700 transition-all"
        >
          + Add First Service
        </button>
      </div>
    </main>

    <!-- Add/Edit Service Modal -->
    <div
      v-if="showAddModal"
      class="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      @click.self="closeModal"
    >
      <GlassCard class="max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between mb-6">
          <h2 class="text-xl font-display font-bold text-slate-800">{{ editingService ? 'Edit' : 'Add New' }} Service</h2>
          <button @click="closeModal" class="p-2 rounded-lg hover:bg-slate-100 transition-colors">✕</button>
        </div>
        
        <form @submit.prevent="saveService" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-2">Service Name *</label>
            <input
              v-model="formData.name"
              type="text"
              required
              class="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-purple-400 focus:ring-2 focus:ring-purple-100"
              placeholder="e.g., Premium Haircut"
            />
          </div>
          
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-2">Description</label>
            <textarea
              v-model="formData.description"
              rows="2"
              class="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-purple-400 focus:ring-2 focus:ring-purple-100"
              placeholder="Describe the service..."
            ></textarea>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-2">Service Image URL</label>
            <input
              v-model="formData.image_url"
              type="text"
              class="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-purple-400 focus:ring-2 focus:ring-purple-100"
              placeholder="https://example.com/image.jpg"
            />
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-2">Category *</label>
              <select
                v-model="formData.category"
                required
                class="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-purple-400 focus:ring-2 focus:ring-purple-100"
              >
                <option value="">Select...</option>
                <option v-for="cat in categories" :key="cat" :value="cat">{{ cat }}</option>
              </select>
            </div>
            
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-2">Duration (mins) *</label>
              <input
                v-model.number="formData.duration"
                type="number"
                required
                min="15"
                step="15"
                class="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-purple-400 focus:ring-2 focus:ring-purple-100"
                placeholder="30"
              />
            </div>
            
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-2">Price (₹) *</label>
              <input
                v-model.number="formData.price"
                type="number"
                required
                min="0"
                step="50"
                class="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-purple-400 focus:ring-2 focus:ring-purple-100"
                placeholder="500"
              />
            </div>
          </div>
          
          <div class="flex items-center space-x-3">
            <input
              v-model="formData.isActive"
              type="checkbox"
              id="active"
              class="w-4 h-4 text-purple-600 rounded focus:ring-2 focus:ring-purple-100"
            />
            <label for="active" class="text-sm font-medium text-slate-700">Active (available for booking)</label>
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
              class="flex-1 px-6 py-3 bg-gradient-to-r from-purple-600 to-purple-500 text-white rounded-xl font-medium shadow-soft hover:shadow-soft-lg transition-all"
            >
              {{ editingService ? 'Update' : 'Add' }} Service
            </button>
          </div>
        </form>
      </GlassCard>
    </div>
  </div>
</template>

<script setup lang="ts">
// @ts-nocheck - Nuxt auto-imports
import { ref, computed, onMounted } from 'vue'
import GlassCard from '~/components/ui/GlassCard.vue'
import { supabasePublic } from '~/lib/supabase-admin'

definePageMeta({
  layout: false,
  middleware: 'auth'
})

const categories = ['All', 'Hair', 'Skin', 'Nails', 'Spa', 'Makeup']
const selectedCategory = ref('All')
const showAddModal = ref(false)
const editingService = ref(null)
const loading = ref(false)
const services = ref([])

const formData = ref({
  name: '',
  description: '',
  image_url: '',
  category: '',
  duration: 30,
  price: 500,
  isActive: true
})

// Fetch services from Supabase
const fetchServices = async () => {
  loading.value = true
  try {
    const { data, error } = await supabasePublic
      .from('services')
      .select('*')
      .order('category', { ascending: true })

    if (error) throw error
    
    services.value = data || []
  } catch (error) {
    console.error('[Services] Fetch failed:', error)
  } finally {
    loading.value = false
  }
}

// Load services on mount
onMounted(() => {
  fetchServices()
})

const filteredServices = computed(() => {
  if (selectedCategory.value === 'All') return services.value
  return services.value.filter(s => s.category === selectedCategory.value)
})

const editService = (service: any) => {
  editingService.value = service
  formData.value = {
    name: service.name,
    description: service.description || '',
    image_url: service.image_url || '',
    category: service.category,
    duration: service.duration,
    price: service.price,
    isActive: service.is_active
  }
  showAddModal.value = true
}

const toggleActive = async (service: any) => {
  const newStatus = !service.is_active
  try {
    const { error } = await supabasePublic
      .from('services')
      .update({ is_active: newStatus })
      .eq('id', service.id)

    if (error) throw error
    
    service.is_active = newStatus
  } catch (error) {
    console.error('[Services] Toggle failed:', error)
    alert('Failed to update service status')
  }
}

const closeModal = () => {
  showAddModal.value = false
  editingService.value = null
  formData.value = {
    name: '',
    description: '',
    image_url: '',
    category: '',
    duration: 30,
    price: 500,
    isActive: true
  }
}

const saveService = async () => {
  loading.value = true
  try {
    if (editingService.value) {
      // Update existing service
      const { error } = await supabasePublic
        .from('services')
        .update({
          name: formData.value.name,
          description: formData.value.description || null,
          image_url: formData.value.image_url || null,
          category: formData.value.category,
          duration: formData.value.duration,
          price: formData.value.price,
          is_active: formData.value.isActive
        })
        .eq('id', editingService.value.id)

      if (error) throw error
    } else {
      // Add new service
      const { error } = await supabasePublic
        .from('services')
        .insert([{
          name: formData.value.name,
          description: formData.value.description || null,
          image_url: formData.value.image_url || null,
          category: formData.value.category,
          duration: formData.value.duration,
          price: formData.value.price,
          is_active: formData.value.isActive
        }])

      if (error) throw error
    }

    // Refresh services list
    await fetchServices()
    closeModal()
  } catch (error) {
    console.error('[Services] Save failed:', error)
    alert('Failed to save service. Please try again.')
  } finally {
    loading.value = false
  }
}
</script>
