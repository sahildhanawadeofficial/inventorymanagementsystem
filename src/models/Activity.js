import mongoose from 'mongoose';

const ActivitySchema = new mongoose.Schema({
    companyId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Company',
        required: true,
        index: true
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    action: {
        type: String,
        required: true,
        enum: ['create_product', 'update_product', 'delete_product',
            'create_operation', 'update_operation', 'delete_operation',
            'create_warehouse', 'update_warehouse', 'delete_warehouse',
            'invite_member', 'update_member', 'remove_member']
    },
    details: {
        type: mongoose.Schema.Types.Mixed
    }
}, {
    timestamps: true
});

// Index for efficient querying
ActivitySchema.index({ companyId: 1, createdAt: -1 });

export default mongoose.models.Activity || mongoose.model('Activity', ActivitySchema);
