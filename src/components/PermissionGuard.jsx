"use client";

import { useCompany } from './CompanyContext';

/**
 * Permission Guard Component
 * Conditionally renders children based on user's permissions
 * @param {string} module - Module name (products, warehouses, operations, etc.)
 * @param {string} action - Required action (read, write, delete)
 * @param {React.ReactNode} children - Elements to render if permission granted
 * @param {React.ReactNode} fallback - Optional fallback to render if permission denied
 */
export default function PermissionGuard({ module, action, children, fallback = null }) {
    const { activeCompany } = useCompany();

    if (!activeCompany) {
        return fallback;
    }

    // Owner has all permissions
    if (activeCompany.role === 'owner') {
        return <>{children}</>;
    }

    // Check if user has the required permission
    const permissions = activeCompany.permissions;
    if (!permissions || !permissions[module]) {
        return fallback;
    }

    // Permission hierarchy: delete > write > read
    const levels = { read: 1, write: 2, delete: 3 };
    const required = levels[action];
    const userPermissions = permissions[module];

    const hasPermission = userPermissions.some(perm => levels[perm] >= required);

    return hasPermission ? <>{children}</> : fallback;
}

/**
 * Hook to check permissions programmatically
 */
export function usePermission(module, action) {
    const { activeCompany } = useCompany();

    if (!activeCompany) return false;
    if (activeCompany.role === 'owner') return true;

    const permissions = activeCompany.permissions;
    if (!permissions || !permissions[module]) return false;

    const levels = { read: 1, write: 2, delete: 3 };
    const required = levels[action];
    const userPermissions = permissions[module];

    return userPermissions.some(perm => levels[perm] >= required);
}
