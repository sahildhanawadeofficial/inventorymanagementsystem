import mongoose from 'mongoose';

const CompanyMemberSchema = new mongoose.Schema({
    companyId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Company',
        required: true,
        index: true,
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true,
    },
    role: {
        type: String,
        enum: ['owner', 'member'],
        required: true,
    },
    permissions: {
        dashboard: {
            type: [String],
            enum: ['read', 'write', 'delete'],
            default: ['read'],
        },
        products: {
            type: [String],
            enum: ['read', 'write', 'delete'],
            default: ['read'],
        },
        warehouses: {
            type: [String],
            enum: ['read', 'write', 'delete'],
            default: ['read'],
        },
        operations: {
            type: [String],
            enum: ['read', 'write', 'delete'],
            default: ['read'],
        },
        settings: {
            type: [String],
            enum: ['read', 'write'],
            default: ['read'],
        },
    },
    status: {
        type: String,
        enum: ['active', 'inactive'],
        default: 'active',
    },
    joinedAt: {
        type: Date,
        default: Date.now,
    },
}, { timestamps: true });

// Compound unique index to ensure one membership per user per company
CompanyMemberSchema.index({ companyId: 1, userId: 1 }, { unique: true });

// Helper method to check if member has specific permission
CompanyMemberSchema.methods.hasPermission = function (module, action) {
    if (this.role === 'owner') return true;
    if (!this.permissions[module]) return false;

    // Permission hierarchy: delete > write > read
    const levels = { read: 1, write: 2, delete: 3 };
    const required = levels[action];

    return this.permissions[module].some(perm => levels[perm] >= required);
};

export default mongoose.models.CompanyMember || mongoose.model('CompanyMember', CompanyMemberSchema);
