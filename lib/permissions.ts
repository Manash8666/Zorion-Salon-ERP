// Role-based permissions system for Zorion Salon ERP

export type UserRole = 'OWNER' | 'ADMIN' | 'RECEPTIONIST' | 'EMPLOYEE'

export interface Permission {
    action: string
    resource: string
    condition?: (user: any, resource?: any) => boolean
}

// Define permissions for each role
export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
    OWNER: [
        // Full access to everything
        { action: '*', resource: '*' },
    ],
    ADMIN: [
        // Staff management (except owner)
        { action: 'view', resource: 'users' },
        { action: 'create', resource: 'users', condition: (user, newUser) => newUser?.role !== 'OWNER' },
        { action: 'update', resource: 'users', condition: (user, targetUser) => targetUser?.role !== 'OWNER' },
        { action: 'delete', resource: 'users', condition: (user, targetUser) => targetUser?.role !== 'OWNER' },

        // Services
        { action: '*', resource: 'services' },

        // Customers
        { action: '*', resource: 'customers' },

        // Appointments
        { action: '*', resource: 'appointments' },

        // Invoices
        { action: '*', resource: 'invoices' },

        // Products/Inventory
        { action: '*', resource: 'products' },

        // Reports (all except deep financials)
        { action: 'view', resource: 'reports' },
    ],
    RECEPTIONIST: [
        // Appointments
        { action: 'view', resource: 'appointments' },
        { action: 'create', resource: 'appointments' },
        { action: 'update', resource: 'appointments' },

        // Customers
        { action: 'view', resource: 'customers' },
        { action: 'create', resource: 'customers' },
        { action: 'update', resource: 'customers' },

        // Invoices
        { action: 'view', resource: 'invoices' },
        { action: 'create', resource: 'invoices' },
        { action: 'update', resource: 'invoices' },

        // Services (read-only)
        { action: 'view', resource: 'services' },

        // Staff (read-only for scheduling)
        { action: 'view', resource: 'users' },
    ],
    EMPLOYEE: [
        // Own appointments only
        { action: 'view', resource: 'appointments', condition: (user, appointment) => appointment?.stylistId === user.id },
        {
            action: 'update', resource: 'appointments', condition: (user, appointment) =>
                appointment?.stylistId === user.id && ['status', 'notes'].includes(appointment?.field)
        },

        // Customers (read-only, only assigned)
        {
            action: 'view', resource: 'customers', condition: (user, customer) => {
                // This would check if the customer has appointments with this employee
                return true // Simplified for now
            }
        },

        // Services (read-only)
        { action: 'view', resource: 'services' },

        // Own commission reports
        { action: 'view', resource: 'reports', condition: (user, report) => report?.userId === user.id },
    ],
}

// Permission check functions
export const hasPermission = (
    userRole: UserRole,
    action: string,
    resource: string,
    user?: any,
    targetResource?: any
): boolean => {
    const permissions = ROLE_PERMISSIONS[userRole]

    if (!permissions) return false

    // Check for wildcard permission (OWNER)
    if (permissions.some(p => p.action === '*' && p.resource === '*')) {
        return true
    }

    // Check specific permissions
    return permissions.some(permission => {
        // Check action match (wildcard or exact)
        const actionMatch = permission.action === '*' || permission.action === action

        // Check resource match (wildcard or exact)
        const resourceMatch = permission.resource === '*' || permission.resource === resource

        // Check condition if exists
        const conditionMatch = !permission.condition || permission.condition(user, targetResource)

        return actionMatch && resourceMatch && conditionMatch
    })
}

// Convenience functions
export const canView = (userRole: UserRole, resource: string, user?: any, targetResource?: any) =>
    hasPermission(userRole, 'view', resource, user, targetResource)

export const canCreate = (userRole: UserRole, resource: string, user?: any, targetResource?: any) =>
    hasPermission(userRole, 'create', resource, user, targetResource)

export const canUpdate = (userRole: UserRole, resource: string, user?: any, targetResource?: any) =>
    hasPermission(userRole, 'update', resource, user, targetResource)

export const canDelete = (userRole: UserRole, resource: string, user?: any, targetResource?: any) =>
    hasPermission(userRole, 'delete', resource, user, targetResource)

// Resource-specific permission checks
export const canViewFinancials = (userRole: UserRole) => {
    return userRole === 'OWNER'
}

export const canManageStaff = (userRole: UserRole, targetUserRole?: UserRole) => {
    if (userRole === 'OWNER') return true
    if (userRole === 'ADMIN' && targetUserRole !== 'OWNER') return true
    return false
}

export const canEditAppointment = (userRole: UserRole, userId: string, appointmentStylistId: string) => {
    if (userRole === 'OWNER' || userRole === 'ADMIN' || userRole === 'RECEPTIONIST') return true
    if (userRole === 'EMPLOYEE' && userId === appointmentStylistId) return true
    return false
}

export const canViewCustomer = (userRole: UserRole, userId: string, customerId: string) => {
    // OWNER, ADMIN, RECEPTIONIST can view all customers
    if (['OWNER', 'ADMIN', 'RECEPTIONIST'].includes(userRole)) return true

    // EMPLOYEE can view customers they have appointments with
    // This would need to query appointments - simplified for now
    return userRole === 'EMPLOYEE'
}

// Dashboard access
export const getDashboardRoute = (userRole: UserRole): string => {
    switch (userRole) {
        case 'OWNER':
            return '/dashboard/owner'
        case 'ADMIN':
            return '/dashboard/admin'
        case 'RECEPTIONIST':
            return '/dashboard/reception'
        case 'EMPLOYEE':
            return '/dashboard/employee'
        default:
            return '/login'
    }
}
