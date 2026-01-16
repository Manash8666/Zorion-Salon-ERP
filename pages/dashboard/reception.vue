<template>
  <div class="min-h-screen bg-slate-50 relative overflow-hidden font-sans">
    <!-- Background Decor -->
    <div class="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-primary-50 to-transparent -z-10"></div>
    <div class="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-primary-200/30 rounded-full blur-3xl -z-10 animate-pulse-slow"></div>
    <div class="absolute top-[20%] left-[-10%] w-[400px] h-[400px] bg-secondary-200/30 rounded-full blur-3xl -z-10"></div>

    <!-- Top Navigation -->
    <header class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div class="flex justify-between items-center">
        <div>
          <h1 class="text-2xl font-display font-bold text-slate-900">
            Good Morning, <span class="text-primary-600">{{ user?.name.split(' ')[0] }}</span> 👋
          </h1>
          <p class="text-slate-500 text-sm mt-1">Reception Dashboard • {{ currentDate }}</p>
        </div>
        
        <div class="flex items-center space-x-4">
          <GlassCard variant="solid" :padding="false" class="p-2 flex items-center space-x-3 rounded-full pr-4">
            <div class="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-bold shadow-glow">
              {{ user?.name.charAt(0) }}
            </div>
            <div class="flex flex-col">
              <span class="text-sm font-semibold text-slate-800">{{ user?.name }}</span>
              <span class="text-xs text-slate-500 font-medium tracking-wide">RECEPTIONIST</span>
            </div>
          </GlassCard>
        </div>
      </div>
    </header>

    <!-- Main Content -->
    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
      
      <!-- Stats Row -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
        <GlassCard v-for="(stat, index) in stats" :key="index" :interactive="true" :glow="true">
          <div class="flex justify-between items-start mb-4">
            <div class="p-3 rounded-2xl" :class="stat.bgClass">
              <component :is="stat.icon" class="w-6 h-6" :class="stat.textClass" />
            </div>
            <span class="flex items-center text-xs font-bold px-2 py-1 rounded-full bg-white/50 text-slate-600">
              {{ stat.change }}
            </span>
          </div>
          <div>
            <p class="text-slate-500 text-sm font-medium">{{ stat.label }}</p>
            <h3 class="text-2xl font-display font-bold text-slate-800 mt-1">{{ stat.value }}</h3>
          </div>
        </GlassCard>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Quick Actions & Appointments -->
        <div class="lg:col-span-2 space-y-8">
          
          <!-- Quick Actions -->
          <section>
            <div class="flex justify-between items-center mb-4">
              <h2 class="text-lg font-display font-bold text-slate-800">Quick Actions</h2>
            </div>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <button 
                v-for="action in quickActions" 
                :key="action.label" 
                @click="action.action"
                class="group relative overflow-hidden p-6 rounded-3xl bg-white shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-soft-lg text-left"
              >
                <div class="absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-10 transition-opacity duration-300" :class="action.gradient"></div>
                <div class="w-12 h-12 rounded-2xl mb-4 flex items-center justify-center text-xl" :class="action.iconBg">
                  {{ action.emoji }}
                </div>
                <h3 class="font-semibold text-slate-800">{{ action.label }}</h3>
                <p class="text-xs text-slate-500 mt-1">{{ action.desc }}</p>
              </button>
            </div>
          </section>

          <!-- Today's Appointments -->
          <section>
            <div class="flex justify-between items-center mb-4">
              <h2 class="text-lg font-display font-bold text-slate-800">Today's Schedule</h2>
              <button class="text-sm font-medium text-primary-600 hover:text-primary-700">View Calendar →</button>
            </div>
            
            <GlassCard class="min-h-[400px]">
              <div v-if="appointments.length === 0" class="flex flex-col items-center justify-center h-64 text-slate-400">
                <div class="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4 text-2xl">📅</div>
                <p>No appointments scheduled for today</p>
              </div>
              
              <div v-else class="space-y-4">
                <div v-for="apt in appointments" :key="apt.id" class="flex items-center p-4 rounded-2xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100 group">
                  <!-- Time -->
                  <div class="w-20 flex-shrink-0 flex flex-col items-center justify-center border-r border-slate-100 pr-4">
                    <span class="text-lg font-bold text-slate-800">{{ apt.time }}</span>
                    <span class="text-xs text-slate-400 uppercase font-medium">{{ apt.ampm }}</span>
                  </div>
                  
                  <!-- Details -->
                  <div class="flex-1 px-4">
                    <div class="flex items-center justify-between mb-1">
                      <h4 class="font-bold text-slate-800">{{ apt.customerName }}</h4>
                      <span :class="getStatusClass(apt.status)" class="text-xs font-bold px-2 py-0.5 rounded-full capitalize">
                        {{ apt.status }}
                      </span>
                    </div>
                    <p class="text-sm text-slate-500 flex items-center">
                      <span class="w-2 h-2 rounded-full bg-primary-400 mr-2"></span>
                      {{ apt.service }}
                      <span class="mx-2 text-slate-300">•</span>
                      with {{ apt.stylist }}
                    </p>
                  </div>
                  
                  <!-- Actions -->
                  <div class="opacity-0 group-hover:opacity-100 transition-opacity flex space-x-2">
                    <button class="p-2 rounded-xl bg-green-50 text-green-600 hover:bg-green-100" title="Check In">✓</button>
                    <button class="p-2 rounded-xl bg-slate-50 text-slate-600 hover:bg-slate-100" title="Edit">✎</button>
                  </div>
                </div>
              </div>
            </GlassCard>
          </section>
        </div>

        <!-- Sidebar: Walk-ins & Staff -->
        <div class="space-y-8">
           <!-- Walk-in Queue -->
           <section>
            <div class="flex justify-between items-center mb-4">
              <h2 class="text-lg font-display font-bold text-slate-800">Walk-in Queue</h2>
              <span class="bg-primary-100 text-primary-700 text-xs font-bold px-2 py-1 rounded-full">2 Waiting</span>
            </div>
            
            <GlassCard>
              <div class="space-y-4">
                <div class="p-4 rounded-2xl bg-orange-50/50 border border-orange-100 relative overflow-hidden">
                  <div class="absolute left-0 top-0 bottom-0 w-1 bg-orange-400"></div>
                  <div class="flex justify-between items-start">
                    <div>
                      <h4 class="font-bold text-slate-800">Sarah M.</h4>
                      <p class="text-xs text-orange-600 font-medium mt-1">Waiting: 15 mins</p>
                    </div>
                    <button class="text-xs bg-white shadow-sm px-3 py-1.5 rounded-lg text-slate-600 hover:text-primary-600 font-medium">Assign</button>
                  </div>
                  <p class="text-sm text-slate-500 mt-2">Haircut & Blowdry</p>
                </div>

                <div class="p-4 rounded-2xl bg-slate-50 border border-slate-100 relative">
                  <div class="flex justify-between items-start">
                    <div>
                      <h4 class="font-bold text-slate-800">Rahul K.</h4>
                      <p class="text-xs text-slate-500 font-medium mt-1">Just arrived</p>
                    </div>
                    <button class="text-xs bg-white shadow-sm px-3 py-1.5 rounded-lg text-slate-600 hover:text-primary-600 font-medium">Assign</button>
                  </div>
                  <p class="text-sm text-slate-500 mt-2">Beard Trim</p>
                </div>
              </div>
              
              <button class="w-full mt-4 py-3 rounded-xl border-2 border-dashed border-slate-200 text-slate-400 font-medium hover:border-primary-300 hover:text-primary-500 hover:bg-primary-50 transition-all flex items-center justify-center">
                + Add Walk-in
              </button>
            </GlassCard>
           </section>

           <!-- Staff Availability -->
           <section>
            <h2 class="text-lg font-display font-bold text-slate-800 mb-4">Staff Status</h2>
            <GlassCard :padding="false" class="divide-y divide-slate-100">
              <div v-for="staff in staffStatus" :key="staff.name" class="p-4 flex items-center justify-between">
                <div class="flex items-center space-x-3">
                  <div class="relative">
                    <div class="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-bold">
                      {{ staff.initials }}
                    </div>
                    <div class="absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white" :class="getStaffStatusColor(staff.status)"></div>
                  </div>
                  <div>
                    <h4 class="text-sm font-bold text-slate-800">{{ staff.name }}</h4>
                    <p class="text-xs text-slate-500">{{ staff.role }}</p>
                  </div>
                </div>
                <span class="text-xs font-medium px-2 py-1 rounded-lg" :class="getStaffStatusBadge(staff.status)">
                  {{ staff.status }}
                </span>
              </div>
            </GlassCard>
           </section>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
// @ts-nocheck - Nuxt auto-imports
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '~/stores/auth-store'
import { supabasePublic } from '~/lib/supabase-admin'
import GlassCard from '~/components/ui/GlassCard.vue'
import { 
  UsersIcon, 
  CalendarIcon, 
  CurrencyRupeeIcon, 
  ClockIcon 
} from '@heroicons/vue/24/outline'

definePageMeta({
  layout: false
})

const authStore = useAuthStore()
const user = computed(() => authStore.currentUser)

// Date
const currentDate = new Date().toLocaleDateString('en-IN', { 
  weekday: 'long', 
  day: 'numeric', 
  month: 'long' 
})

// Stats Data
const stats = ref([
  { 
    label: 'Total Revenue', 
    value: '₹0', 
    change: 'Today', 
    icon: CurrencyRupeeIcon, 
    bgClass: 'bg-green-100', 
    textClass: 'text-green-600' 
  },
  { 
    label: 'Appointments', 
    value: '0', 
    change: 'Today', 
    icon: CalendarIcon, 
    bgClass: 'bg-primary-100', 
    textClass: 'text-primary-600' 
  },
  { 
    label: 'Walk-ins', 
    value: '0', 
    change: 'Active', 
    icon: UsersIcon, 
    bgClass: 'bg-orange-100', 
    textClass: 'text-orange-600' 
  },
  { 
    label: 'Avg. Wait', 
    value: '0m', 
    change: 'Est.', 
    icon: ClockIcon, 
    bgClass: 'bg-blue-100', 
    textClass: 'text-blue-600' 
  },
])

const appointments = ref<any[]>([])
const staffStatus = ref<any[]>([])

onMounted(() => {
  fetchReceptionData()
})

const fetchReceptionData = async () => {
  try {
    const today = new Date()
    today.setHours(0,0,0,0)
    const todayISO = today.toISOString()
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)
    const tomorrowISO = tomorrow.toISOString()

    // 1. Fetch Today's Appointments with Details
    const { data: apts, error } = await supabasePublic
      .from('appointments')
      .select(`
        id, start_time, status,
        customers (name),
        users (name),
        appointment_services (services (name))
      `)
      .gte('start_time', todayISO)
      .lt('start_time', tomorrowISO)
      .order('start_time')

    if (error) throw error

    // Process Appointments
    appointments.value = apts.map(a => {
        const time = new Date(a.start_time).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
        const [t, ampm] = time.split(' ')
        return {
            id: a.id,
            time: t,
            ampm: ampm || '', // fallback
            customerName: a.customers?.name || 'Unknown',
            stylist: a.users?.name || 'Unassigned',
            service: a.appointment_services?.[0]?.services?.name || 'Service', // Pick first service for display
            status: a.status.toLowerCase()
        }
    })

    // 2. Fetch Invoices for Revenue (Today)
    const { data: invoices } = await supabasePublic
       .from('invoices')
       .select('total')
       .gte('issued_at', todayISO)
       .lt('issued_at', tomorrowISO)
       .neq('payment_status', 'CANCELLED')
    
    const todayRevenue = invoices?.reduce((sum, i) => sum + (i.total || 0), 0) || 0

    // Update Stats
    stats.value[0].value = `₹${todayRevenue.toLocaleString()}`
    stats.value[1].value = apts.length.toString()
    // Walk-ins & Wait time would need specific logic or a 'walk-in' flag in appointments, typically. 
    // Note: Queue management is a future feature. Keeping '0' as placeholder.

    // 3. Staff Status
    // Fetch all staff
    const { data: staff } = await supabasePublic
      .from('users')
      .select('id, name, role')
      .eq('is_active', true)
      .neq('role', 'OWNER') // Optionally exclude owner if they don't do services

    // Determine status based on current time
    const now = new Date()
    
    // Check for active appointments right now
    const { data: activeApts } = await supabasePublic
      .from('appointments')
      .select('stylist_id')
      .lte('start_time', now.toISOString())
      .gte('end_time', now.toISOString())
      .in('status', ['confirmed', 'in-progress']) // Only count real service times

    const busyStylistIds = new Set(activeApts?.map(a => a.stylist_id))

    staffStatus.value = staff?.map(s => ({
        name: s.name,
        initials: s.name.split(' ').map((n:string) => n[0]).join('').substring(0,2),
        role: s.role,
        status: busyStylistIds.has(s.id) ? 'Busy' : 'Available'
    })) || []

  } catch (error) {
    console.error('Error fetching reception data:', error)
  }
}

// Quick Actions
const quickActions = [
  { 
    label: 'New Booking', 
    desc: 'Schedule appointment', 
    emoji: '📅', 
    iconBg: 'bg-primary-50 text-primary-600',
    gradient: 'from-primary-500 to-indigo-600',
    action: () => navigateTo('/appointments/new')
  },
  { 
    label: 'Walk-in', 
    desc: 'Register customer', 
    emoji: '🚶', 
    iconBg: 'bg-orange-50 text-orange-600',
    gradient: 'from-orange-400 to-red-500',
    action: () => navigateTo('/appointments/new?walkin=true') // Query param logic can be added later
  },
  { 
    label: 'New Invoice', 
    desc: 'Create bill', 
    emoji: '🧾', 
    iconBg: 'bg-green-50 text-green-600',
    gradient: 'from-emerald-400 to-green-600',
    action: () => navigateTo('/invoices') // Or pure create page
  },
  { 
    label: 'Add Customer', 
    desc: 'Create profile', 
    emoji: '👤', 
    iconBg: 'bg-blue-50 text-blue-600',
    gradient: 'from-blue-400 to-indigo-500',
    action: () => navigateTo('/customers') 
  },
]

const getStatusClass = (status: string) => {
  switch(status) {
    case 'confirm': // Normalize database enum if slightly different
    case 'confirmed': return 'bg-blue-100 text-blue-700'
    case 'in-progress': return 'bg-purple-100 text-purple-700'
    case 'pending': return 'bg-yellow-100 text-yellow-700'
    case 'completed': return 'bg-green-100 text-green-700'
    case 'cancelled': return 'bg-red-100 text-red-700'
    default: return 'bg-gray-100 text-gray-700'
  }
}

const getStaffStatusColor = (status: string) => {
  switch(status) {
    case 'Available': return 'bg-green-500'
    case 'Busy': return 'bg-red-500'
    case 'Break': return 'bg-yellow-500'
    default: return 'bg-gray-300'
  }
}

const getStaffStatusBadge = (status: string) => {
  switch(status) {
    case 'Available': return 'bg-green-50 text-green-700'
    case 'Busy': return 'bg-red-50 text-red-700'
    case 'Break': return 'bg-yellow-50 text-yellow-700'
    default: return 'bg-gray-50 text-gray-600'
  }
}
</script>

<style scoped>
.animate-pulse-slow {
  animation: pulse 8s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 0.5; }
  50% { opacity: 0.2; }
}
</style>
