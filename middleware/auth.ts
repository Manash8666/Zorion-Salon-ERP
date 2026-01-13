export default defineNuxtRouteMiddleware((to, from) => {
    const authStore = useAuthStore()

    // Initialize auth if not done
    if (process.client && !authStore.isAuthenticated && !authStore.token) {
        authStore.initAuth()
    }

    // If not authenticated, redirect to login
    if (!authStore.isAuthenticated && to.path !== '/login') {
        return navigateTo('/login')
    }

    // If authenticated and trying to access login, redirect to home
    if (authStore.isAuthenticated && to.path === '/login') {
        return navigateTo('/')
    }
})
