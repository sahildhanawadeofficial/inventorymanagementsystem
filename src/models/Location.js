import mongoose from 'mongoose';

const LocationSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please provide a location name.'],
    },
    warehouseId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Warehouse',
        required: true,
    },
    type: {
        type: String,
        enum: ['internal', 'customer', 'supplier', 'inventory_loss', 'production'],
        default: 'internal',
        required: true,
    },
}, { timestamps: true });

// Compound index to ensure unique location names within a warehouse
LocationSchema.index({ name: 1, warehouseId: 1 }, { unique: true });

export default mongoose.models.Location || mongoose.model('Location', LocationSchema);
