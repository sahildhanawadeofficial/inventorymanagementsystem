import mongoose from 'mongoose';

const WarehouseSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please provide a warehouse name.'],
        unique: true,
    },
    location: {
        type: String,
        required: [true, 'Please provide a physical location/address.'],
    },
}, { timestamps: true });

export default mongoose.models.Warehouse || mongoose.model('Warehouse', WarehouseSchema);
