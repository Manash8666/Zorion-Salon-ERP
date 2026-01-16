// @ts-nocheck
// TypeScript doesn't recognize Nuxt auto-imports, but they work at runtime
import { useAuthStore } from '~/stores/auth-store'

export default defineNuxtRouteMiddleware(async (to, from) => {
    // Skip middleware on server-side
    if (process.server) return

    const authStore = useAuthStore()

    // Public routes that don't require authentication
    const publicRoutes = ['/login']

    // Check if current route is public
    const isPublicRoute = publicRoutes.some(route => to.path.startsWith(route))

    // If not authenticated and trying to access protected route
    if (!authStore.isAuthenticated && !isPublicRoute) {
        return navigateTo('/login')
    }

    // If authenticated and trying to access login page
    if (authStore.isAuthenticated && to.path === '/login') {
        return navigateTo(authStore.dashboardRoute)
    }

    // Role-based route protection
    const userRole = authStore.userRole

    // Protect dashboard routes by role
    if (to.path.startsWith('/dashboard/owner') && userRole !== 'OWNER') {
        return navigateTo(authStore.dashboardRoute)
    }

    if (to.path.startsWith('/dashboard/admin') && userRole !== 'ADMIN') {
        return navigateTo(authStore.dashboardRoute)
    }

    if (to.path.startsWith('/dashboard/reception') && userRole !== 'RECEPTIONIST') {
        return navigateTo(authStore.dashboardRoute)
    }

    if (to.path.startsWith('/dashboard/employee') && userRole !== 'EMPLOYEE') {
        return navigateTo(authStore.dashboardRoute)
    }
})
