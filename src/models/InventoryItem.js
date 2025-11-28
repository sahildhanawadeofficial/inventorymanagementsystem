import mongoose from 'mongoose';

const InventoryItemSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please provide a name for this item.'],
        maxlength: [60, 'Name cannot be more than 60 characters'],
    },
    description: {
        type: String,
        required: [true, 'Please provide a description for this item.'],
    },
    quantity: {
        type: Number,
        required: [true, 'Please provide a quantity for this item.'],
        min: [0, 'Quantity cannot be less than 0'],
    },
    price: {
        type: Number,
        required: [true, 'Please provide a price for this item.'],
        min: [0, 'Price cannot be less than 0'],
    },
    category: {
        type: String,
        required: [true, 'Please provide a category for this item.'],
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
}, { timestamps: true });

export default mongoose.models.InventoryItem || mongoose.model('InventoryItem', InventoryItemSchema);
