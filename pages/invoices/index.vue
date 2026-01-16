<template>
  <div class="min-h-screen bg-slate-50 relative overflow-hidden">
    <!-- Background -->
    <div class="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-green-50 to-transparent -z-10"></div>
    
    <!-- Header -->
    <header class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-display font-bold text-slate-900">Invoices</h1>
          <p class="text-slate-500 text-sm mt-1">Manage billing and payments</p>
        </div>
        <button
          @click="showCreateModal = true"
          class="px-6 py-3 bg-gradient-to-r from-green-600 to-green-500 text-white rounded-xl font-medium shadow-soft hover:shadow-soft-lg transition-all"
        >
          + New Invoice
        </button>
      </div>
    </header>

    <!-- Main Content -->
    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      
      <!-- Stats Row -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <GlassCard>
          <p class="text-sm text-slate-500">Today's Revenue</p>
          <p class="text-3xl font-display font-bold text-green-600 mt-1">₹12,450</p>
          <p class="text-xs text-green-600 mt-1">+15% from yesterday</p>
        </GlassCard>
        <GlassCard>
          <p class="text-sm text-slate-500">Pending Payments</p>
          <p class="text-3xl font-display font-bold text-orange-600 mt-1">₹3,200</p>
          <p class="text-xs text-slate-500 mt-1">2 invoices</p>
        </GlassCard>
        <GlassCard>
          <p class="text-sm text-slate-500">This Month</p>
          <p class="text-3xl font-display font-bold text-slate-800 mt-1">₹1,85,000</p>
        </GlassCard>
        <GlassCard>
          <p class="text-sm text-slate-500">Total Invoices</p>
          <p class="text-3xl font-display font-bold text-slate-800 mt-1">{{ invoices.length }}</p>
        </GlassCard>
      </div>

      <!-- Filters -->
      <div class="mb-6 flex gap-3">
        <select
          v-model="filterStatus"
          class="px-4 py-2 rounded-xl border border-slate-200 text-sm focus:border-green-400 focus:ring-2 focus:ring-green-100"
        >
          <option value="all">All Status</option>
          <option value="paid">Paid</option>
          <option value="pending">Pending</option>
          <option value="cancelled">Cancelled</option>
        </select>
        
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Search invoices..."
          class="flex-1 px-4 py-2 rounded-xl border border-slate-200 text-sm focus:border-green-400 focus:ring-2 focus:ring-green-100"
        />
      </div>

      <!-- Invoice List -->
      <GlassCard>
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="border-b border-slate-100">
                <th class="text-left py-3 px-4 text-sm font-bold text-slate-700">Invoice #</th>
                <th class="text-left py-3 px-4 text-sm font-bold text-slate-700">Date</th>
                <th class="text-left py-3 px-4 text-sm font-bold text-slate-700">Customer</th>
                <th class="text-left py-3 px-4 text-sm font-bold text-slate-700">Services</th>
                <th class="text-left py-3 px-4 text-sm font-bold text-slate-700">Amount</th>
                <th class="text-left py-3 px-4 text-sm font-bold text-slate-700">Status</th>
                <th class="text-left py-3 px-4 text-sm font-bold text-slate-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="invoice in filteredInvoices"
                :key="invoice.id"
                class="border-b border-slate-50 hover:bg-slate-50 transition-colors"
              >
                <td class="py-4 px-4">
                  <span class="font-mono font-bold text-slate-800">#{{ invoice.invoiceNumber }}</span>
                </td>
                <td class="py-4 px-4 text-sm text-slate-600">{{ invoice.date }}</td>
                <td class="py-4 px-4">
                  <div>
                    <p class="font-medium text-slate-800">{{ invoice.customerName }}</p>
                    <p class="text-xs text-slate-500">{{ invoice.customerPhone }}</p>
                  </div>
                </td>
                <td class="py-4 px-4 text-sm text-slate-600">{{ invoice.services.length }} services</td>
                <td class="py-4 px-4">
                  <span class="font-bold text-lg text-slate-800">₹{{ invoice.totalAmount }}</span>
                </td>
                <td class="py-4 px-4">
                  <span :class="getStatusClass(invoice.paymentStatus)" class="text-xs font-bold px-3 py-1 rounded-full capitalize">
                    {{ invoice.paymentStatus }}
                  </span>
                </td>
                <td class="py-4 px-4">
                  <div class="flex space-x-2">
                    <button
                      @click="viewInvoice(invoice)"
                      class="p-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
                      title="View"
                    >
                      👁️
                    </button>
                    <button
                      @click="printInvoice(invoice)"
                      class="p-2 rounded-lg bg-slate-50 text-slate-600 hover:bg-slate-100 transition-colors"
                      title="Print"
                    >
                      🖨️
                    </button>
                    <button
                      @click="shareInvoice(invoice)"
                      class="p-2 rounded-lg bg-green-50 text-green-600 hover:bg-green-100 transition-colors"
                      title="Share via WhatsApp"
                    >
                      📱
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </GlassCard>
    </main>

    <!-- Create Invoice Modal -->
    <div
      v-if="showCreateModal"
      class="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      @click.self="showCreateModal = false"
    >
      <GlassCard class="max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between mb-6">
          <h2 class="text-xl font-display font-bold text-slate-800">Create Invoice</h2>
          <button @click="showCreateModal = false" class="p-2 rounded-lg hover:bg-slate-100">✕</button>
        </div>
        
        <form @submit.prevent="saveInvoice" class="space-y-6">
          <!-- Customer Selection -->
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-2">Customer *</label>
            <select
              v-model="invoiceForm.customerId"
              required
              class="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-green-400 focus:ring-2 focus:ring-green-100"
            >
              <option value="">Select customer...</option>
              <option v-for="customer in customers" :key="customer.id" :value="customer.id">
                {{ customer.name }} - {{ customer.phone }}
              </option>
            </select>
          </div>

          <!-- Services -->
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-2">Services *</label>
            <div class="space-y-2">
              <div
                v-for="(item, index) in invoiceForm.items"
                :key="index"
                class="flex gap-3 items-start p-3 bg-slate-50 rounded-xl"
              >
                <select
                  v-model="item.serviceId"
                  class="flex-1 px-3 py-2 rounded-lg border border-slate-200 text-sm"
                >
                  <option value="">Select service...</option>
                  <option v-for="service in services" :key="service.id" :value="service.id">
                    {{ service.name }} - ₹{{ service.price }}
                  </option>
                </select>
                
                <input
                  v-model.number="item.price"
                  type="number"
                  placeholder="Price"
                  class="w-32 px-3 py-2 rounded-lg border border-slate-200 text-sm"
                />
                
                <button
                  type="button"
                  @click="removeItem(index)"
                  class="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100"
                >
                  ✕
                </button>
              </div>
              
              <button
                type="button"
                @click="addItem"
                class="w-full py-2 rounded-xl border-2 border-dashed border-slate-200 text-slate-400 hover:border-green-300 hover:text-green-600 transition-all"
              >
                + Add Service
              </button>
            </div>
          </div>

          <!-- Payment Details -->
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-2">Payment Method *</label>
              <select
                v-model="invoiceForm.paymentMethod"
                required
                class="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-green-400"
              >
                <option value="cash">Cash</option>
                <option value="card">Card</option>
                <option value="upi">UPI</option>
              </select>
            </div>
            
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-2">Payment Status *</label>
              <select
                v-model="invoiceForm.paymentStatus"
                required
                class="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-green-400"
              >
                <option value="paid">Paid</option>
                <option value="pending">Pending</option>
              </select>
            </div>
          </div>

          <!-- Discount -->
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-2">Discount (₹)</label>
            <input
              v-model.number="invoiceForm.discount"
              type="number"
              min="0"
              class="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-green-400"
              placeholder="0"
            />
          </div>

          <!-- Total -->
          <div class="p-4 bg-green-50 rounded-xl">
            <div class="flex justify-between items-center">
              <span class="font-bold text-slate-800">Total Amount</span>
              <span class="text-3xl font-display font-bold text-green-600">₹{{ calculateTotal }}</span>
            </div>
          </div>

          <!-- Actions -->
          <div class="flex gap-3">
            <button
              type="button"
              @click="showCreateModal = false"
              class="flex-1 px-6 py-3 bg-white border border-slate-200 text-slate-700 rounded-xl font-medium hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              class="flex-1 px-6 py-3 bg-gradient-to-r from-green-600 to-green-500 text-white rounded-xl font-bold shadow-soft hover:shadow-soft-lg"
            >
              Create Invoice
            </button>
          </div>
        </form>
      </GlassCard>
    </div>
  </div>
</template>

</script>

<script setup lang="ts">
// @ts-nocheck - Nuxt auto-imports
import { ref, computed, onMounted } from 'vue'
import GlassCard from '~/components/ui/GlassCard.vue'
import { supabasePublic } from '~/lib/supabase-admin'
import { waha } from '~/utils/waha-client'

definePageMeta({
  layout: false,
  middleware: 'auth'
})

const showCreateModal = ref(false)
const filterStatus = ref('all')
const searchQuery = ref('')
const loading = ref(false)
const invoices = ref([])

// Form Dependencies
const customers = ref([])
const services = ref([])

const invoiceForm = ref({
  customerId: '',
  items: [{ serviceId: '', price: 0 }],
  paymentMethod: 'cash',
  paymentStatus: 'paid',
  discount: 0
})

// Fetch Invoices
const fetchInvoices = async () => {
  loading.value = true
  try {
    const { data, error } = await supabasePublic
      .from('invoices')
      .select(`
        *,
        customers ( name, phone ),
        appointments (
          appointment_services (
            services ( name )
          )
        )
      `)
      .order('issued_at', { ascending: false })

    if (error) throw error

    invoices.value = data.map(inv => ({
      id: inv.id,
      invoiceNumber: inv.invoice_number,
      date: new Date(inv.issued_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
      customerName: inv.customers?.name || 'Unknown',
      customerPhone: inv.customers?.phone || '',
      services: inv.appointments?.appointment_services?.map(as => as.services?.name).filter(Boolean) || [],
      totalAmount: inv.total,
      paymentStatus: inv.payment_status.toLowerCase(),
      // Keep raw data for actions
      raw: inv
    }))
  } catch (error) {
    console.error('Error fetching invoices:', error)
  } finally {
    loading.value = false
  }
}

// Fetch dependencies for modal
const fetchDependencies = async () => {
  try {
    const [custRes, servRes] = await Promise.all([
      supabasePublic.from('customers').select('id, name, phone'),
      supabasePublic.from('services').select('*').eq('is_active', true)
    ])
    
    if (custRes.data) customers.value = custRes.data
    if (servRes.data) services.value = servRes.data
  } catch (e) {
    console.error('Error fetching dependencies', e)
  }
}

// Load invoices on mount
onMounted(() => {
  fetchInvoices()
  fetchDependencies()
  
  // Check for auto-create from appointment query
  const route = useRoute()
  if (route.query.appointment_id) {
    autoOpenFromAppointment(route.query.appointment_id as string)
  }
})

const autoOpenFromAppointment = async (aptId: string) => {
    loading.value = true
    try {
        const { data: apt, error } = await supabasePublic
            .from('appointments')
            .select(`
                *,
                customers(id, name, phone),
                appointment_services(price, service_id)
            `)
            .eq('id', aptId)
            .single()
            
        if (error) throw error
        
        if (apt) {
            invoiceForm.value = {
                customerId: apt.customer_id,
                items: apt.appointment_services.map(as => ({ 
                    serviceId: as.service_id, 
                    price: as.price 
                })),
                paymentMethod: 'cash',
                paymentStatus: 'pending',
                discount: 0
            }
            showCreateModal.value = true
        }
    } catch (e) {
        console.error('Error auto-opening invoice:', e)
    } finally {
        loading.value = false
    }
}

// Computed
const filteredInvoices = computed(() => {
  return invoices.value.filter(inv => {
    // Status filter
    if (filterStatus.value !== 'all' && inv.paymentStatus !== filterStatus.value) return false
    
    // Search filter
    if (searchQuery.value) {
      const q = searchQuery.value.toLowerCase()
      return (
        inv.invoiceNumber.toLowerCase().includes(q) ||
        inv.customerName.toLowerCase().includes(q) ||
        inv.customerPhone.includes(q)
      )
    }
    return true
  })
})

const calculateTotal = computed(() => {
  const subtotal = invoiceForm.value.items.reduce((sum, item) => sum + (item.price || 0), 0)
  return Math.max(0, subtotal - (invoiceForm.value.discount || 0))
})

// Methods
const getStatusClass = (status: string) => {
  switch (status) {
    case 'paid': return 'bg-green-100 text-green-700'
    case 'pending': return 'bg-orange-100 text-orange-700'
    case 'cancelled': return 'bg-red-100 text-red-700'
    default: return 'bg-gray-100 text-gray-700'
  }
}

const addItem = () => {
  invoiceForm.value.items.push({ serviceId: '', price: 0 })
}

const removeItem = (index: number) => {
  invoiceForm.value.items.splice(index, 1)
}

const saveInvoice = async () => {
  loading.value = true
  try {
    // 1. Create a "Walk-in" Appointment (COMPLETED)
    const appointmentData = {
      customer_id: invoiceForm.value.customerId,
      // Assign to first available stylist or generic 'House' if handling purely invoices
      // For now, allow null stylist or pick first admin? Schema requires stylist_id NOT NULL
      // Fetch a default stylist or the logged in user? 
      // Let's assume the logged in user is the stylist for walk-ins or pick the first user
      stylist_id: (await supabasePublic.from('users').select('id').limit(1).single()).data?.id, 
      appointment_date: new Date().toISOString(),
      start_time: new Date().toISOString(),
      end_time: new Date().toISOString(),
      status: 'COMPLETED',
      total_amount: calculateTotal.value
    }
    
    const { data: apt, error: aptError } = await supabasePublic
      .from('appointments')
      .insert(appointmentData)
      .select()
      .single()
      
    if (aptError) throw aptError

    // 2. Link services to appointment
    const serviceLinks = invoiceForm.value.items.map(item => ({
      appointment_id: apt.id,
      service_id: item.serviceId,
      price: item.price
    }))
    
    await supabasePublic.from('appointment_services').insert(serviceLinks)

    // 3. Create Invoice
    const invoiceData = {
      invoice_number: `INV-${Date.now().toString().slice(-6)}`, // Simple unique generator
      customer_id: invoiceForm.value.customerId,
      appointment_id: apt.id,
      subtotal: calculateTotal.value + (invoiceForm.value.discount || 0),
      discount: invoiceForm.value.discount,
      total: calculateTotal.value,
      payment_method: invoiceForm.value.paymentMethod.toUpperCase(),
      payment_status: invoiceForm.value.paymentStatus.toUpperCase(),
      issued_at: new Date().toISOString()
    }
    
    const { error: invError } = await supabasePublic
      .from('invoices')
      .insert(invoiceData)

    if (invError) throw invError

    // Reset and Refresh
    showCreateModal.value = false
    invoiceForm.value = {
      customerId: '',
      items: [{ serviceId: '', price: 0 }],
      paymentMethod: 'cash',
      paymentStatus: 'paid',
      discount: 0
    }
    await fetchInvoices()
    alert('Invoice created successfully! ✅')

  } catch (error) {
    console.error('Create Invoice Error:', error)
    alert('Failed to create invoice: ' + error.message)
  } finally {
    loading.value = false
  }
}

// WhatsApp Share Logic
const shareInvoice = async (invoice: any) => {
  const message = `*Invoice #${invoice.invoiceNumber}* 🧾\n\nHi ${invoice.customerName},\nThank you for visiting Zorion Salon!\n\n*Amount:* ₹${invoice.totalAmount}\n*Services:* ${invoice.services.join(', ')}\n*Status:* ${invoice.paymentStatus.toUpperCase()}\n\nWe look forward to seeing you again! ✨`
  
  if (confirm(`Send invoice #${invoice.invoiceNumber} to ${invoice.customerName} via WhatsApp?`)) {
    try {
      await waha.sendText(invoice.customerPhone, message)
      alert('Invoice sent successfully! 📱')
    } catch (error) {
      alert('Failed to send invoice: ' + error.message)
    }
  }
}

const viewInvoice = (invoice: any) => {
  console.log('View:', invoice)
  alert(`Invoice #${invoice.invoiceNumber}\nAmount: ₹${invoice.totalAmount}`)
}

const printInvoice = (invoice: any) => {
  window.print()
}
</script>
