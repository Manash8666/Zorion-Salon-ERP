<template>
  <div class="min-h-screen bg-slate-50 relative overflow-hidden font-sans">
    <!-- Background Decor -->
    <div class="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-blue-50 to-transparent -z-10"></div>
    <div class="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-blue-200/30 rounded-full blur-3xl -z-10 animate-pulse-slow"></div>

    <!-- Top Navigation -->
    <header class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div class="flex justify-between items-center">
        <div>
          <h1 class="text-2xl font-display font-bold text-slate-900">
            Welcome, <span class="text-primary-600">{{ user?.name.split(' ')[0] }}</span> 👋
          </h1>
          <p class="text-slate-500 text-sm mt-1">Employee Dashboard • {{ currentDate }}</p>
        </div>
        
        <div class="flex items-center space-x-4">
          <GlassCard variant="solid" :padding="false" class="p-2 flex items-center space-x-3 rounded-full pr-4">
            <div class="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-bold shadow-glow">
              {{ user?.name.charAt(0) }}
            </div>
            <div class="flex flex-col">
              <span class="text-sm font-semibold text-slate-800">{{ user?.name }}</span>
              <span class="text-xs text-slate-500 font-medium tracking-wide">EMPLOYEE</span>
            </div>
          </GlassCard>
        </div>
      </div>
    </header>

    <!-- Main Content -->
    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
      
      <!-- Stats Row -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
        <GlassCard :interactive="true" :glow="true">
          <div class="text-center">
            <div class="text-4xl mb-2">📅</div>
            <p class="text-slate-500 text-sm font-medium">Today's Appointments</p>
            <h3 class="text-3xl font-display font-bold text-slate-800 mt-1">{{ todayAppointments.length }}</h3>
          </div>
        </GlassCard>

        <GlassCard :interactive="true" :glow="true">
          <div class="text-center">
            <div class="text-4xl mb-2">💰</div>
            <p class="text-slate-500 text-sm font-medium">Commission (This Month)</p>
            <h3 class="text-2xl font-display font-bold text-gradient mt-1">₹{{ monthlyCommission }}</h3>
          </div>
        </GlassCard>

        <GlassCard :interactive="true" :glow="true">
          <div class="text-center">
            <div class="text-4xl mb-2">⭐</div>
            <p class="text-slate-500 text-sm font-medium">Total Services</p>
            <h3 class="text-3xl font-display font-bold text-slate-800 mt-1">{{ totalServices }}</h3>
          </div>
        </GlassCard>

        <GlassCard :interactive="true" :glow="true">
          <div class="text-center">
            <div class="text-4xl mb-2">👥</div>
            <p class="text-slate-500 text-sm font-medium">Happy Customers</p>
            <h3 class="text-3xl font-display font-bold text-green-600 mt-1">98%</h3>
          </div>
        </GlassCard>
      </div>

      <!-- Today's Schedule -->
      <section>
        <div class="flex justify-between items-center mb-4">
          <h2 class="text-lg font-display font-bold text-slate-800">My Schedule Today</h2>
        </div>
        
        <GlassCard class="min-h-[400px]">
          <div v-if="todayAppointments.length === 0" class="flex flex-col items-center justify-center h-64 text-slate-400">
            <div class="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4 text-2xl">📅</div>
            <p>No appointments scheduled for today</p>
            <p class="text-sm mt-1">Enjoy your free time!</p>
          </div>
          
          <div v-else class="space-y-4">
            <div 
              v-for="apt in todayAppointments" 
              :key="apt.id" 
              class="flex items-center p-4 rounded-2xl hover:bg-slate-50 transition-colors border border-slate-100"
            >
              <!-- Time -->
              <div class="w-24 flex-shrink-0 flex flex-col items-center justify-center border-r border-slate-100 pr-4">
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
                  <span class="w-2 h-2 rounded-full bg-blue-400 mr-2"></span>
                  {{ apt.service }}
                  <span class="mx-2 text-slate-300">•</span>
                  ₹{{ apt.price }}
                </p>
              </div>
              
              <!-- Actions -->
              <div class="flex space-x-2">
                <button 
                  v-if="apt.status === 'confirmed'"
                  @click="startService(apt)"
                  class="px-4 py-2 rounded-xl bg-green-50 text-green-600 hover:bg-green-100 text-sm font-medium transition-all"
                >
                  Start
                </button>
                <button 
                  v-if="apt.status === 'in-progress'"
                  @click="completeService(apt)"
                  class="px-4 py-2 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-100 text-sm font-medium transition-all"
                >
                  Complete
                </button>
              </div>
            </div>
          </div>
        </GlassCard>
      </section>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <!-- Commission Breakdown -->
        <section>
          <h2 class="text-lg font-display font-bold text-slate-800 mb-4">Commission Breakdown</h2>
          <GlassCard>
            <div class="space-y-4">
              <div class="flex justify-between items-center p-3 bg-slate-50 rounded-xl">
                <div>
                  <p class="text-sm text-slate-500">This Week</p>
                  <p class="font-bold text-slate-800">₹3,200</p>
                </div>
                <div class="text-green-600 text-sm font-bold">+12%</div>
              </div>
              
              <div class="flex justify-between items-center p-3 bg-slate-50 rounded-xl">
                <div>
                  <p class="text-sm text-slate-500">This Month</p>
                  <p class="font-bold text-slate-800">₹{{ monthlyCommission }}</p>
                </div>
                <div class="text-blue-600 text-sm font-bold">{{ user?.commissionRate }}% rate</div>
              </div>
              
              <div class="flex justify-between items-center p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl">
                <div>
                  <p class="text-sm text-blue-600 font-medium">Expected Payout</p>
                  <p class="text-xl font-display font-bold text-blue-700">₹{{ monthlyCommission }}</p>
                </div>
                <div class="text-xs text-blue-600">End of month</div>
              </div>
            </div>
          </GlassCard>
        </section>

        <!-- Performance -->
        <section>
          <h2 class="text-lg font-display font-bold text-slate-800 mb-4">Performance</h2>
          <GlassCard>
            <div class="space-y-4">
              <div>
                <div class="flex justify-between mb-2">
                  <span class="text-sm text-slate-600">Customer Rating</span>
                  <span class="text-sm font-bold text-green-600">4.8 / 5.0</span>
                </div>
                <div class="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div class="h-full bg-gradient-to-r from-green-400 to-green-600" style="width: 96%"></div>
                </div>
              </div>
              
              <div>
                <div class="flex justify-between mb-2">
                  <span class="text-sm text-slate-600">Repeat Customers</span>
                  <span class="text-sm font-bold text-blue-600">78%</span>
                </div>
                <div class="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div class="h-full bg-gradient-to-r from-blue-400 to-blue-600" style="width: 78%"></div>
                </div>
              </div>
              
              <div>
                <div class="flex justify-between mb-2">
                  <span class="text-sm text-slate-600">Monthly Target</span>
                  <span class="text-sm font-bold text-purple-600">85%</span>
                </div>
                <div class="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div class="h-full bg-gradient-to-r from-purple-400 to-purple-600" style="width: 85%"></div>
                </div>
              </div>
            </div>
          </GlassCard>
        </section>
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

definePageMeta({
  layout: false
})

const authStore = useAuthStore()
const user = computed(() => authStore.currentUser)

const currentDate = new Date().toLocaleDateString('en-IN', { 
  weekday: 'long', 
  day: 'numeric', 
  month: 'long' 
})

// Data Refs
const todayAppointments = ref<any[]>([])
const monthlyCommission = ref(0)
const totalServices = ref(0) // Total services done primarily for stats

onMounted(() => {
  if (user.value?.id) {
    fetchEmployeeData()
  }
})

const fetchEmployeeData = async () => {
    try {
        const userId = user.value.id
        const now = new Date()
        
        // Date ranges for queries
        const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString()
        const todayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).toISOString()
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()

        // 1. Fetch Today's Appointments
        const { data: apts, error } = await supabasePublic
            .from('appointments')
            .select(`
                id, start_time, status,
                customers (name),
                appointment_services (price, services (name))
            `)
            .eq('stylist_id', userId)
            .gte('start_time', todayStart)
            .lt('start_time', todayEnd)
            .order('start_time')
        
        if (error) throw error

        todayAppointments.value = apts.map(a => {
            const time = new Date(a.start_time).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
            const [t, ampm] = time.split(' ')
            
            // Calculate total price for this appointment
            const price = a.appointment_services?.reduce((sum, s) => sum + (s.price || 0), 0) || 0
            const serviceNames = a.appointment_services?.map(s => s.services?.name).join(', ')

            return {
                id: a.id,
                time: t,
                ampm: ampm || '',
                customerName: a.customers?.name || 'Unknown',
                service: serviceNames || 'Service',
                status: a.status.toLowerCase(),
                price: price
            }
        })

        // 2. Fetch Monthly Commission
        // Get all completed appointments for this month for this stylist
        const { data: completedApts } = await supabasePublic
            .from('appointments')
            .select('id, appointment_services(price)')
            .eq('stylist_id', userId)
            .eq('status', 'COMPLETED') // Ensure case matches DB enum
            .gte('appointment_date', monthStart)
        
        const totalRevenue = completedApts?.reduce((sum, a) => {
            return sum + (a.appointment_services?.reduce((s, serv) => s + (serv.price || 0), 0) || 0)
        }, 0) || 0

        const commissionRate = user.value.commission_rate || 0
        monthlyCommission.value = Math.round(totalRevenue * (commissionRate / 100))

        // 3. Total Services (All time or Month?) - Let's do Month for consistency with the card
        totalServices.value = completedApts?.length || 0

    } catch (e) {
        console.error('Error fetching employee data:', e)
    }
}

const getStatusClass = (status: string) => {
  switch(status) {
    case 'confirmed': return 'bg-blue-100 text-blue-700'
    case 'in-progress': return 'bg-purple-100 text-purple-700'
    case 'completed': return 'bg-green-100 text-green-700'
    default: return 'bg-gray-100 text-gray-700'
  }
}

const updateStatus = async (apt: any, newStatus: string) => {
    try {
        const { error } = await supabasePublic
            .from('appointments')
            .update({ status: newStatus.toUpperCase() })
            .eq('id', apt.id)
        
        if (error) throw error

        // Optimistic update
        apt.status = newStatus
        
        // If completed, refresh commission stats
        if (newStatus === 'completed') {
            fetchEmployeeData()
        }

    } catch (e) {
        console.error('Error updating status:', e)
        alert('Failed to update status')
    }
}

const startService = (apt: any) => updateStatus(apt, 'in-progress')
const completeService = (apt: any) => updateStatus(apt, 'completed')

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
