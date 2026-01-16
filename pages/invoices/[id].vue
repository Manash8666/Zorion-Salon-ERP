<template>
  <div class="min-h-screen bg-slate-50 print:bg-white p-4 md:p-8">
      
    <!-- Actions (Hidden in Print) -->
    <div class="max-w-3xl mx-auto mb-6 flex justify-between items-center print:hidden">
        <button @click="navigateTo('/invoices')" class="text-slate-500 hover:text-slate-800">
            ← Back to Invoices
        </button>
        <div class="flex gap-2">
            <button @click="printInvoice" class="px-4 py-2 bg-slate-800 text-white rounded-lg flex items-center gap-2 hover:bg-slate-900 transition-colors">
                <span>🖨️</span> Print Invoice
            </button>
            <button @click="shareInvoice" class="px-4 py-2 bg-green-600 text-white rounded-lg flex items-center gap-2 hover:bg-green-700 transition-colors">
                <span>📱</span> Share
            </button>
        </div>
    </div>

    <!-- Error State -->
    <div v-if="!invoice && !loading" class="text-center py-12">
        <h2 class="text-2xl font-bold text-slate-800">Invoice Not Found</h2>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="flex justify-center py-12">
        <div class="animate-spin rounded-full h-12 w-12 border-4 border-slate-200 border-t-slate-800"></div>
    </div>

    <!-- Invoice Content -->
    <div v-if="invoice" id="invoice-printable" class="max-w-3xl mx-auto bg-white shadow-xl print:shadow-none rounded-xl p-8 md:p-12 border border-slate-100 print:border-none">
        <!-- Header -->
        <div class="flex justify-between items-start border-b border-slate-100 pb-8 mb-8">
            <div>
                <h1 class="text-4xl font-display font-bold text-slate-900 mb-2">INVOICE</h1>
                <p class="text-slate-500">#{{ invoice.invoice_number }}</p>
                <div class="mt-4">
                    <span :class="getStatusClass(invoice.payment_status)" class="px-3 py-1 rounded-full text-sm font-bold border">
                        {{ invoice.payment_status }}
                    </span>
                </div>
            </div>
            <div class="text-right">
                <h2 class="font-bold text-xl text-slate-800">{{ salon.name }}</h2>
                <div class="text-sm text-slate-500 mt-2 whitespace-pre-wrap">{{ salon.address }}</div>
                <div class="text-sm text-slate-500 mt-1">{{ salon.phone }}</div>
                <div class="text-sm text-slate-500">{{ salon.website }}</div>
            </div>
        </div>

        <!-- Info Grid -->
        <div class="grid grid-cols-2 gap-8 mb-8">
            <div>
                <p class="text-xs text-slate-400 uppercase font-bold mb-1">Bill To</p>
                <h3 class="font-bold text-slate-800 text-lg">{{ invoice.customers?.name }}</h3>
                <p class="text-slate-500 text-sm">{{ invoice.customers?.phone }}</p>
                <p class="text-slate-500 text-sm">{{ invoice.customers?.email }}</p>
            </div>
            <div class="text-right">
                <div class="mb-2">
                    <p class="text-xs text-slate-400 uppercase font-bold mb-1">Date</p>
                    <p class="font-medium text-slate-800">{{ new Date(invoice.issued_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) }}</p>
                </div>
                <div>
                     <p class="text-xs text-slate-400 uppercase font-bold mb-1">Stylist</p>
                    <p class="font-medium text-slate-800">{{ invoice.appointments?.users?.name || 'Standard Service' }}</p>
                </div>
            </div>
        </div>

        <!-- Items Table -->
        <table class="w-full mb-8">
            <thead>
                <tr class="border-b-2 border-slate-100">
                    <th class="text-left py-3 text-sm font-bold text-slate-600">Service Description</th>
                    <th class="text-right py-3 text-sm font-bold text-slate-600">Amount</th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="(item, index) in invoiceItems" :key="index" class="border-b border-slate-50">
                    <td class="py-4 text-slate-800">{{ item.services?.name }}</td>
                    <td class="py-4 text-right font-medium text-slate-800">₹{{ item.price }}</td>
                </tr>
                <!-- Spacer -->
                <tr v-if="invoiceItems.length < 3">
                     <td class="py-4">&nbsp;</td><td class="py-4">&nbsp;</td>
                </tr>
            </tbody>
        </table>

        <!-- Totals -->
        <div class="flex justify-end mb-12">
            <div class="w-1/2 space-y-3">
                <div class="flex justify-between text-slate-500">
                    <span>Subtotal</span>
                    <span>₹{{ invoice.subtotal }}</span>
                </div>
                <div v-if="invoice.discount > 0" class="flex justify-between text-green-600">
                    <span>Discount</span>
                    <span>- ₹{{ invoice.discount }}</span>
                </div>
                <div class="flex justify-between font-bold text-xl text-slate-900 pt-3 border-t border-slate-200">
                    <span>Total</span>
                    <span>₹{{ invoice.total }}</span>
                </div>
            </div>
        </div>

        <!-- Footer -->
        <div class="text-center text-slate-400 text-xs border-t border-slate-100 pt-8">
            <p class="mb-1">Thank you for visiting {{ salon.name }}!</p>
            <p>For support or feedback, please contact {{ salon.phone }}</p>
        </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// @ts-nocheck
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { supabasePublic } from '~/lib/supabase-admin'
import { waha } from '~/utils/waha-client' // Assumed utility

definePageMeta({
  layout: false
})

const route = useRoute()
const loading = ref(true)
const invoice = ref(null)
const invoiceItems = ref([])
const salon = ref({
    name: 'Zorion Salon',
    address: 'Ahmedabad',
    phone: '',
    website: ''
})

onMounted(async () => {
    // Load Salon Settings from LocalStorage (fastest for MVP)
    const saved = localStorage.getItem('zorion_salon_settings')
    if (saved) {
        salon.value = JSON.parse(saved)
    }

    await fetchInvoice()
})

const fetchInvoice = async () => {
    loading.value = true
    try {
        const id = route.params.id
        
        // Fetch Invoice + Related Data
        const { data, error } = await supabasePublic
            .from('invoices')
            .select(`
                *,
                customers(*),
                appointments(
                    *,
                    users(name),
                    appointment_services(
                        price, 
                        services(name)
                    )
                )
            `)
            .eq('id', id)
            .single()
            
        if (error) throw error
        invoice.value = data
        
        //Flatten items for easier display
        invoiceItems.value = data.appointments?.appointment_services || []

    } catch (e) {
        console.error('Error fetching invoice:', e)
    } finally {
        loading.value = false
    }
}

const getStatusClass = (status) => {
    const map = {
        'PAID': 'bg-green-100 text-green-700 border-green-200',
        'PENDING': 'bg-orange-100 text-orange-700 border-orange-200',
        'CANCELLED': 'bg-red-100 text-red-700 border-red-200'
    }
    return map[status] || 'bg-gray-100'
}

const printInvoice = () => {
    window.print()
}

const shareInvoice = async () => {
    if(!invoice.value) return 
    const msg = `🧾 *Invoice #${invoice.value.invoice_number}* from ${salon.value.name}\n\nAmount: ₹${invoice.value.total}\nDate: ${new Date(invoice.value.issued_at).toLocaleDateString()}\n\nThank you for your business!`
    
    if(confirm('Send via WhatsApp?')) {
        try {
            await waha.sendText(invoice.value.customers.phone, msg)
            alert('Sent!')
        } catch(e) {
            alert('Failed to send.')
        }
    }
}
</script>

<style scoped>
@media print {
    /* Ensure background graphics are printed if user allows, but mostly we want clean white */
    body {
        background: white;
    }
    .print\:hidden {
        display: none !important;
    }
    .print\:shadow-none {
        box-shadow: none !important;
    }
    .print\:border-none {
        border: none !important;
    }
}
</style>
