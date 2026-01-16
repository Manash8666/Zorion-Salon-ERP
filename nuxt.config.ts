// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  modules: [
    '@nuxtjs/tailwindcss',
    '@pinia/nuxt',
    '@vueuse/nuxt',
    '@vite-pwa/nuxt'
  ],

  // css: ['~/assets/css/main.css'],

  app: {
    head: {
      title: 'Zorion Salon ERP',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'Modern salon management system for Zorion Salon, Ahmedabad' }
      ],
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' }
      ]
    }
  },

  pwa: {
    registerType: 'autoUpdate',
    manifest: {
      name: 'Zorion Salon ERP',
      short_name: 'Zorion ERP',
      description: 'Offline-first salon management system',
      theme_color: '#6366f1',
      background_color: '#ffffff',
      display: 'standalone',
      icons: [
        {
          src: '/icon-192x192.png',
          sizes: '192x192',
          type: 'image/png'
        },
        {
          src: '/icon-512x512.png',
          sizes: '512x512',
          type: 'image/png'
        }
      ]
    },
    workbox: {
      navigateFallback: '/',
      globPatterns: ['**/*.{js,css,html,png,svg,ico}']
    },
    client: {
      installPrompt: true
    },
    devOptions: {
      enabled: true,
      type: 'module'
    }
  },

  runtimeConfig: {
    jwtSecret: process.env.JWT_SECRET || 'zorion-salon-secret-key-change-in-production',
    databaseUrl: process.env.DATABASE_URL,
    // Supabase server-side config
    supabaseUrl: process.env.SUPABASE_URL,
    supabaseServiceKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
    public: {
      apiBase: '', // can be overridden by NUXT_PUBLIC_API_BASE environment variable
      wahaBase: process.env.WAHA_SERVER_URL || 'http://localhost:3001',
      commsEndpoint: process.env.COMMS_ENDPOINT || 'http://127.0.0.1:3001/api/sendText',
      // Supabase client-side config
      supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
      supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    }
  }
})
