
import mongoose from 'mongoose';

const ProductSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please provide a name for this product.'],
        maxlength: [100, 'Name cannot be more than 100 characters'],
    },
    companyId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Company',
        required: true,
        index: true,
    },
    sku: {
        type: String,
        required: [true, 'Please provide a SKU.'],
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

// Compound index to ensure SKU is unique per company
ProductSchema.index({ companyId: 1, sku: 1 }, { unique: true });

// Force model rebuild in dev to ensure schema updates apply
if (process.env.NODE_ENV === 'development') {
    delete mongoose.models.Product;
}

export default mongoose.models.Product || mongoose.model('Product', ProductSchema);
