
import mongoose from 'mongoose';

const ProductSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please provide a name for this product.'],
        maxlength: [100, 'Name cannot be more than 100 characters'],
    },
    sku: {
        type: String,
        required: [true, 'Please provide a SKU.'],
        unique: true,
        uppercase: true,
        trim: true,
    },
    category: {
        type: String,
        required: [true, 'Please provide a category.'],
    },
    description: {
        type: String,
    },
    price: {
        type: Number,
        required: [true, 'Please provide a price.'],
        min: [0, 'Price cannot be less than 0'],
    },
    unitOfMeasure: {
        type: String,
        required: [true, 'Please provide a unit of measure.'],
        default: 'Units',
    },
    quantity: {
        type: Number,
        default: 0,
    },
    minStockLevel: {
        type: Number,
        default: 0,
    },
}, { timestamps: true });

export default mongoose.models.Product || mongoose.model('Product', ProductSchema);
