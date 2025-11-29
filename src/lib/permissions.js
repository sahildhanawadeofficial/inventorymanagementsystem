import dbConnect from './db';
import CompanyMember from '@/models/CompanyMember';

/**
 * Permission hierarchy levels
 * delete > write > read
 */
const PERMISSION_LEVELS = {
    read: 1,
    write: 2,
    delete: 3
};

/**
 * Check if a user has a specific permission for a module within a company
 * @param {string} userId - The user's ID
 * @param {string} companyId - The company ID
 * @param {string} module - The module name (dashboard, products, warehouses, operations, settings)
 * @param {string} requiredAction - The required permission level (read, write, delete)
 * @returns {Promise<boolean>} - True if user has permission, false otherwise
 */
export async function hasPermission(userId, companyId, module, requiredAction) {
    try {
        await dbConnect();

        const member = await CompanyMember.findOne({
            userId,
            companyId,
            status: 'active'
        });

        if (!member) return false;

        // Owners have all permissions
        if (member.role === 'owner') return true;

        // Check module permissions
        const modulePermissions = member.permissions[module];
        if (!modulePermissions || modulePermissions.length === 0) return false;

        // Check if user has the required permission level
        const requiredLevel = PERMISSION_LEVELS[requiredAction];
        return modulePermissions.some(perm => PERMISSION_LEVELS[perm] >= requiredLevel);
    } catch (error) {
        console.error('Permission check error:', error);
        return false;
    }
}

/**
 * Get user's role in a company
 * @param {string} userId - The user's ID
 * @param {string} companyId - The company ID
 * @returns {Promise<string|null>} - The user's role or null if not a member
 */
export async function getUserRole(userId, companyId) {
    try {
        await dbConnect();

        const member = await CompanyMember.findOne({
            userId,
            companyId,
            status: 'active'
        });

        return member ? member.role : null;
    } catch (error) {
        console.error('Get user role error:', error);
        return null;
    }
}

/**
 * Check if user is a member of a company
 * @param {string} userId - The user's ID
 * @param {string} companyId - The company ID
 * @returns {Promise<boolean>} - True if user is a member
 */
export async function isCompanyMember(userId, companyId) {
    try {
        await dbConnect();

        const member = await CompanyMember.findOne({
            userId,
            companyId,
            status: 'active'
        });

        return !!member;
    } catch (error) {
        console.error('Is company member error:', error);
        return false;
    }
}

/**
 * Get all companies where user is a member
 * @param {string} userId - The user's ID
 * @returns {Promise<Array>} - Array of company memberships with populated company data
 */
export async function getUserCompanies(userId) {
    try {
        await dbConnect();

        const memberships = await CompanyMember.find({
            userId,
            status: 'active'
        }).populate('companyId');

        return memberships;
    } catch (error) {
        console.error('Get user companies error:', error);
        return [];
    }
}

/**
 * Pre-defined permission templates
 */
export const PERMISSION_TEMPLATES = {
    admin: {
        dashboard: ['read', 'write', 'delete'],
        products: ['read', 'write', 'delete'],
        warehouses: ['read', 'write', 'delete'],
        operations: ['read', 'write', 'delete'],
        settings: ['read', 'write', 'delete']
    },
    manager: {
        dashboard: ['read'],
        products: ['read', 'write'],
        warehouses: ['read', 'write'],
        operations: ['read', 'write'],
        settings: ['read']
    },
    viewer: {
        dashboard: ['read'],
        products: ['read'],
        warehouses: ['read'],
        operations: ['read'],
        settings: []
    }
};
