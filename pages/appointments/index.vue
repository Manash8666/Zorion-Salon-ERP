<template>
  <div class="min-h-screen bg-slate-50 relative overflow-hidden">
    <!-- Background -->
    <div class="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-primary-50 to-transparent -z-10"></div>
    
    <!-- Header -->
    <header class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-display font-bold text-slate-900">Appointments</h1>
          <p class="text-slate-500 text-sm mt-1">Manage and view all bookings</p>
        </div>
        <button
          @click="navigateTo('/appointments/new')"
          class="px-6 py-3 bg-gradient-to-r from-primary-600 to-primary-500 text-white rounded-xl font-medium shadow-soft hover:shadow-soft-lg transition-all"
        >
          + New Appointment
        </button>
      </div>
    </header>

    <!-- Main Content -->
    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      
      <!-- View Toggle & Filters -->
      <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <!-- View Toggle -->
        <div class="flex bg-white rounded-xl p-1 shadow-soft">
          <button
            v-for="view in views"
            :key="view"
            @click="currentView = view"
            :class="currentView === view 
              ? 'bg-primary-500 text-white shadow-sm' 
              : 'text-slate-600 hover:text-slate-800'"
            class="px-4 py-2 rounded-lg text-sm font-medium transition-all"
          >
            {{ view }}
          </button>
        </div>

        <!-- Filters -->
        <div class="flex gap-3">
          <select
            v-model="filterStatus"
            class="px-4 py-2 rounded-xl border border-slate-200 text-sm focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
          
          <input
            v-model="selectedDate"
            type="date"
            class="px-4 py-2 rounded-xl border border-slate-200 text-sm focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
          />
        </div>
      </div>

      <!-- List View -->
      <div v-if="currentView === 'List'">
        <GlassCard>
          <div v-if="filteredAppointments.length === 0" class="text-center py-12">
            <div class="w-16 h-16 bg-slate-100 rounded-full mx-auto mb-4 flex items-center justify-center text-3xl">📅</div>
            <p class="text-slate-500">No appointments found</p>
          </div>
          
          <div v-else class="space-y-3">
            <div
              v-for="apt in filteredAppointments"
              :key="apt.id"
              class="flex items-center p-4 rounded-2xl hover:bg-slate-50 transition-all border border-slate-100 cursor-pointer group"
              @click="viewAppointment(apt)"
            >
              <!-- Time -->
              <div class="w-24 flex-shrink-0">
                <p class="text-sm font-bold text-slate-800">{{ apt.date }}</p>
                <p class="text-xs text-slate-500">{{ apt.time }}</p>
              </div>
              
              <!-- Customer & Details -->
              <div class="flex-1 px-4">
                <h4 class="font-bold text-slate-800">{{ apt.customerName }}</h4>
                <p class="text-sm text-slate-500">{{ apt.services.join(', ') }}</p>
              </div>
              
              <!-- Stylist -->
              <div class="hidden md:block w-32">
                <p class="text-sm text-slate-600">{{ apt.stylist }}</p>
              </div>
              
              <!-- Status -->
              <div class="w-28">
                <span :class="getStatusClass(apt.status)" class="text-xs font-bold px-3 py-1 rounded-full capitalize">
                  {{ apt.status }}
                </span>
              </div>
              
              <!-- Amount -->
              <div class="w-24 text-right">
                <p class="font-bold text-slate-800">₹{{ apt.amount }}</p>
              </div>
              
              <!-- Actions -->
              <div class="opacity-0 group-hover:opacity-100 transition-opacity ml-4 flex space-x-2">
                <button class="p-2 rounded-lg bg-primary-50 text-primary-600 hover:bg-primary-100" title="Edit">✎</button>
                <button class="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100" title="Cancel">✕</button>
              </div>
            </div>
          </div>
        </GlassCard>
      </div>

      <!-- Calendar View -->
      <div v-if="currentView === 'Calendar'" class="grid grid-cols-1 lg:grid-cols-7 gap-4">
        <GlassCard
          v-for="day in calendarDays"
          :key="day.date"
          :padding="false"
          class="min-h-[200px]"
        >
          <div class="p-3 border-b border-slate-100">
            <p class="text-xs font-medium text-slate-500">{{ day.dayName }}</p>
            <p class="text-lg font-bold text-slate-800">{{ day.dayNum }}</p>
          </div>
          <div class="p-2 space-y-1">
            <div
              v-for="apt in day.appointments"
              :key="apt.id"
              :class="getStatusClass(apt.status)"
              class="text-xs p-2 rounded-lg cursor-pointer hover:opacity-80"
              @click="viewAppointment(apt)"
            >
              <p class="font-bold">{{ apt.time }}</p>
              <p class="truncate">{{ apt.customerName }}</p>
            </div>
          </div>
        </GlassCard>
      </div>
    </main>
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

const views = ['List', 'Calendar']
const currentView = ref('List')
const filterStatus = ref('all')
const selectedDate = ref(new Date().toISOString().split('T')[0])
const loading = ref(false)
const appointments = ref([])

// Fetch appointments from Supabase with joins
const fetchAppointments = async () => {
  loading.value = true
  try {
    const { data, error } = await supabasePublic
      .from('appointments')
      .select(`
        id,
        appointment_date,
        start_time,
        status,
        total_amount,
        customers ( name ),
        users ( name ),
        appointment_services (
          services ( name )
        )
      `)
      .order('appointment_date', { ascending: false })
      .order('start_time', { ascending: true })

    if (error) throw error

    // Transform data to match UI requirements
    appointments.value = (data || []).map(apt => ({
      id: apt.id,
      date: new Date(apt.appointment_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      time: new Date(apt.start_time).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      customerName: apt.customers?.name || 'Unknown',
      stylist: apt.users?.name || 'Unassigned',
      services: apt.appointment_services?.map(as => as.services?.name).filter(Boolean) || [],
      status: apt.status.toLowerCase(),
      amount: apt.total_amount || 0,
      rawDate: apt.appointment_date // Keep raw date for calendar filtering
    }))
  } catch (error) {
    console.error('Error fetching appointments:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchAppointments()
})

const filteredAppointments = computed(() => {
  return appointments.value.filter(apt => {
    if (filterStatus.value !== 'all' && apt.status !== filterStatus.value) return false
    return true
  })
})

const calendarDays = computed(() => {
  const days = []
  const today = new Date()
  
  for (let i = 0; i < 7; i++) {
    const date = new Date(today)
    date.setDate(today.getDate() + i)
    
    const dayName = date.toLocaleDateString('en-US', { weekday: 'short' })
    const dayNum = date.getDate()
    const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) // Matches apt.date format
    const isoDate = date.toISOString().split('T')[0] // For comparison if needed, but we use formatted 'date'
    
    const dayAppointments = appointments.value.filter(apt => apt.date === dateStr)
    
    days.push({
      date: dateStr,
      dayName,
      dayNum,
      appointments: dayAppointments
    })
  }
  
  return days
})

const getStatusClass = (status: string) => {
  const classes = {
    'pending': 'bg-yellow-100 text-yellow-700',
    'scheduled': 'bg-blue-100 text-blue-700', // Mapped 'confirmed' to 'scheduled' if DB uses 'SCHEDULED'
    'confirmed': 'bg-blue-100 text-blue-700',
    'in-progress': 'bg-purple-100 text-purple-700',
    'completed': 'bg-green-100 text-green-700',
    'cancelled': 'bg-red-100 text-red-700',
    'no_show': 'bg-red-100 text-red-700'
  }
  return classes[status] || 'bg-gray-100 text-gray-700'
}

const viewAppointment = (apt: any) => {
  navigateTo(`/appointments/${apt.id}`)
}
</script>
