<template>
  <form @submit.prevent="submitForm" class="rondesign-form">
    <div class="form-header">
      <h2>New Customer Profile</h2>
      <p class="form-subtitle">Add a new customer to the salon database</p>
    </div>

    <div class="form-grid">
      <!-- Core Salon Data -->
      <div class="form-group">
        <label for="full_name" class="input-label">
          <span class="label-text">Full Name</span>
          <span class="required-badge">Required</span>
        </label>
        <input 
          id="full_name"
          v-model="form.full_name" 
          type="text"
          class="rondesign-input"
          placeholder="Enter customer's full name"
          required 
        />
        <p class="input-hint">Legal name as it appears on identification</p>
      </div>

      <div class="form-group">
        <label for="phone" class="input-label">
          <span class="label-text">Phone Number</span>
          <span class="required-badge">Required</span>
        </label>
        <input 
          id="phone"
          v-model="form.phone" 
          type="tel"
          class="rondesign-input"
          placeholder="+1 (555) 123-4567"
          required 
        />
        <p class="input-hint">Primary contact number for appointments</p>
      </div>

      <div class="form-group">
        <label for="email" class="input-label">
          <span class="label-text">Email Address</span>
          <span class="optional-badge">Optional</span>
        </label>
        <input 
          id="email"
          v-model="form.email" 
          type="email"
          class="rondesign-input"
          placeholder="customer@example.com"
        />
        <p class="input-hint">For digital receipts and promotions</p>
      </div>

      <!-- Disguised Segmentation Fields -->
      <div class="form-group">
        <label for="date_of_birth" class="input-label">
          <span class="label-text">Date of Birth</span>
          <span class="optional-badge">Optional</span>
        </label>
        <div class="input-with-icon">
          <svg class="input-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M8 2V5M16 2V5M3.5 9.09H20.5M21 8.5V17C21 20 19.5 22 16 22H8C4.5 22 3 20 3 17V8.5C3 5.5 4.5 3.5 8 3.5H16C19.5 3.5 21 5.5 21 8.5Z" stroke="currentColor" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M15.6947 13.7H15.7037M15.6947 16.7H15.7037M11.9955 13.7H12.0045M11.9955 16.7H12.0045M8.29431 13.7H8.30329M8.29431 16.7H8.30329" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <input 
            id="date_of_birth"
            v-model="form.date_of_birth" 
            type="date"
            class="rondesign-input"
          />
        </div>
        <p class="input-hint">For personalized birthday offers</p>
      </div>

      <div class="form-group">
        <label for="customer_category" class="input-label">
          <span class="label-text">Customer Category</span>
          <span class="optional-badge">Optional</span>
        </label>
        <div class="select-wrapper">
          <select 
            id="customer_category"
            v-model="form.customer_category"
            class="rondesign-select"
          >
            <option value="">Select a category</option>
            <option value="A">Category A - Standard</option>
            <option value="B">Category B - Premium</option>
            <option value="C">Category C - VIP</option>
          </select>
          <svg class="select-arrow" width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M19.92 8.94995L13.4 15.47C12.63 16.24 11.37 16.24 10.6 15.47L4.08002 8.94995" stroke="currentColor" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
        <p class="input-hint">For service tier segmentation</p>
      </div>
    </div>

    <!-- Consent Section -->
    <div class="consent-section">
      <h3 class="consent-title">Data & Communication Preferences</h3>
      
      <div class="consent-grid">
        <div class="consent-card" :class="{ 'consent-card-active': form.data_consent }">
          <div class="consent-header">
            <label class="consent-toggle">
              <input 
                type="checkbox" 
                v-model="form.data_consent" 
                class="consent-checkbox"
              />
              <span class="consent-toggle-slider"></span>
            </label>
            <div class="consent-label-group">
              <span class="consent-label">Data Processing Consent</span>
              <span class="consent-badge">GDPR Compliant</span>
            </div>
          </div>
          <p class="consent-description">
            I consent to the processing of my personal data for service personalization and record keeping purposes.
          </p>
        </div>

        <div class="consent-card" :class="{ 'consent-card-active': form.promo_consent }">
          <div class="consent-header">
            <label class="consent-toggle">
              <input 
                type="checkbox" 
                v-model="form.promo_consent" 
                class="consent-checkbox"
              />
              <span class="consent-toggle-slider"></span>
            </label>
            <div class="consent-label-group">
              <span class="consent-label">Promotional Messages</span>
              <span class="consent-badge consent-badge-primary">Recommended</span>
            </div>
          </div>
          <p class="consent-description">
            I wish to receive promotional offers, discounts, and updates about new services via email and SMS.
          </p>
        </div>
      </div>
    </div>

    <!-- Form Actions -->
    <div class="form-actions">
      <button type="button" class="btn-secondary" @click="resetForm">
        Clear Form
      </button>
      <button type="submit" class="btn-primary" :disabled="isSubmitting">
        <span v-if="!isSubmitting">Create Customer Profile</span>
        <span v-else class="loading-indicator">
          <span class="loading-dot"></span>
          <span class="loading-dot"></span>
          <span class="loading-dot"></span>
        </span>
      </button>
    </div>

    <!-- Status Message -->
    <div v-if="statusMessage" class="status-message" :class="statusType">
      {{ statusMessage }}
    </div>
  </form>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'

const emit = defineEmits(['success'])

const form = reactive({
  full_name: '',
  phone: '',
  email: '',
  date_of_birth: '',
  customer_category: '',
  data_consent: false,
  promo_consent: false
})

const isSubmitting = ref(false)
const statusMessage = ref('')
const statusType = ref('')

const submitForm = async () => {
  isSubmitting.value = true
  statusMessage.value = ''
  
  try {
    const response = await $fetch('/api/customers', {
      method: 'POST',
      body: {
        name: form.full_name, // Map full_name to name
        ...form
      }
    })
    
    statusMessage.value = 'Customer profile created successfully!'
    statusType.value = 'success'
    
    emit('success')
    
    // Reset form after successful submission
    setTimeout(() => {
      resetForm()
      statusMessage.value = ''
    }, 3000)
    
  } catch (error: any) {
    statusMessage.value = error.data?.message || 'Failed to create customer. Please try again.'
    statusType.value = 'error'
    console.error('Form submission error:', error)
  } finally {
    isSubmitting.value = false
  }
}

const resetForm = () => {
  form.full_name = ''
  form.phone = ''
  form.email = ''
  form.date_of_birth = ''
  form.customer_category = ''
  form.data_consent = false
  form.promo_consent = false
  statusMessage.value = ''
}
</script>

<style scoped>
/* Design System Variables */
.rondesign-form {
  --color-primary: #6366f1;
  --color-primary-light: #818cf8;
  --color-primary-dark: #4f46e5;
  --color-secondary: #64748b;
  --color-success: #10b981;
  --color-error: #ef4444;
  --color-warning: #f59e0b;
  --color-background: #ffffff;
  --color-surface: #f8fafc;
  --color-border: #e2e8f0;
  --color-text: #1e293b;
  --color-text-light: #64748b;
  --color-text-lighter: #94a3b8;
  --shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  --shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  --shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
  --radius-sm: 6px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem;
  background: var(--color-background);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}

/* Form Header */
.form-header {
  margin-bottom: 2.5rem;
  text-align: center;
}

.form-header h2 {
  color: var(--color-text);
  font-size: 1.875rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
  letter-spacing: -0.025em;
}

.form-subtitle {
  color: var(--color-text-light);
  font-size: 0.875rem;
  font-weight: 400;
}

/* Form Grid */
.form-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.5rem;
  margin-bottom: 2.5rem;
}

@media (max-width: 768px) {
  .form-grid {
    grid-template-columns: 1fr;
  }
}

/* Form Groups */
.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.input-label {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.25rem;
}

.label-text {
  color: var(--color-text);
  font-size: 0.875rem;
  font-weight: 500;
}

.required-badge {
  background-color: var(--color-error);
  color: white;
  font-size: 0.75rem;
  font-weight: 500;
  padding: 0.125rem 0.5rem;
  border-radius: 9999px;
}

.optional-badge {
  background-color: var(--color-surface);
  color: var(--color-text-light);
  font-size: 0.75rem;
  font-weight: 500;
  padding: 0.125rem 0.5rem;
  border-radius: 9999px;
  border: 1px solid var(--color-border);
}

/* Input Fields */
.rondesign-input, .rondesign-select {
  width: 100%;
  padding: 0.75rem 1rem;
  font-size: 0.875rem;
  color: var(--color-text);
  background-color: var(--color-background);
  border: 1.5px solid var(--color-border);
  border-radius: var(--radius-md);
  transition: var(--transition);
  outline: none;
}

.rondesign-input:focus, .rondesign-select:focus {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
}

.rondesign-input::placeholder {
  color: var(--color-text-lighter);
}

.input-hint {
  color: var(--color-text-light);
  font-size: 0.75rem;
  margin-top: 0.25rem;
}

/* Icon Input */
.input-with-icon {
  position: relative;
}

.input-icon {
  position: absolute;
  left: 1rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--color-text-lighter);
  pointer-events: none;
}

.input-with-icon .rondesign-input {
  padding-left: 2.75rem;
}

/* Select Wrapper */
.select-wrapper {
  position: relative;
}

.select-arrow {
  position: absolute;
  right: 1rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--color-text-lighter);
  pointer-events: none;
}

.rondesign-select {
  appearance: none;
  cursor: pointer;
  padding-right: 2.5rem;
}

/* Consent Section */
.consent-section {
  margin-bottom: 2.5rem;
  padding: 1.5rem;
  background-color: var(--color-surface);
  border-radius: var(--radius-lg);
  border: 1px solid var(--color-border);
}

.consent-title {
  color: var(--color-text);
  font-size: 1.125rem;
  font-weight: 600;
  margin-bottom: 1rem;
}

.consent-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
}

@media (max-width: 768px) {
  .consent-grid {
    grid-template-columns: 1fr;
  }
}

.consent-card {
  padding: 1.25rem;
  background-color: var(--color-background);
  border: 1.5px solid var(--color-border);
  border-radius: var(--radius-md);
  transition: var(--transition);
}

.consent-card-active {
  border-color: var(--color-primary);
  box-shadow: var(--shadow-md);
}

.consent-header {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  margin-bottom: 0.75rem;
}

.consent-toggle {
  position: relative;
  display: inline-block;
  width: 44px;
  height: 24px;
  flex-shrink: 0;
}

.consent-checkbox {
  opacity: 0;
  width: 0;
  height: 0;
}

.consent-toggle-slider {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: var(--color-border);
  border-radius: 9999px;
  transition: var(--transition);
}

.consent-toggle-slider:before {
  position: absolute;
  content: "";
  height: 18px;
  width: 18px;
  left: 3px;
  bottom: 3px;
  background-color: white;
  border-radius: 50%;
  transition: var(--transition);
}

.consent-checkbox:checked + .consent-toggle-slider {
  background-color: var(--color-primary);
}

.consent-checkbox:checked + .consent-toggle-slider:before {
  transform: translateX(20px);
}

.consent-label-group {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  flex: 1;
}

.consent-label {
  color: var(--color-text);
  font-size: 0.875rem;
  font-weight: 500;
}

.consent-badge {
  align-self: flex-start;
  font-size: 0.75rem;
  font-weight: 500;
  padding: 0.125rem 0.5rem;
  border-radius: 9999px;
  background-color: var(--color-surface);
  color: var(--color-text-light);
  border: 1px solid var(--color-border);
}

.consent-badge-primary {
  background-color: rgba(99, 102, 241, 0.1);
  color: var(--color-primary);
  border-color: rgba(99, 102, 241, 0.2);
}

.consent-description {
  color: var(--color-text-light);
  font-size: 0.8125rem;
  line-height: 1.4;
}

/* Form Actions */
.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 2rem;
}

.btn-primary, .btn-secondary {
  padding: 0.75rem 1.5rem;
  font-size: 0.875rem;
  font-weight: 500;
  border-radius: var(--radius-md);
  border: none;
  cursor: pointer;
  transition: var(--transition);
  outline: none;
}

.btn-primary {
  background-color: var(--color-primary);
  color: white;
  min-width: 180px;
}

.btn-primary:hover:not(:disabled) {
  background-color: var(--color-primary-dark);
  transform: translateY(-1px);
  box-shadow: var(--shadow-md);
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-secondary {
  background-color: var(--color-surface);
  color: var(--color-text);
  border: 1.5px solid var(--color-border);
}

.btn-secondary:hover {
  background-color: var(--color-border);
}

/* Loading Animation */
.loading-indicator {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
}

.loading-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background-color: white;
  animation: pulse 1.4s ease-in-out infinite both;
}

.loading-dot:nth-child(2) {
  animation-delay: 0.2s;
}

.loading-dot:nth-child(3) {
  animation-delay: 0.4s;
}

@keyframes pulse {
  0%, 80%, 100% { 
    opacity: 0.3;
    transform: scale(0.8);
  }
  40% { 
    opacity: 1;
    transform: scale(1);
  }
}

/* Status Messages */
.status-message {
  margin-top: 1.5rem;
  padding: 1rem;
  border-radius: var(--radius-md);
  font-size: 0.875rem;
  font-weight: 500;
  text-align: center;
  animation: slideIn 0.3s ease-out;
}

.status-message.success {
  background-color: rgba(16, 185, 129, 0.1);
  color: var(--color-success);
  border: 1px solid rgba(16, 185, 129, 0.2);
}

.status-message.error {
  background-color: rgba(239, 68, 68, 0.1);
  color: var(--color-error);
  border: 1px solid rgba(239, 68, 68, 0.2);
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
