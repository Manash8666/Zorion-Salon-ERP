<template>
  <div class="min-h-screen bg-slate-50 relative overflow-hidden">
    <!-- Background -->
    <div class="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-primary-50 to-transparent -z-10"></div>
    
    <!-- Header -->
    <header class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-display font-bold text-slate-900">Inventory</h1>
          <p class="text-slate-500 text-sm mt-1">Manage products and stock levels</p>
        </div>
        <button
          @click="openModal()"
          class="px-6 py-3 bg-gradient-to-r from-primary-600 to-primary-500 text-white rounded-xl font-medium shadow-soft hover:shadow-soft-lg transition-all"
        >
          + Add Product
        </button>
      </div>
    </header>

    <!-- Main Content -->
    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      
      <!-- Stats -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <GlassCard>
          <p class="text-sm text-slate-500">Total Products</p>
          <p class="text-3xl font-display font-bold text-slate-800 mt-1">{{ products.length }}</p>
        </GlassCard>
        <GlassCard>
          <p class="text-sm text-slate-500">Low Stock Items</p>
          <p class="text-3xl font-display font-bold text-orange-600 mt-1">{{ lowStockCount }}</p>
        </GlassCard>
        <GlassCard>
          <p class="text-sm text-slate-500">Total Value</p>
          <p class="text-3xl font-display font-bold text-green-600 mt-1">₹{{ totalValue }}</p>
        </GlassCard>
        <GlassCard>
          <p class="text-sm text-slate-500">Categories</p>
          <p class="text-3xl font-display font-bold text-slate-800 mt-1">{{ categories.length }}</p>
        </GlassCard>
      </div>

      <!-- Filters -->
      <div class="mb-6 flex gap-3">
        <select
          v-model="filterCategory"
          class="px-4 py-2 rounded-xl border border-slate-200 text-sm focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
        >
          <option value="all">All Categories</option>
          <option v-for="cat in categories" :key="cat" :value="cat">{{ cat }}</option>
        </select>
        
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Search products..."
          class="flex-1 px-4 py-2 rounded-xl border border-slate-200 text-sm focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
        />
      </div>

      <!-- Product List -->
      <GlassCard>
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="border-b border-slate-100">
                <th class="text-left py-3 px-4 text-sm font-bold text-slate-700">Product Name</th>
                <th class="text-left py-3 px-4 text-sm font-bold text-slate-700">Brand</th>
                <th class="text-left py-3 px-4 text-sm font-bold text-slate-700">Category</th>
                <th class="text-left py-3 px-4 text-sm font-bold text-slate-700">Stock</th>
                <th class="text-left py-3 px-4 text-sm font-bold text-slate-700">Price</th>
                <th class="text-left py-3 px-4 text-sm font-bold text-slate-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="loading" class="animate-pulse">
                <td colspan="6" class="py-12 text-center text-slate-400">Loading products...</td>
              </tr>
              <tr v-else-if="filteredProducts.length === 0">
                <td colspan="6" class="py-12 text-center text-slate-400">No products found</td>
              </tr>
              <tr
                v-for="product in filteredProducts"
                :key="product.id"
                class="border-b border-slate-50 hover:bg-slate-50 transition-colors"
              >
                <td class="py-4 px-4">
                  <p class="font-bold text-slate-800">{{ product.name }}</p>
                  <p class="text-xs text-slate-500">{{ product.description }}</p>
                </td>
                <td class="py-4 px-4 text-sm text-slate-600">{{ product.brand || '-' }}</td>
                <td class="py-4 px-4">
                  <span class="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-medium">
                    {{ product.category }}
                  </span>
                </td>
                <td class="py-4 px-4">
                  <div class="flex items-center space-x-2">
                    <span 
                      class="font-mono font-bold"
                      :class="product.quantity_in_stock <= product.reorder_level ? 'text-red-500' : 'text-slate-800'"
                    >
                      {{ product.quantity_in_stock }}
                    </span>
                    <span v-if="product.quantity_in_stock <= product.reorder_level" class="text-xs text-red-500 bg-red-50 px-2 py-0.5 rounded">Low</span>
                  </div>
                </td>
                <td class="py-4 px-4">
                  <span class="font-bold text-slate-800">₹{{ product.unit_price }}</span>
                </td>
                <td class="py-4 px-4">
                  <div class="flex space-x-2">
                    <button
                      @click="openModal(product)"
                      class="p-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
                    >
                      ✎
                    </button>
                    <button
                      @click="deleteProduct(product.id)"
                      class="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                    >
                      ✕
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </GlassCard>
    </main>

    <!-- Product Modal -->
    <div
      v-if="showModal"
      class="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      @click.self="showModal = false"
    >
      <GlassCard class="max-w-lg w-full">
        <div class="flex items-center justify-between mb-6">
          <h2 class="text-xl font-display font-bold text-slate-800">
            {{ isEditing ? 'Edit Product' : 'Add New Product' }}
          </h2>
          <button @click="showModal = false" class="p-2 rounded-lg hover:bg-slate-100">✕</button>
        </div>
        
        <form @submit.prevent="saveProduct" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Product Name *</label>
            <input
              v-model="form.name"
              type="text"
              required
              class="w-full px-4 py-2 rounded-xl border border-slate-200 focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
            />
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">Category *</label>
              <input
                v-model="form.category"
                type="text"
                required
                list="category-suggestions"
                class="w-full px-4 py-2 rounded-xl border border-slate-200 focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
              />
              <datalist id="category-suggestions">
                <option v-for="cat in categories" :key="cat" :value="cat" />
                <option value="Hair Care" />
                <option value="Skin Care" />
                <option value="Equipment" />
                <option value="Consumables" />
              </datalist>
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">Brand</label>
              <input
                v-model="form.brand"
                type="text"
                class="w-full px-4 py-2 rounded-xl border border-slate-200 focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
              />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">Price (₹) *</label>
              <input
                v-model.number="form.unit_price"
                type="number"
                min="0"
                required
                class="w-full px-4 py-2 rounded-xl border border-slate-200 focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">Stock Qty *</label>
              <input
                v-model.number="form.quantity_in_stock"
                type="number"
                min="0"
                required
                class="w-full px-4 py-2 rounded-xl border border-slate-200 focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
              />
            </div>
          </div>

          <div>
             <label class="block text-sm font-medium text-slate-700 mb-1">Reorder Level</label>
             <input
                v-model.number="form.reorder_level"
                type="number"
                min="0"
                class="w-full px-4 py-2 rounded-xl border border-slate-200 focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
              />
          </div>

          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Description</label>
            <textarea
              v-model="form.description"
              rows="2"
              class="w-full px-4 py-2 rounded-xl border border-slate-200 focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
            ></textarea>
          </div>

          <div class="flex gap-3 pt-4">
            <button
              type="button"
              @click="showModal = false"
              class="flex-1 px-6 py-3 bg-white border border-slate-200 text-slate-700 rounded-xl font-medium hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              :disabled="saving"
              class="flex-1 px-6 py-3 bg-gradient-to-r from-primary-600 to-primary-500 text-white rounded-xl font-bold shadow-soft hover:shadow-soft-lg disabled:opacity-50"
            >
              {{ saving ? 'Saving...' : (isEditing ? 'Update' : 'Create') }}
            </button>
          </div>
        </form>
      </GlassCard>
    </div>
  </div>
</template>

<script setup lang="ts">
// @ts-nocheck
import { ref, computed, onMounted } from 'vue'
import GlassCard from '~/components/ui/GlassCard.vue'
import { supabasePublic } from '~/lib/supabase-admin'

definePageMeta({
  layout: false,
  middleware: 'auth'
})

const loading = ref(false)
const saving = ref(false)
const products = ref<any[]>([])
const showModal = ref(false)
const isEditing = ref(false)
const filterCategory = ref('all')
const searchQuery = ref('')

const form = ref({
  id: '',
  name: '',
  description: '',
  category: '',
  brand: '',
  quantity_in_stock: 0,
  unit_price: 0,
  reorder_level: 10
})

const fetchProducts = async () => {
  loading.value = true
  try {
    const { data, error } = await supabasePublic
      .from('products')
      .select('*')
      .order('name')

    if (error) throw error
    products.value = data || []
  } catch (error) {
    console.error('Error fetching products:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchProducts()
})

// Stats
const totalValue = computed(() => {
  return products.value.reduce((sum, p) => sum + (p.quantity_in_stock * p.unit_price), 0).toLocaleString()
})

const lowStockCount = computed(() => {
  return products.value.filter(p => p.quantity_in_stock <= p.reorder_level).length
})

const categories = computed(() => {
  const cats = new Set(products.value.map(p => p.category))
  return Array.from(cats).sort()
})

// Filters
const filteredProducts = computed(() => {
  return products.value.filter(p => {
    if (filterCategory.value !== 'all' && p.category !== filterCategory.value) return false
    if (searchQuery.value) {
      const q = searchQuery.value.toLowerCase()
      return (
        p.name.toLowerCase().includes(q) ||
        (p.brand && p.brand.toLowerCase().includes(q))
      )
    }
    return true
  })
})

// Actions
const openModal = (product = null) => {
  if (product) {
    isEditing.value = true
    form.value = { ...product }
  } else {
    isEditing.value = false
    form.value = {
      id: '',
      name: '',
      description: '',
      category: '',
      brand: '',
      quantity_in_stock: 0,
      unit_price: 0,
      reorder_level: 10
    }
  }
  showModal.value = true
}

const saveProduct = async () => {
  saving.value = true
  try {
    const payload = { ...form.value }
    delete payload.id // Don't send empty ID on create
    
    if (isEditing.value) {
      const { error } = await supabasePublic
        .from('products')
        .update(payload)
        .eq('id', form.value.id)
      if (error) throw error
    } else {
      const { error } = await supabasePublic
        .from('products')
        .insert(payload)
      if (error) throw error
    }
    
    await fetchProducts()
    showModal.value = false
    alert(isEditing.value ? 'Product updated successfully' : 'Product created successfully')
  } catch (error) {
    console.error('Error saving product:', error)
    alert('Failed to save product')
  } finally {
    saving.value = false
  }
}

const deleteProduct = async (id) => {
  if (!confirm('Are you sure you want to delete this product?')) return
  
  try {
    const { error } = await supabasePublic
      .from('products')
      .delete()
      .eq('id', id)
      
    if (error) throw error
    
    // Remove locally
    products.value = products.value.filter(p => p.id !== id)
  } catch (error) {
    console.error('Error deleting product:', error)
    alert('Failed to delete product')
  }
}
</script>
