<template>
  <div class="min-h-screen bg-slate-50 relative overflow-hidden">
    <!-- Background Decor -->
    <div class="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-blue-50 to-transparent -z-10"></div>

    <!-- Loading State -->
    <div v-if="loading" class="flex items-center justify-center min-h-screen">
      <div class="animate-spin rounded-full h-12 w-12 border-4 border-primary-200 border-t-primary-600"></div>
    </div>

    <!-- Error State -->
    <div v-else-if="!appointment" class="flex flex-col items-center justify-center min-h-screen">
      <h2 class="text-2xl font-bold text-slate-800 mb-2">Appointment Not Found</h2>
      <button @click="navigateTo('/appointments')" class="text-primary-600 hover:underline">← Back to Appointments</button>
    </div>

    <!-- Main Content -->
    <div v-else class="max-w-4xl mx-auto px-4 py-8">
      <!-- Back Button -->
      <button 
        @click="navigateTo('/appointments')"
        class="mb-6 flex items-center text-slate-500 hover:text-slate-800 transition-colors"
      >
        ← Back to List
      </button>

      <!-- Header -->
      <div class="flex justify-between items-start mb-8">
        <div>
          <div class="flex items-center space-x-3 mb-2">
            <h1 class="text-3xl font-display font-bold text-slate-900">Appointment Details</h1>
            <span :class="getStatusClass(appointment.status)" class="px-3 py-1 rounded-full text-sm font-bold uppercase">
              {{ appointment.status }}
            </span>
          </div>
          <p class="text-slate-500">ID: #{{ appointment.id.split('-')[0] }}</p>
        </div>
        
        <div class="flex space-x-3">
            <!-- Edit button could go here -->
            <button 
                v-if="appointment.status === 'SCHEDULED' || appointment.status === 'CONFIRMED'"
                @click="updateStatus('CANCELLED')"
                class="px-4 py-2 bg-red-50 text-red-600 rounded-xl font-medium hover:bg-red-100 transition-colors"
            >
                Cancel Booking
            </button>
            <button 
                v-if="appointment.status !== 'COMPLETED' && appointment.status !== 'CANCELLED'"
                @click="updateStatus('COMPLETED')"
                class="px-4 py-2 bg-green-500 text-white rounded-xl font-medium hover:bg-green-600 shadow-soft hover:shadow-soft-lg transition-all"
            >
                Mark Complete
            </button>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <!-- Main Info -->
        <GlassCard class="md:col-span-2 space-y-6">
            <!-- Customer -->
            <div class="flex items-center space-x-4 p-4 bg-slate-50 rounded-xl">
                <div class="w-12 h-12 bg-gradient-to-br from-blue-400 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold text-xl">
                    {{ appointment.customers?.name?.charAt(0) }}
                </div>
                <div>
                    <h3 class="font-bold text-lg text-slate-800">{{ appointment.customers?.name }}</h3>
                    <p class="text-slate-500">{{ appointment.customers?.phone }}</p>
                </div>
            </div>

            <!-- Services -->
            <div>
                <h3 class="font-bold text-slate-800 mb-3">Services</h3>
                <div class="space-y-2">
                    <div 
                        v-for="item in appointment.appointment_services" 
                        :key="item.id"
                        class="flex justify-between p-3 border border-slate-100 rounded-lg"
                    >
                        <span class="font-medium text-slate-700">{{ item.services?.name }}</span>
                        <span class="font-bold text-slate-800">₹{{ item.price }}</span>
                    </div>
                </div>
                <div class="flex justify-between mt-4 pt-4 border-t border-slate-100">
                    <span class="font-bold text-slate-800">Total</span>
                    <span class="font-bold text-xl text-primary-600">₹{{ appointment.total_amount }}</span>
                </div>
            </div>
        </GlassCard>

        <!-- Sidebar Info -->
        <div class="space-y-6">
            <GlassCard>
                <div class="space-y-4">
                    <div>
                        <p class="text-xs text-slate-500 uppercase font-bold mb-1">Date</p>
                        <p class="font-medium text-slate-800">
                            {{ new Date(appointment.appointment_date).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) }}
                        </p>
                    </div>
                    <div>
                        <p class="text-xs text-slate-500 uppercase font-bold mb-1">Time</p>
                        <p class="font-medium text-slate-800">
                             {{ new Date(appointment.start_time).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }) }}
                             - 
                             {{ new Date(appointment.end_time).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }) }}
                        </p>
                    </div>
                    <div>
                        <p class="text-xs text-slate-500 uppercase font-bold mb-1">Stylist</p>
                        <div class="flex items-center space-x-2">
                            <div class="w-6 h-6 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center text-xs font-bold">
                                {{ appointment.users?.name?.charAt(0) }}
                            </div>
                            <span class="font-medium text-slate-800">{{ appointment.users?.name }}</span>
                        </div>
                    </div>
                </div>
            </GlassCard>
            
            <!-- Quick Actions -->
             <GlassCard>
                <h3 class="font-bold text-slate-800 mb-3 text-sm">Actions</h3>
                <div class="space-y-2">
                     <button @click="generateInvoice" class="w-full py-2 bg-gradient-to-r from-green-600 to-green-500 text-white rounded-lg text-sm font-medium hover:shadow-lg transition-all flex items-center justify-center space-x-2">
                        <span>🧾 Generate Invoice</span>
                    </button>
                     <button @click="sendWhatsapp" class="w-full py-2 bg-green-50 text-green-700 rounded-lg text-sm font-medium hover:bg-green-100 transition-colors flex items-center justify-center space-x-2">
                        <span>📱 Send Reminder</span>
                    </button>
                    <!-- Future: Other Actions -->
                </div>
             </GlassCard>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// @ts-nocheck
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { supabasePublic } from '~/lib/supabase-admin'
import GlassCard from '~/components/ui/GlassCard.vue'
import { waha } from '~/utils/waha-client'

definePageMeta({
  layout: false
})

const route = useRoute()
const loading = ref(true)
const appointment = ref(null)

onMounted(() => {
    fetchAppointment()
})

const fetchAppointment = async () => {
    loading.value = true
    try {
        const { data, error } = await supabasePublic
            .from('appointments')
            .select(`
                *,
                customers ( name, phone, email ),
                users ( name, role ),
                appointment_services (
                    id, price,
                    services ( name )
                )
            `)
            .eq('id', route.params.id)
            .single()
        
        if (error) throw error
        appointment.value = data
    } catch (e) {
        console.error('Error fetching details:', e)
    } finally {
        loading.value = false
    }
}

const updateStatus = async (status: string) => {
    if (!confirm(`Are you sure you want to mark this appointment as ${status}?`)) return

    try {
        const { error } = await supabasePublic
            .from('appointments')
            .update({ status })
            .eq('id', appointment.value.id)
        
        if (error) throw error
        
        appointment.value.status = status
        alert(`Appointment marked as ${status}`)
    } catch (e) {
        console.error('Error updating status:', e)
        alert('Failed to update status')
    }
}

const sendWhatsapp = async () => {
    try {
        const phone = appointment.value.customers?.phone
        if (!phone) throw new Error('Customer phone missing')
        
        const msg = `Hi ${appointment.value.customers.name}, this is a reminder for your appointment at Zorion Salon today at ${new Date(appointment.value.start_time).toLocaleTimeString('en-IN', {hour:'2-digit', minute:'2-digit'})}. See you soon!`
        
        await waha.sendText(phone, msg)
        alert('Reminder sent!')
    } catch (e) {
        console.error(e)
        alert('Failed to send WhatsApp')
    }
}

const generateInvoice = () => {
    navigateTo(`/invoices?appointment_id=${appointment.value.id}`)
}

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
