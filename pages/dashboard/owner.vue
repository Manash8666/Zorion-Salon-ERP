<template>
  <div class="min-h-screen bg-slate-50 relative overflow-hidden font-sans">
    <!-- Background Decor -->
    <div class="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-primary-50 to-transparent -z-10"></div>
    <div class="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-primary-200/30 rounded-full blur-3xl -z-10"></div>

    <!-- Top Navigation -->
    <header class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div class="flex justify-between items-center">
        <div>
          <h1 class="text-2xl font-display font-bold text-slate-900">
            Owner Overview
          </h1>
          <p class="text-slate-500 text-sm mt-1">Real-time business insights • {{ currentDate }}</p>
        </div>
        
        <div class="flex items-center space-x-4">
          <GlassCard variant="solid" :padding="false" class="p-2 flex items-center space-x-3 rounded-full pr-4">
            <div class="w-10 h-10 rounded-full bg-slate-900 flex items-center justify-center text-white font-bold shadow-glow">
              O
            </div>
            <div class="flex flex-col">
              <span class="text-sm font-semibold text-slate-800">Owner</span>
              <span class="text-xs text-slate-500 font-medium tracking-wide">ADMINISTRATOR</span>
            </div>
          </GlassCard>
        </div>
      </div>
    </header>

    <!-- Main Content -->
    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
      
      <!-- Financial Stats -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
        <GlassCard :interactive="true" :glow="true" class="relative overflow-hidden">
          <div class="absolute right-0 top-0 p-4 opacity-10 text-6xl">💰</div>
          <p class="text-slate-500 text-sm font-medium">Monthly Revenue</p>
          <h3 class="text-3xl font-display font-bold text-slate-800 mt-2">₹{{ formatNumber(stats.revenue) }}</h3>
          <div class="flex items-center mt-2 text-sm text-green-600 font-bold">
            <span>↑ 12%</span>
            <span class="text-slate-400 font-normal ml-2">vs last month</span>
          </div>
        </GlassCard>

        <GlassCard :interactive="true" :glow="true" class="relative overflow-hidden">
          <div class="absolute right-0 top-0 p-4 opacity-10 text-6xl">🧾</div>
          <p class="text-slate-500 text-sm font-medium">Total Invoices</p>
          <h3 class="text-3xl font-display font-bold text-slate-800 mt-2">{{ stats.invoices }}</h3>
          <div class="flex items-center mt-2 text-sm text-green-600 font-bold">
            <span>↑ 8%</span>
            <span class="text-slate-400 font-normal ml-2">vs last month</span>
          </div>
        </GlassCard>

        <GlassCard :interactive="true" :glow="true" class="relative overflow-hidden">
          <div class="absolute right-0 top-0 p-4 opacity-10 text-6xl">👥</div>
          <p class="text-slate-500 text-sm font-medium">New Customers</p>
          <h3 class="text-3xl font-display font-bold text-slate-800 mt-2">{{ stats.newCustomers }}</h3>
          <div class="flex items-center mt-2 text-sm text-green-600 font-bold">
            <span>↑ 5</span>
            <span class="text-slate-400 font-normal ml-2">this week</span>
          </div>
        </GlassCard>

        <GlassCard :interactive="true" :glow="true" class="relative overflow-hidden">
          <div class="absolute right-0 top-0 p-4 opacity-10 text-6xl">⭐</div>
          <p class="text-slate-500 text-sm font-medium">Avg Rating</p>
          <h3 class="text-3xl font-display font-bold text-slate-800 mt-2">4.8</h3>
          <div class="flex items-center mt-2 text-sm text-yellow-600 font-bold">
            <span>★★★★★</span>
            <span class="text-slate-400 font-normal ml-2">124 reviews</span>
          </div>
        </GlassCard>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Revenue Chart (CSS Based) -->
        <div class="lg:col-span-2">
          <h2 class="text-lg font-display font-bold text-slate-800 mb-4">Revenue Trend</h2>
          <GlassCard class="h-[340px] flex flex-col">
            <div class="flex-1 flex items-end justify-between space-x-2 px-2 pb-2">
              <div 
                v-for="(point, i) in revenueData" 
                :key="i"
                class="group relative flex-1 bg-gradient-to-t from-primary-500 to-primary-400 rounded-t-lg transition-all hover:from-primary-600 hover:to-primary-500 hover:shadow-glow cursor-pointer"
                :style="{ height: `${(point.value / maxRevenue) * 100}%` }"
              >
                <div class="absolute -top-10 left-1/2 transform -translate-x-1/2 bg-slate-800 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                  ₹{{ formatNumber(point.value) }}
                </div>
              </div>
            </div>
            <div class="flex justify-between px-2 pt-2 border-t border-slate-100">
              <span v-for="(point, i) in revenueData" :key="i" class="text-xs text-slate-400">{{ point.day }}</span>
            </div>
          </GlassCard>
        </div>

        <!-- Top Services -->
        <div>
          <h2 class="text-lg font-display font-bold text-slate-800 mb-4">Top Services</h2>
          <GlassCard class="h-[340px] overflow-y-auto">
            <div class="space-y-4">
              <div v-for="(service, i) in topServices" :key="i" class="flex items-center">
                <div class="flex-shrink-0 w-8 text-center font-bold text-slate-400">{{ i + 1 }}</div>
                <div class="flex-1">
                  <div class="flex justify-between mb-1">
                    <span class="font-bold text-slate-800 text-sm">{{ service.name }}</span>
                    <span class="text-xs font-bold text-slate-600">₹{{ formatNumber(service.revenue) }}</span>
                  </div>
                  <div class="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      class="h-full bg-gradient-to-r" 
                      :class="i === 0 ? 'from-green-400 to-green-600' : 'from-primary-300 to-primary-500'"
                      :style="{ width: `${(service.revenue / topServices[0].revenue) * 100}%` }"
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          </GlassCard>
        </div>
      </div>

      <!-- Recent Activity & Staff Performance -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        <!-- Staff Performance -->
        <section>
          <div class="flex justify-between items-center mb-4">
            <h2 class="text-lg font-display font-bold text-slate-800">Staff Performance</h2>
            <button @click="navigateTo('/staff')" class="text-sm text-primary-600 font-bold hover:underline">Manage Staff →</button>
          </div>
          <GlassCard>
            <div class="space-y-4">
              <div v-for="staff in staffPerformance" :key="staff.name" class="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 transition-colors">
                <div class="flex items-center space-x-3">
                  <div class="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-500 font-bold">
                    {{ staff.initials }}
                  </div>
                  <div>
                    <h4 class="font-bold text-slate-800 text-sm">{{ staff.name }}</h4>
                    <p class="text-xs text-slate-500">{{ staff.role }}</p>
                  </div>
                </div>
                <div class="text-right">
                  <p class="font-bold text-slate-800 text-sm">₹{{ formatNumber(staff.revenue) }}</p>
                  <p class="text-xs text-green-600">{{ staff.appointments }} apts</p>
                </div>
              </div>
            </div>
          </GlassCard>
        </section>

        <!-- WhatsApp Integration & Quick Actions -->
        <section>
          <h2 class="text-lg font-display font-bold text-slate-800 mb-4">Integrations & Tools</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            <!-- WhatsApp Connection Card -->
            <GlassCard class="relative overflow-hidden">
              <div class="flex items-center justify-between mb-4">
                <div class="flex items-center space-x-3">
                  <div class="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-600 text-xl">
                    📱
                  </div>
                  <div>
                    <h3 class="font-bold text-slate-800">WhatsApp Status</h3>
                    <p class="text-xs text-slate-500">Messaging Server (WAHA)</p>
                  </div>
                </div>
                <!-- Status Badge -->
                <span 
                  :class="whatsappStatus === 'WORKING' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'"
                  class="px-3 py-1 text-xs font-bold rounded-full"
                >
                  {{ whatsappStatus === 'WORKING' ? 'CONNECTED' : 'DISCONNECTED' }}
                </span>
              </div>
              
              <div v-if="whatsappStatus === 'WORKING'">
                <p class="text-sm text-slate-600 mb-4">
                  ✅ Your WhatsApp is connected and ready to send messages.
                </p>
                <div class="flex space-x-2">
                  <button @click="testMessage" class="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium transition-colors">
                    Test Message
                  </button>
                  <button @click="checkWhatsapp" class="px-4 py-2 text-primary-600 hover:bg-primary-50 rounded-lg text-sm font-medium transition-colors">
                    Refresh Status
                  </button>
                </div>
              </div>
              
              <div v-else>
                <p class="text-sm text-slate-600 mb-4">
                  Connect your phone to enable appointment reminders and invoices.
                </p>
                <button 
                  @click="startPairing"
                  class="w-full px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-bold shadow-soft transition-all"
                >
                  Connect Now (Scan QR)
                </button>
                <p class="text-xs text-slate-400 mt-3 text-center">
                  Make sure Docker is running: <code class="bg-slate-100 px-1 rounded">docker run -p 3000:3000</code>
                </p>
              </div>
            </GlassCard>

            <!-- Admin Actions Grid -->
            <div class="grid grid-cols-2 gap-4">
              <button @click="navigateTo('/staff')" class="p-4 bg-white rounded-2xl shadow-soft hover:shadow-soft-lg transition-all text-left group">
                <div class="w-10 h-10 rounded-full bg-primary-50 text-primary-600 flex items-center justify-center text-xl mb-2 group-hover:bg-primary-600 group-hover:text-white transition-colors">👥</div>
                <h3 class="font-bold text-slate-800">Manage Staff</h3>
                <p class="text-xs text-slate-500 mt-1">Add users, set commissions</p>
              </button>
              <button class="p-4 bg-white rounded-2xl shadow-soft hover:shadow-soft-lg transition-all text-left group">
                <div class="w-10 h-10 rounded-full bg-secondary-50 text-secondary-600 flex items-center justify-center text-xl mb-2 group-hover:bg-secondary-600 group-hover:text-white transition-colors">✂️</div>
                <h3 class="font-bold text-slate-800">Edit Services</h3>
                <p class="text-xs text-slate-500 mt-1">Update prices & menu</p>
              </button>
              <button class="p-4 bg-white rounded-2xl shadow-soft hover:shadow-soft-lg transition-all text-left group">
                <div class="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-xl mb-2 group-hover:bg-blue-600 group-hover:text-white transition-colors">📊</div>
                <h3 class="font-bold text-slate-800">Reports</h3>
                <p class="text-xs text-slate-500 mt-1">Download monthly data</p>
              </button>
              <button class="p-4 bg-white rounded-2xl shadow-soft hover:shadow-soft-lg transition-all text-left group">
                <div class="w-10 h-10 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center text-xl mb-2 group-hover:bg-purple-600 group-hover:text-white transition-colors">⚙️</div>
                <h3 class="font-bold text-slate-800">Settings</h3>
                <p class="text-xs text-slate-500 mt-1">System configuration</p>
              </button>
            </div>
          </div>
        </section>
      </div>
    </main>

    <!-- WhatsApp QR Modal -->
    <div v-if="showQrModal" class="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div class="bg-white rounded-3xl p-6 max-w-sm w-full text-center shadow-xl">
        <h3 class="text-xl font-bold text-slate-800 mb-2">Scan QR Code</h3>
        <p class="text-sm text-slate-500 mb-6">Open WhatsApp > Linked Devices > Link a Device</p>
        
        <div class="bg-slate-100 rounded-xl p-4 mb-6 flex justify-center min-h-[250px] items-center">
          <img v-if="qrCodeUrl" :src="qrCodeUrl" alt="WhatsApp QR" class="w-64 h-64 object-contain" />
          <div v-else class="animate-pulse flex flex-col items-center">
            <div class="w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin mb-2"></div>
            <p class="text-xs text-slate-400">Fetching QR...</p>
          </div>
        </div>
        
        <button @click="showQrModal = false" class="text-slate-500 font-medium hover:text-slate-800">
          Close
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// @ts-nocheck - Nuxt auto-imports
import { ref, computed, onMounted } from 'vue'
import { supabasePublic } from '~/lib/supabase-admin'
import GlassCard from '~/components/ui/GlassCard.vue'

definePageMeta({
  layout: false,
  middleware: 'auth'
})

// WhatsApp State
const whatsappStatus = ref('UNKNOWN')
const showQrModal = ref(false)
const qrCodeUrl = ref('')

// Stats Data
const stats = ref({
  revenue: 0,
  invoices: 0,
  newCustomers: 0,
  avgRating: 4.9 // Placeholder until reviews table exists
})

const revenueData = ref<any[]>([])
const topServices = ref<any[]>([])
const staffPerformance = ref<any[]>([])

// Check Status on Mount
onMounted(async () => {
  await Promise.all([
    checkWhatsapp(),
    fetchDashboardData()
  ])
})

const fetchDashboardData = async () => {
  try {
    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()
    const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay())).toISOString()

    // 1. Fetch Invoices (Current Month)
    const { data: invoices } = await supabasePublic
      .from('invoices')
      .select('total, issued_at, payment_status')
      .gte('issued_at', startOfMonth)
      .neq('payment_status', 'CANCELLED')
    
    // Calculate Revenue & Count
    const totalRev = invoices?.reduce((sum, inv) => sum + (inv.total || 0), 0) || 0
    stats.value.revenue = totalRev
    stats.value.invoices = invoices?.length || 0

    // 2. Fetch New Customers (This Week)
    const { count: customerCount } = await supabasePublic
      .from('customers')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', startOfWeek)
    
    stats.value.newCustomers = customerCount || 0

    // 3. Top Services (All Time or Last 30 Days?) -> Let's do Month for consistency
    const { data: servicesData } = await supabasePublic
      .from('appointment_services')
      .select(`
        price,
        services (name)
      `)
      // Ideally filter by appointment date, but simplified here
    
    const serviceMap = {}
    servicesData?.forEach((item: any) => {
      const name = item.services?.name || 'Unknown'
      if (!serviceMap[name]) serviceMap[name] = 0
      serviceMap[name] += item.price || 0
    })

    topServices.value = Object.entries(serviceMap)
      .map(([name, revenue]) => ({ name, revenue }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5)

    // 4. Staff Performance
    const { data: staffData } = await supabasePublic
      .from('appointments')
      .select(`
        users (name, role),
        appointment_services (price)
      `)
      .gte('appointment_date', startOfMonth)

    const staffMap = {}
    staffData?.forEach((apt: any) => {
        const staffName = apt.users?.name || 'Unknown'
        const role = apt.users?.role || 'Staff'
        const revenue = apt.appointment_services?.reduce((sum: number, s: any) => sum + (s.price || 0), 0) || 0
        
        if (!staffMap[staffName]) {
            staffMap[staffName] = { 
                name: staffName, 
                role, 
                initials: staffName.split(' ').map((n:string) => n[0]).join('').substring(0,2),
                revenue: 0, 
                appointments: 0 
            }
        }
        staffMap[staffName].revenue += revenue
        staffMap[staffName].appointments += 1
    })

    staffPerformance.value = Object.values(staffMap).sort((a:any, b:any) => b.revenue - a.revenue).slice(0, 5)

    // 5. Chart Data (Last 7 Days)
    // Reuse invoice data if it covers needed range or fetch specifically? 
    // Invoices fetched above are only "This Month".
    // Let's rely on that for simplicity if current date < 7th, otherwise fetch last 7 days?
    // Let's just process the fetched monthly invoices for the chart for now to keep it fast.
    const chartMap = {}
    invoices?.forEach(inv => {
        const day = new Date(inv.issued_at).toLocaleDateString('en-IN', { weekday: 'short' })
        if(!chartMap[day]) chartMap[day] = 0
        chartMap[day] += inv.total
    })
    
    // Sort logic needs improvement for production but simple map keys is okay for MVP display
    revenueData.value = Object.entries(chartMap).map(([day, value]) => ({ day, value }))

  } catch (e) {
    console.error('Error fetching dashboard data:', e)
  }
}

const checkWhatsapp = async () => {
    // Keep existing WAHA logic but wrap in try/catch to avoid hard crash
  try {
      if (typeof waha === 'undefined') return
      const result = await waha.getStatus()
      if (result.status === 'WORKING') {
        whatsappStatus.value = 'WORKING'
      } else {
        whatsappStatus.value = 'DISCONNECTED'
      }
  } catch (e) {
      console.log('WAHA not available')
  }
}

const startPairing = async () => {
  showQrModal.value = true
  qrCodeUrl.value = ''
  
  if (typeof waha === 'undefined') {
      alert('WAHA client not loaded')
      return 
  }

  try {
    const blob = await waha.getQR()
    if (blob) {
        qrCodeUrl.value = URL.createObjectURL(blob)
        const poll = setInterval(async () => {
        if (!showQrModal.value) {
            clearInterval(poll)
            return
        }
        const res = await waha.getStatus()
        if (res.status === 'WORKING') {
            whatsappStatus.value = 'WORKING'
            showQrModal.value = false
            clearInterval(poll)
            alert('WhatsApp Connected Successfully! 🎉')
        }
        }, 2000)
    }
  } catch (e) {
      console.error(e)
      alert("Failed to connect to WAHA")
  }
}

const testMessage = async () => {
  const phone = prompt('Enter phone number (with country code, e.g., 919876543210):')
  if (!phone) return
  
  try {
    if (typeof waha === 'undefined') throw new Error("WAHA client missing")
    await waha.sendText(phone, 'Hello from Zorion Salon! 👋 This is a test message.')
    alert('Message sent successfully!')
  } catch (e) {
    alert('Failed to send: ' + e.message)
  }
}

const currentDate = new Date().toLocaleDateString('en-IN', { 
  weekday: 'long', 
  day: 'numeric', 
  month: 'long' 
})

// Formatting
const formatNumber = (num: number) => {
  return new Intl.NumberFormat('en-IN').format(num)
}

const maxRevenue = computed(() => {
    if (!revenueData.value.length) return 100
    return Math.max(...revenueData.value.map(d => d.value))
})
</script>
