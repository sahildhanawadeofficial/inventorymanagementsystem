import mongoose from 'mongoose';

const WarehouseSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please provide a warehouse name.'],
        trim: true,
    },
    companyId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Company',
        required: true,
        index: true,
    },
    location: {
        type: String,
        required: [true, 'Please provide a physical location/address.'],
    },
}, { timestamps: true });

// Compound index to ensure warehouse name is unique per company
WarehouseSchema.index({ companyId: 1, name: 1 }, { unique: true });

export default mongoose.models.Warehouse || mongoose.model('Warehouse', WarehouseSchema);
