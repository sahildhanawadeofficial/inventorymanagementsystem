import mongoose from 'mongoose';

const OperationSchema = new mongoose.Schema({
    companyId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Company',
        required: true,
        index: true,
    },
    type: {
        type: String,
        enum: ['receipt', 'delivery', 'internal', 'adjustment'],
        required: true,
    },
    status: {
        type: String,
        enum: ['draft', 'waiting', 'ready', 'done', 'canceled'],
        default: 'draft',
    },
    sourceLocationId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Location',
        required: true,
    },
    destLocationId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Location',
        required: true,
    },
    reference: {
        type: String,
        unique: true,
        required: true,
    },
    // Optional: Link to a partner (Supplier/Customer) - skipping specific Partner model for now, using simple string or User ref if needed
    partnerName: {
        type: String,
    },
}, { timestamps: true });

export default mongoose.models.Operation || mongoose.model('Operation', OperationSchema);
