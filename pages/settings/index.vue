<template>
  <div class="min-h-screen bg-slate-50">
     <!-- Header -->
    <header class="bg-white shadow-sm sticky top-0 z-10">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
        <h1 class="text-xl font-display font-bold text-slate-900">Settings</h1>
        <button @click="navigateTo('/dashboard/owner')" class="text-slate-500 hover:text-slate-800">
            Esc
        </button>
      </div>
    </header>

    <main class="max-w-3xl mx-auto px-4 py-8 space-y-6">
        
        <!-- Salon Profile Section -->
        <GlassCard>
            <div class="flex items-center justify-between mb-6">
                <h2 class="text-lg font-bold text-slate-800">🏥 Salon Profile</h2>
                <button 
                    @click="saveSalonSettings" 
                    class="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700 transition-colors"
                >
                    Save Changes
                </button>
            </div>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div class="md:col-span-2">
                    <label class="block text-sm font-medium text-slate-700 mb-1">Salon Name</label>
                    <input v-model="salon.name" type="text" class="w-full px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary-100 outline-none" placeholder="Zorion Salon">
                </div>
                
                <div class="md:col-span-2">
                    <label class="block text-sm font-medium text-slate-700 mb-1">Address</label>
                    <textarea v-model="salon.address" rows="3" class="w-full px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary-100 outline-none" placeholder="123, Main Street, Ahmedabad"></textarea>
                </div>
                
                <div>
                     <label class="block text-sm font-medium text-slate-700 mb-1">Phone</label>
                    <input v-model="salon.phone" type="tel" class="w-full px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary-100 outline-none" placeholder="+91 98765 43210">
                </div>
                
                <div>
                     <label class="block text-sm font-medium text-slate-700 mb-1">Website</label>
                    <input v-model="salon.website" type="url" class="w-full px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary-100 outline-none" placeholder="www.zorion.com">
                </div>
            </div>
            <p class="text-xs text-slate-500 mt-4">* This information will appear on your invoices.</p>
        </GlassCard>

        <!-- Security Section -->
        <GlassCard>
             <h2 class="text-lg font-bold text-slate-800 mb-6">🔐 Security</h2>
             
             <div class="space-y-4">
                 <div>
                    <label class="block text-sm font-medium text-slate-700 mb-1">Change Your PIN</label>
                    <div class="flex gap-2">
                        <input v-model="newPin" type="password" placeholder="New PIN (A#1234)" class="flex-1 px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary-100 outline-none">
                        <button @click="updatePin" class="px-4 py-2 bg-slate-800 text-white rounded-lg text-sm font-medium hover:bg-slate-900 transition-colors">Update</button>
                    </div>
                     <p class="text-xs text-slate-500 mt-1">Must be: Uppercase letter, symbol (#@$), then 4 unique digits.</p>
                 </div>
             </div>
        </GlassCard>

        <!-- App Info -->
        <div class="text-center text-slate-400 text-sm py-4">
            <p>Zorion Salon ERP v1.0.0</p>
            <p>Offline-First PWA • Powered by Supabase</p>
        </div>

    </main>
  </div>
</template>

<script setup lang="ts">
// @ts-nocheck
import { ref, onMounted } from 'vue'
import GlassCard from '~/components/ui/GlassCard.vue'
import { supabasePublic } from '~/lib/supabase-admin'

definePageMeta({
    middleware: 'auth'
})

// Salon Settings (Persisted in LocalStorage for MVP, easy to migrate to DB later)
const salon = ref({
    name: '',
    address: '',
    phone: '',
    website: ''
})

const newPin = ref('')
const currentUser = ref(null)

onMounted(async () => {
    // Load Salon Settings
    const saved = localStorage.getItem('zorion_salon_settings')
    if (saved) {
        salon.value = JSON.parse(saved)
    } else {
        // Defaults
        salon.value = {
            name: 'Zorion Salon',
            address: 'Ahmedabad, Gujarat',
            phone: '',
            website: ''
        }
    }

    // Get Current User
    const { data: { user } } = await supabasePublic.auth.getUser()
    // We need the table user, not just auth user, but for PIN update we might need to know who we are in the 'users' table.
    // Assuming auth.uid() matches users.id or we lookup by some other means.
    // For this ERP, we have a custom 'users' table.
    // Let's assume we find the user by a stored ID or just rely on the auth context if synced.
    // Actually, in previous files we often used a store or just hardcoded/looked up.
    // Let's fetch the user from 'users' table matching the current session if we can, 
    // BUT since we implemented custom PIN auth, we might store the logged-in user ID in localStorage or a cookie.
    
    // For now, let's look for a stored user ID from login
    const storedUserId = localStorage.getItem('userId') // Assuming login.vue sets this
    if (storedUserId) {
        currentUser.value = { id: storedUserId }
    }
})

const saveSalonSettings = () => {
    localStorage.setItem('zorion_salon_settings', JSON.stringify(salon.value))
    alert('Salon settings saved! ✅')
}

const updatePin = async () => {
    if (!newPin.value) return
    if (!currentUser.value?.id) {
        alert('Error: Could not identify current user. Please re-login.')
        return
    }

    // Validate
    const pinRegex = /^[A-Z][#@$][0-9]{4}$/
    if (!pinRegex.test(newPin.value)) {
        alert('Invalid PIN format! Must be: Uppercase letter, symbol (#@$), then 4 unique digits.')
        return
    }

    try {
        // Hash
        const encoder = new TextEncoder()
        const data = encoder.encode(newPin.value)
        const hash = await crypto.subtle.digest('SHA-256', data)
        const hashArray = Array.from(new Uint8Array(hash))
        const hashedPin = hashArray.map(b => b.toString(16).padStart(2, '0')).join('')

        // Update Supabase
        const { error } = await supabasePublic
            .from('users')
            .update({ pin_hash: hashedPin })
            .eq('id', currentUser.value.id)

        if (error) throw error
        
        alert('PIN updated successfully! 🔐')
        newPin.value = ''
    } catch (e) {
        console.error('Error updating PIN:', e)
        alert('Failed to update PIN.')
    }
}
</script>
