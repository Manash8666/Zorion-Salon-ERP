<template>
  <div class="min-h-screen bg-slate-50 relative overflow-hidden">
    <!-- Background Decor -->
    <div class="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-primary-50 to-transparent -z-10"></div>
    <div class="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-primary-200/30 rounded-full blur-3xl -z-10"></div>

    <!-- Header -->
    <header class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div class="flex items-center justify-between">
        <div class="flex items-center space-x-4">
          <button 
            @click="navigateTo('/dashboard/reception')"
            class="p-2 rounded-xl bg-white shadow-soft hover:shadow-soft-lg transition-all"
          >
            ← Back
          </button>
          <div>
            <h1 class="text-2xl font-display font-bold text-slate-900">New Appointment</h1>
            <p class="text-slate-500 text-sm mt-1">Schedule a new booking</p>
          </div>
        </div>
        
        <!-- Progress Steps -->
        <div class="hidden md:flex items-center space-x-2">
          <div 
            v-for="(step, index) in steps" 
            :key="index"
            class="flex items-center"
          >
            <div 
              class="flex items-center justify-center w-8 h-8 rounded-full text-sm font-bold transition-all"
              :class="currentStep >= index + 1 ? 'bg-primary-500 text-white shadow-glow' : 'bg-white text-slate-400'"
            >
              {{ index + 1 }}
            </div>
            <div 
              v-if="index < steps.length - 1"
              class="w-12 h-0.5 mx-2"
              :class="currentStep > index + 1 ? 'bg-primary-500' : 'bg-slate-200'"
            ></div>
          </div>
        </div>
      </div>
    </header>

    <!-- Main Content -->
    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        <!-- Left Panel - Form Steps -->
        <div class="lg:col-span-2 space-y-6">
          
          <!-- Step 1: Date & Time -->
          <GlassCard v-show="currentStep === 1">
            <div class="flex items-center justify-between mb-6">
              <h2 class="text-lg font-display font-bold text-slate-800">📅 Select Date & Time</h2>
            </div>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <!-- Calendar -->
              <div>
                <label class="block text-sm font-medium text-slate-700 mb-2">Appointment Date</label>
                <input
                  v-model="formData.date"
                  type="date"
                  :min="today"
                  class="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-primary-400 focus:ring-2 focus:ring-primary-100 transition-all"
                />
              </div>
              
              <!-- Time Slots -->
              <div>
                <label class="block text-sm font-medium text-slate-700 mb-2">Time Slot</label>
                <div class="grid grid-cols-3 gap-2 max-h-64 overflow-y-auto">
                  <button
                    v-for="slot in availableTimeSlots"
                    :key="slot"
                    @click="formData.time = slot"
                    class="px-3 py-2 rounded-lg text-sm font-medium transition-all"
                    :class="formData.time === slot 
                      ? 'bg-primary-500 text-white shadow-glow' 
                      : 'bg-white text-slate-700 hover:bg-primary-50 border border-slate-200'"
                  >
                    {{ slot }}
                  </button>
                </div>
              </div>
            </div>
            
            <button
              @click="nextStep"
              :disabled="!formData.date || !formData.time"
              class="mt-6 px-6 py-3 bg-gradient-to-r from-primary-600 to-primary-500 text-white rounded-xl font-medium shadow-soft hover:shadow-soft-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              Continue →
            </button>
          </GlassCard>

          <!-- Step 2: Customer Selection -->
          <GlassCard v-show="currentStep === 2">
            <div class="flex items-center justify-between mb-6">
              <h2 class="text-lg font-display font-bold text-slate-800">👤 Select Customer</h2>
            </div>
            
            <!-- Search -->
            <input
              v-model="customerSearch"
              type="text"
              placeholder="Search by name or phone..."
              class="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-primary-400 focus:ring-2 focus:ring-primary-100 transition-all mb-4"
            />
            
            <!-- Customer List -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-96 overflow-y-auto mb-4">
              <button
                v-for="customer in filteredCustomers"
                :key="customer.id"
                @click="formData.customerId = customer.id"
                class="p-4 rounded-xl text-left transition-all border-2"
                :class="formData.customerId === customer.id
                  ? 'bg-primary-50 border-primary-400'
                  : 'bg-white border-slate-100 hover:border-primary-200'"
              >
                <h4 class="font-bold text-slate-800">{{ customer.name }}</h4>
                <p class="text-sm text-slate-500">{{ customer.phone }}</p>
              </button>
            </div>
            
            <div class="flex space-x-4">
              <button
                @click="currentStep--"
                class="px-6 py-3 bg-white border border-slate-200 text-slate-700 rounded-xl font-medium hover:bg-slate-50 transition-all"
              >
                ← Back
              </button>
              <button
                @click="nextStep"
                :disabled="!formData.customerId"
                class="flex-1 px-6 py-3 bg-gradient-to-r from-primary-600 to-primary-500 text-white rounded-xl font-medium shadow-soft hover:shadow-soft-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                Continue →
              </button>
            </div>
          </GlassCard>

          <!-- Step 3: Service & Stylist -->
          <GlassCard v-show="currentStep === 3">
            <div class="flex items-center justify-between mb-6">
              <h2 class="text-lg font-display font-bold text-slate-800">✂️ Select Services & Stylist</h2>
            </div>
            
            <!-- Services -->
            <div class="mb-6">
              <label class="block text-sm font-medium text-slate-700 mb-3">Services</label>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                <button
                  v-for="service in services"
                  :key="service.id"
                  @click="toggleService(service)"
                  class="p-4 rounded-xl text-left transition-all border-2"
                  :class="selectedServices.find(s => s.id === service.id)
                    ? 'bg-primary-50 border-primary-400'
                    : 'bg-white border-slate-100 hover:border-primary-200'"
                >
                  <div class="flex justify-between items-start">
                    <div>
                      <h4 class="font-bold text-slate-800">{{ service.name }}</h4>
                      <p class="text-xs text-slate-500">{{ service.duration }} mins</p>
                    </div>
                    <span class="text-sm font-bold text-primary-600">₹{{ service.price }}</span>
                  </div>
                </button>
              </div>
            </div>
            
            <!-- Stylists -->
            <div class="mb-6">
              <label class="block text-sm font-medium text-slate-700 mb-3">Stylist</label>
              <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
                <button
                  v-for="stylist in stylists"
                  :key="stylist.id"
                  @click="formData.stylistId = stylist.id"
                  class="p-4 rounded-xl text-center transition-all border-2"
                  :class="formData.stylistId === stylist.id
                    ? 'bg-primary-50 border-primary-400'
                    : 'bg-white border-slate-100 hover:border-primary-200'"
                >
                  <div class="w-12 h-12 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full mx-auto mb-2 flex items-center justify-center text-white font-bold">
                    {{ stylist.name.charAt(0) }}
                  </div>
                  <h4 class="font-medium text-sm text-slate-800">{{ stylist.name }}</h4>
                </button>
              </div>
            </div>
            
            <div class="flex space-x-4">
              <button
                @click="currentStep--"
                class="px-6 py-3 bg-white border border-slate-200 text-slate-700 rounded-xl font-medium hover:bg-slate-50 transition-all"
              >
                ← Back
              </button>
              <button
                @click="nextStep"
                :disabled="selectedServices.length === 0 || !formData.stylistId"
                class="flex-1 px-6 py-3 bg-gradient-to-r from-primary-600 to-primary-500 text-white rounded-xl font-medium shadow-soft hover:shadow-soft-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                Review Booking →
              </button>
            </div>
          </GlassCard>

          <!-- Step 4: Confirmation -->
          <GlassCard v-show="currentStep === 4">
            <div class="flex items-center justify-between mb-6">
              <h2 class="text-lg font-display font-bold text-slate-800">✓ Confirm Appointment</h2>
            </div>
            
            <div v-if="isCreating" class="text-center py-8">
              <div class="inline-block animate-spin rounded-full h-12 w-12 border-4 border-primary-200 border-t-primary-600"></div>
              <p class="mt-4 text-slate-600">Creating appointment...</p>
            </div>
            
            <div v-else-if="confirmationSuccess" class="text-center py-8">
              <div class="w-16 h-16 bg-green-100 rounded-full mx-auto mb-4 flex items-center justify-center text-3xl">✓</div>
              <h3 class="text-xl font-bold text-slate-800 mb-2">Appointment Confirmed!</h3>
              <p class="text-slate-600 mb-6">Booking has been successfully created.</p>
              <div class="flex flex-col space-y-3 mt-6">
                <button
                  @click="sendWhatsappConfirmation"
                  :disabled="whatsappSent"
                  class="px-6 py-3 bg-green-500 text-white rounded-xl font-medium hover:bg-green-600 transition-all shadow-soft flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span>{{ whatsappSent ? 'Sent Successfully ✓' : '📱 Send WhatsApp Confirmation' }}</span>
                </button>
                
                <button
                  @click="navigateTo('/dashboard/reception')"
                  class="px-6 py-3 bg-primary-600 text-white rounded-xl font-medium hover:bg-primary-700 transition-all"
                >
                  Back to Dashboard
                </button>
              </div>
            </div>
            
            <div v-else class="space-y-4">
              <div class="p-4 bg-slate-50 rounded-xl">
                <p class="text-sm text-slate-500">Date & Time</p>
                <p class="font-bold text-slate-800">{{ formatDate(formData.date) }} at {{ formData.time }}</p>
              </div>
              
              <div class="p-4 bg-slate-50 rounded-xl">
                <p class="text-sm text-slate-500">Customer</p>
                <p class="font-bold text-slate-800">{{ selectedCustomer?.name }}</p>
              </div>
              
              <div class="p-4 bg-slate-50 rounded-xl">
                <p class="text-sm text-slate-500">Services</p>
                <div class="space-y-1">
                  <p v-for="service in selectedServices" :key="service.id" class="font-medium text-slate-800">
                    {{ service.name }} <span class="text-primary-600">(₹{{ service.price }})</span>
                  </p>
                </div>
              </div>
              
              <div class="p-4 bg-slate-50  rounded-xl">
                <p class="text-sm text-slate-500">Stylist</p>
                <p class="font-bold text-slate-800">{{ selectedStylist?.name }}</p>
              </div>
              
              <div class="flex space-x-4 mt-6">
                <button
                  @click="currentStep--"
                  class="px-6 py-3 bg-white border border-slate-200 text-slate-700 rounded-xl font-medium hover:bg-slate-50 transition-all"
                >
                  ← Edit
                </button>
                <button
                  @click="confirmBooking"
                  class="flex-1 px-6 py-3 bg-gradient-to-r from-green-600 to-green-500 text-white rounded-xl font-bold shadow-soft hover:shadow-soft-lg transition-all"
                >
                  Confirm Booking ✓
                </button>
              </div>
            </div>
          </GlassCard>
        </div>

        <!-- Right Panel - Summary -->
        <div class="lg:col-span-1">
          <GlassCard :padding="true" class="sticky top-6">
            <h3 class="font-display font-bold text-slate-800 mb-4">Booking Summary</h3>
            
            <div class="space-y-4">
              <div v-if="formData.date && formData.time" class="pb-4 border-b border-slate-100">
                <p class="text-xs text-slate-500 mb-1">Date & Time</p>
                <p class="font-medium text-slate-800">{{ formatDate(formData.date) }}</p>
                <p class="text-sm text-primary-600">{{ formData.time }}</p>
              </div>
              
              <div v-if="selectedCustomer" class="pb-4 border-b border-slate-100">
                <p class="text-xs text-slate-500 mb-1">Customer</p>
                <p class="font-medium text-slate-800">{{ selectedCustomer.name }}</p>
              </div>
              
              <div v-if="selectedServices.length > 0" class="pb-4 border-b border-slate-100">
                <p class="text-xs text-slate-500 mb-2">Services</p>
                <div class="space-y-2">
                  <div v-for="service in selectedServices" :key="service.id" class="flex justify-between text-sm">
                    <span class="text-slate-700">{{ service.name }}</span>
                    <span class="font-medium text-slate-800">₹{{ service.price }}</span>
                  </div>
                </div>
              </div>
              
              <div v-if="selectedStylist" class="pb-4 border-b border-slate-100">
                <p class="text-xs text-slate-500 mb-1">Stylist</p>
                <p class="font-medium text-slate-800">{{ selectedStylist.name }}</p>
              </div>
              
              <div v-if="totalAmount > 0" class="pt-2">
                <div class="flex justify-between items-center">
                  <span class="font-bold text-slate-800">Total</span>
                  <span class="text-2xl font-display font-bold text-gradient">₹{{ totalAmount }}</span>
                </div>
                <p class="text-xs text-slate-500 mt-1">Duration: {{ totalDuration }} mins</p>
              </div>
            </div>
          </GlassCard>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
// @ts-nocheck - Nuxt auto-imports
import { ref, computed, onMounted } from 'vue'
import GlassCard from '~/components/ui/GlassCard.vue'
import { supabasePublic } from '~/lib/supabase-admin'
import { waha } from '~/utils/waha-client'

definePageMeta({
  layout: false
})

const steps = ['Date & Time', 'Customer', 'Services', 'Confirm']
const currentStep = ref(1)

const formData = ref({
  date: '',
  time: '',
  customerId: '',
  stylistId: '',
})

const selectedServices = ref([])
const customerSearch = ref('')
const isCreating = ref(false)
const confirmationSuccess = ref(false)
const whatsappSent = ref(false)
const loadingInit = ref(false)

// Real Data Refs
const customers = ref([])
const services = ref([])
const stylists = ref([])

// Fetch dependencies on mount
onMounted(async () => {
  loadingInit.value = true
  try {
    // Parallel fetch for speed
    const [custRes, servRes, stylRes] = await Promise.all([
      supabasePublic.from('customers').select('id, name, phone, email'),
      supabasePublic.from('services').select('*').eq('is_active', true),
      supabasePublic.from('users').select('id, name').in('role', ['STYLIST', 'OWNER', 'EMPLOYEE']) // Fetch potential stylists
    ])

    if (custRes.error) throw custRes.error
    if (servRes.error) throw servRes.error
    if (stylRes.error) throw stylRes.error

    customers.value = custRes.data || []
    services.value = servRes.data || []
    stylists.value = stylRes.data || []
    
  } catch (error) {
    console.error('Error fetching dependencies:', error)
    alert('Failed to load customers or services. Check connection.')
  } finally {
    loadingInit.value = false
  }
})

const sendWhatsappConfirmation = async () => {
  if (!selectedCustomer.value || !selectedStylist.value) return
  
  const phone = selectedCustomer.value.phone
  const date = formatDate(formData.value.date)
  const time = formData.value.time
  const servicesList = selectedServices.value.map(s => s.name).join(', ')
  
  const message = `*Appointment Confirmed!* ✅\n\nHi ${selectedCustomer.value.name},\nYour appointment at Zorion Salon is confirmed.\n\n📅 *Date:* ${date}\n⏰ *Time:* ${time}\n💇 *Service:* ${servicesList}\n👤 *Stylist:* ${selectedStylist.value.name}\n\nSee you soon!`

  try {
    await waha.sendText(phone, message)
    whatsappSent.value = true
    alert('Confirmation sent via WhatsApp! 📱')
  } catch (error) {
    console.error('WhatsApp Error:', error)
    alert('Failed to send WhatsApp message. Please check connection in Owner Dashboard.')
  }
}

// Computed
const today = computed(() => new Date().toISOString().split('T')[0])

const availableTimeSlots = computed(() => {
  const slots = []
  for (let hour = 9; hour < 20; hour++) {
    for (let min = 0; min < 60; min += 30) {
      const time = `${hour.toString().padStart(2, '0')}:${min.toString().padStart(2, '0')}`
      slots.push(time)
    }
  }
  return slots
})

const filteredCustomers = computed(() => {
  if (!customerSearch.value) return customers.value
  const search = customerSearch.value.toLowerCase()
  return customers.value.filter(c => 
    c.name.toLowerCase().includes(search) || 
    c.phone.includes(search)
  )
})

const selectedCustomer = computed(() => 
  customers.value.find(c => c.id === formData.value.customerId)
)

const selectedStylist = computed(() => 
  stylists.value.find(s => s.id === formData.value.stylistId)
)

const totalAmount = computed(() => 
  selectedServices.value.reduce((sum, service) => sum + service.price, 0)
)

const totalDuration = computed(() => 
  selectedServices.value.reduce((sum, service) => sum + service.duration, 0)
)

// Methods
const nextStep = () => {
  if (currentStep.value < steps.length) {
    currentStep.value++
  }
}

const toggleService = (service) => {
  const index = selectedServices.value.findIndex(s => s.id === service.id)
  if (index > -1) {
    selectedServices.value.splice(index, 1)
  } else {
    selectedServices.value.push(service)
  }
}

const formatDate = (dateStr) => {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString('en-IN', { 
    weekday: 'long', 
    day: 'numeric', 
    month: 'long', 
    year: 'numeric' 
  })
}

// Conflict Detection
const checkAvailability = async (stylistId: string, startISO: string, endISO: string) => {
    // Check for overlapping appointments for this stylist
    // Overlap logic: (StartA < EndB) and (EndA > StartB)
    const { data: conflicts, error } = await supabasePublic
        .from('appointments')
        .select('id, start_time, end_time')
        .eq('stylist_id', stylistId)
        .neq('status', 'CANCELLED')
        .lt('start_time', endISO)
        .gt('end_time', startISO)
    
    if (error) throw error
    
    return conflicts.length === 0
}

const confirmBooking = async () => {
  isCreating.value = true
  
  try {
    // Calculate end time
    const [hours, minutes] = formData.value.time.split(':').map(Number)
    const startTimeDate = new Date(`${formData.value.date}T${formData.value.time}`)
    
    // ISO strings for timestamp columns
    const startTimeISO = startTimeDate.toISOString()
    const endTimeDate = new Date(startTimeDate.getTime() + totalDuration.value * 60000)
    const endTimeISO = endTimeDate.toISOString()
    
    // CHECK AVAILABILITY
    const isAvailable = await checkAvailability(formData.value.stylistId, startTimeISO, endTimeISO)
    if (!isAvailable) {
        alert('❌ Slot Unavailable! The selected stylist implies a conflict with another appointment. Please choose a different time or stylist.')
        isCreating.value = false
        return
    }

    // Create appointment
    const appointmentData = {
      customer_id: formData.value.customerId,
      stylist_id: formData.value.stylistId,
      appointment_date: formData.value.date,
      start_time: startTimeISO,
      end_time: endTimeISO,
      status: 'SCHEDULED', // Using schema value 'SCHEDULED'
      total_amount: totalAmount.value,
      // created_at handled by default
    }
    
    const { data: appointment, error } = await supabasePublic
      .from('appointments')
      .insert(appointmentData)
      .select()
      .single()
    
    if (error) throw error
    
    // Create appointment services
    const serviceLinks = selectedServices.value.map(service => ({
      appointment_id: appointment.id,
      service_id: service.id,
      price: service.price,
    }))
    
    const { error: serviceError } = await supabasePublic
      .from('appointment_services')
      .insert(serviceLinks)
      
    if (serviceError) throw serviceError
    
    confirmationSuccess.value = true
  } catch (error) {
    console.error('Error creating appointment:', error)
    alert('Failed to create appointment. Please try again.')
  } finally {
    isCreating.value = false
  }
}
</script>
