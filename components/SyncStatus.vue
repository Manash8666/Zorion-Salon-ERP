<template>
  <div class="sync-status">
    <div v-if="isOnline" class="status-indicator online">
      <span class="status-dot"></span>
      <span class="status-text">Online</span>
    </div>
    <div v-else class="status-indicator offline">
      <span class="status-dot"></span>
      <span class="status-text">Offline</span>
    </div>
    
    <div v-if="syncStatus === 'syncing'" class="sync-progress">
      <div class="spinner"></div>
      <span>Syncing...</span>
    </div>
    
    <div v-if="pendingCount > 0" class="pending-badge">
      {{ pendingCount }} pending
    </div>
    
    <div v-if="lastSyncTime" class="last-sync">
      Last synced: {{ formattedLastSync }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { syncEngine } from '../lib/sync-engine'
import { getPendingSyncCount, getLastSyncTime } from '../lib/local-db'

const isOnline = ref(navigator.onLine)
const syncStatus = ref<'idle' | 'syncing' | 'error'>('idle')
const pendingCount = ref(0)
const lastSyncTime = ref<Date | null>(null)

let syncInterval: NodeJS.Timeout | null = null

// Format last sync time
const formattedLastSync = computed(() => {
  if (!lastSyncTime.value) return 'Never'
  
  const now = new Date()
  const diff = now.getTime() - lastSyncTime.value.getTime()
  
  if (diff < 60000) return 'Just now'
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`
  return lastSyncTime.value.toLocaleString()
})

// Update status
const updateStatus = async () => {
  syncStatus.value = syncEngine.getStatus()
  pendingCount.value = await getPendingSyncCount()
  lastSyncTime.value = await getLastSyncTime()
}

// Handle online/offline events
const handleOnline = () => {
  isOnline.value = true
  syncEngine.performSync()
}

const handleOffline = () => {
  isOnline.value = false
}

onMounted(() => {
  // Listen for online/offline events
  window.addEventListener('online', handleOnline)
  window.addEventListener('offline', handleOffline)
  
  // Update status every 5 seconds
  updateStatus()
  syncInterval = setInterval(updateStatus, 5000)
})

onUnmounted(() => {
  window.removeEventListener('online', handleOnline)
  window.removeEventListener('offline', handleOffline)
  
  if (syncInterval) {
    clearInterval(syncInterval)
  }
})
</script>

<style scoped>
.sync-status {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 16px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
  font-size: 14px;
}

.status-indicator {
  display: flex;
  align-items: center;
  gap: 6px;
  font-weight: 500;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  animation: pulse 2s ease-in-out infinite;
}

.status-indicator.online .status-dot {
  background: #10b981;
  box-shadow: 0 0 0 rgba(16, 185, 129, 0.4);
}

.status-indicator.offline .status-dot {
  background: #ef4444;
  box-shadow: 0 0 0 rgba(239, 68, 68, 0.4);
  animation: none;
}

.status-indicator.online .status-text {
  color: #10b981;
}

.status-indicator.offline .status-text {
  color: #ef4444;
}

.sync-progress {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #60a5fa;
}

.spinner {
  width: 14px;
  height: 14px;
  border: 2px solid rgba(96, 165, 250, 0.3);
  border-top-color: #60a5fa;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.pending-badge {
  padding: 2px 8px;
  background: rgba(251, 191, 36, 0.2);
  color: #fbbf24;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
}

.last-sync {
  color: rgba(255, 255, 255, 0.6);
  font-size: 12px;
  margin-left: auto;
}

@keyframes pulse {
  0%, 100% {
    box-shadow: 0 0 0 0 currentColor;
  }
  50% {
    box-shadow: 0 0 0 6px rgba(16, 185, 129, 0);
  }
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
