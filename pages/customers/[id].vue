<template>
  <div class="min-h-screen bg-slate-50 relative overflow-hidden">
     <!-- Background Decor -->
    <div class="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-secondary-50 to-transparent -z-10"></div>

    <div v-if="loading" class="flex items-center justify-center min-h-screen">
      <div class="animate-spin rounded-full h-12 w-12 border-4 border-secondary-200 border-t-secondary-600"></div>
    </div>

    <div v-else-if="!customer" class="flex flex-col items-center justify-center min-h-screen">
        <h2 class="text-2xl font-bold text-slate-800">Customer Not Found</h2>
        <button @click="navigateTo('/customers')" class="mt-4 text-secondary-600 hover:underline">← Back to List</button>
    </div>

    <div v-else class="max-w-7xl mx-auto px-4 py-8">
        <!-- Back -->
        <button @click="navigateTo('/customers')" class="mb-6 text-slate-500 hover:text-slate-800">← Back to Customers</button>

        <!-- Header Profile -->
        <GlassCard class="mb-6">
            <div class="flex flex-col md:flex-row items-center md:items-start space-y-4 md:space-y-0 md:space-x-6">
                 <div class="w-24 h-24 rounded-full bg-gradient-to-br from-secondary-400 to-secondary-600 flex items-center justify-center text-white font-bold text-4xl shadow-lg">
                    {{ customer.name.charAt(0) }}
                </div>
                <div class="flex-1 text-center md:text-left">
                    <h1 class="text-3xl font-display font-bold text-slate-900">{{ customer.name }}</h1>
                    <div class="flex flex-wrap justify-center md:justify-start gap-4 mt-2 text-slate-600">
                        <span class="flex items-center">📱 {{ customer.phone }}</span>
                        <span class="flex items-center" v-if="customer.email">✉️ {{ customer.email }}</span>
                         <span v-if="customer.is_vip" class="px-2 py-0.5 bg-purple-100 text-purple-700 text-xs font-bold rounded-full">VIP MEMBER</span>
                    </div>
                </div>
                <div class="flex space-x-3">
                     <button class="px-4 py-2 border border-slate-200 rounded-xl hover:bg-slate-50">Edit Profile</button>
                     <button @click="navigateTo('/appointments/new')" class="px-4 py-2 bg-secondary-600 text-white rounded-xl shadow-soft hover:shadow-soft-lg">New Booking</button>
                </div>
            </div>
        </GlassCard>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <!-- Left Column: Stats & Notes -->
            <div class="space-y-6">
                <GlassCard>
                    <h3 class="font-bold text-slate-800 mb-4">Customer Stats</h3>
                    <div class="grid grid-cols-2 gap-4">
                        <div class="p-3 bg-secondary-50 rounded-xl text-center">
                            <p class="text-3xl font-bold text-secondary-700">{{ stats.visits }}</p>
                            <p class="text-xs text-secondary-600 uppercase font-bold">Total Visits</p>
                        </div>
                        <div class="p-3 bg-green-50 rounded-xl text-center">
                            <p class="text-2xl font-bold text-green-700">₹{{ stats.spent }}</p>
                            <p class="text-xs text-green-600 uppercase font-bold">Total Spent</p>
                        </div>
                    </div>
                </GlassCard>

                <GlassCard>
                    <h3 class="font-bold text-slate-800 mb-2">Notes</h3>
                    <p class="text-slate-600 text-sm whitespace-pre-wrap">{{ customer.notes || 'No notes added.' }}</p>
                    <button class="mt-2 text-xs text-secondary-600 font-bold hover:underline">+ Add Note</button>
                </GlassCard>
            </div>

            <!-- Right Column: History -->
             <div class="lg:col-span-2">
                <GlassCard>
                     <h3 class="font-bold text-slate-800 mb-4">Appointment History</h3>
                     <div v-if="appointments.length === 0" class="text-center py-8 text-slate-500">
                         No appointment history found.
                     </div>
                     <div v-else class="space-y-4">
                         <div 
                            v-for="apt in appointments" 
                            :key="apt.id"
                            class="flex items-center justify-between p-4 border border-slate-100 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer"
                            @click="navigateTo(`/appointments/${apt.id}`)"
                        >
                            <div>
                                <p class="font-bold text-slate-800">{{ new Date(apt.appointment_date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric'}) }}</p>
                                <p class="text-xs text-slate-500">{{ new Date(apt.start_time).toLocaleTimeString('en-IN', {short: true}) }}</p>
                            </div>
                            <div class="flex-1 px-4">
                                <p class="text-sm font-medium text-slate-700">
                                    {{ apt.appointment_services?.map(s => s.services?.name).join(', ') }}
                                </p>
                                <p class="text-xs text-slate-500">Stylist: {{ apt.users?.name }}</p>
                            </div>
                            <div class="text-right">
                                <p class="font-bold text-slate-800">₹{{ apt.total_amount }}</p>
                                <span :class="getStatusClass(apt.status)" class="text-xs px-2 py-0.5 rounded-full capitalize font-bold">{{ apt.status.toLowerCase() }}</span>
                            </div>
                         </div>
                     </div>
                </GlassCard>
             </div>
        </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// @ts-nocheck
import { ref, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import { supabasePublic } from '~/lib/supabase-admin'
import GlassCard from '~/components/ui/GlassCard.vue'

definePageMeta({
  layout: false
})

const route = useRoute()
const loading = ref(true)
const customer = ref(null)
const appointments = ref([])

onMounted(() => {
    fetchCustomerProfile()
})

const fetchCustomerProfile = async () => {
    loading.value = true
    try {
        const id = route.params.id
        
        // 1. Fetch Customer Details
        const { data: cust, error: custErr } = await supabasePublic
            .from('customers')
            .select('*')
            .eq('id', id)
            .single()
        
        if (custErr) throw custErr
        customer.value = cust

        // 2. Fetch Appointments History
        const { data: apts, error: aptErr } = await supabasePublic
            .from('appointments')
            .select(`
                *,
                users (name),
                appointment_services ( services (name) )
            `)
            .eq('customer_id', id)
            .order('appointment_date', { ascending: false })
            
        if (aptErr) throw aptErr
        appointments.value = apts || []

    } catch (e) {
        console.error('Error loading profile:', e)
    } finally {
        loading.value = false
    }
}

const stats = computed(() => {
    const visits = appointments.value.filter(a => a.status === 'COMPLETED').length
    const spent = appointments.value
        .filter(a => a.status === 'COMPLETED')
        .reduce((sum, a) => sum + (a.total_amount || 0), 0)
    return { visits, spent }
})

const getStatusClass = (status: string) => {
  const classes = {
    'SCHEDULED': 'bg-blue-100 text-blue-700',
    'CONFIRMED': 'bg-blue-100 text-blue-700',
    'IN-PROGRESS': 'bg-purple-100 text-purple-700',
    'COMPLETED': 'bg-green-100 text-green-700',
    'CANCELLED': 'bg-red-100 text-red-700',
  }
  return classes[status] || 'bg-gray-100 text-gray-700'
}
</script>
