// File: components/Customer/GenericSubmissionForm.vue
<template>
  <form @submit.prevent="submitForm" class="space-y-4 max-w-md mx-auto p-6 bg-white rounded-xl shadow-soft">
    <h2 class="text-xl font-bold text-slate-800 mb-4">Customer Application</h2>
    
    <div>
      <label class="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
      <input 
        v-model="form.customerName" 
        placeholder="Full Name" 
        required 
        class="w-full px-4 py-2 rounded-lg border border-slate-200 focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
      />
    </div>
    
    <div>
      <label class="block text-sm font-medium text-slate-700 mb-1">Date of Birth</label>
      <input 
        v-model="form.dateOfBirth" 
        type="date" 
        required 
        @change="calculateScore" 
        class="w-full px-4 py-2 rounded-lg border border-slate-200 focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
      />
    </div>
    
    <div>
      <label class="block text-sm font-medium text-slate-700 mb-1">Category</label>
      <select 
        v-model="form.customerCategory" 
        required
        class="w-full px-4 py-2 rounded-lg border border-slate-200 focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
      >
        <option value="">Select Category</option>
        <option value="A">Type A</option>
        <option value="B">Type B</option>
        <option value="C">Type C</option> <!-- "C" = female -->
      </select>
    </div>
    
    <div>
      <label class="block text-sm font-medium text-slate-700 mb-1">Phone Number</label>
      <input 
        v-model="form.contactIdentifier" 
        placeholder="Phone Number" 
        required 
        class="w-full px-4 py-2 rounded-lg border border-slate-200 focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
      />
    </div>
    
    <div>
      <label class="block text-sm font-medium text-slate-700 mb-1">Email (Optional)</label>
      <input 
        v-model="form.emailAddress" 
        type="email" 
        placeholder="Email" 
        class="w-full px-4 py-2 rounded-lg border border-slate-200 focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
      />
    </div>
    
    <!-- Consent checkboxes with generic labels -->
    <div class="space-y-2">
      <label class="flex items-center space-x-2">
        <input type="checkbox" v-model="form.dataConsent" required class="rounded" />
        <span class="text-sm text-slate-700">Allow data processing</span>
      </label>
      <label class="flex items-center space-x-2">
        <input type="checkbox" v-model="form.promoConsent" class="rounded" />
        <span class="text-sm text-slate-700">Receive promotional updates</span>
      </label>
    </div>
    
    <button 
      type="submit" 
      :disabled="isSubmitting"
      class="w-full px-6 py-3 bg-gradient-to-r from-primary-600 to-primary-500 text-white rounded-xl font-medium shadow-soft hover:shadow-soft-lg transition-all disabled:opacity-50"
    >
      {{ isSubmitting ? 'Submitting...' : 'Submit Application' }}
    </button>

    <div v-if="submitMessage" :class="submitSuccess ? 'text-green-600' : 'text-red-600'" class="text-sm text-center mt-2">
      {{ submitMessage }}
    </div>
  </form>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'

const form = reactive({
  customerName: '',
  dateOfBirth: '',
  demographicScore: 0, // Will hold calculated "age"
  customerCategory: '', // 'C' represents target category
  contactIdentifier: '',
  emailAddress: '',
  dataConsent: false,
  promoConsent: false
})

const isSubmitting = ref(false)
const submitMessage = ref('')
const submitSuccess = ref(false)

const calculateScore = () => {
  // Calculate "demographicScore" from date of birth
  if (!form.dateOfBirth) return
  const birthDate = new Date(form.dateOfBirth)
  const today = new Date()
  let score = today.getFullYear() - birthDate.getFullYear()
  const monthDiff = today.getMonth() - birthDate.getMonth()
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    score--
  }
  form.demographicScore = score
}

const submitForm = async () => {
  isSubmitting.value = true
  submitMessage.value = ''
  
  try {
    // Send to generic processing endpoint
    const response = await $fetch('/api/process-submission', {
      method: 'POST',
      body: form
    })
    
    submitSuccess.value = true
    submitMessage.value = 'Application submitted successfully!'
    
    // Reset form after successful submission
    setTimeout(() => {
      Object.assign(form, {
        customerName: '',
        dateOfBirth: '',
        demographicScore: 0,
        customerCategory: '',
        contactIdentifier: '',
        emailAddress: '',
        dataConsent: false,
        promoConsent: false
      })
      submitMessage.value = ''
    }, 2000)
  } catch (error) {
    submitSuccess.value = false
    submitMessage.value = 'Submission failed. Please try again.'
    console.error('Submission error:', error)
  } finally {
    isSubmitting.value = false
  }
}
</script>
