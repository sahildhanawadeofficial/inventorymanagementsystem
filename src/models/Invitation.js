import mongoose from 'mongoose';
import crypto from 'crypto';

const InvitationSchema = new mongoose.Schema({
    email: {
        type: String,
        required: [true, 'Please provide an email address.'],
        lowercase: true,
        trim: true,
    },
    companyId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Company',
        required: true,
        index: true,
    },
    invitedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    role: {
        type: String,
        enum: ['member'],
        default: 'member',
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
    token: {
        type: String,
        unique: true,
        index: true,
    },
    status: {
        type: String,
        enum: ['pending', 'accepted', 'rejected', 'expired'],
        default: 'pending',
    },
    expiresAt: {
        type: Date,
        required: true,
    },
    acceptedAt: {
        type: Date,
    },
}, { timestamps: true });

// Generate unique token before saving
InvitationSchema.pre('save', async function () {
    if (!this.token) {
        this.token = crypto.randomBytes(32).toString('hex');
    }

    // Set expiration to 7 days from now if not set
    if (!this.expiresAt) {
        this.expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    }
});

// Check if invitation is expired
InvitationSchema.methods.isExpired = function () {
    return this.status === 'expired' || new Date() > this.expiresAt;
};

// Force model rebuild in dev to ensure schema updates apply
if (process.env.NODE_ENV === 'development') {
    delete mongoose.models.Invitation;
}

export default mongoose.models.Invitation || mongoose.model('Invitation', InvitationSchema);
