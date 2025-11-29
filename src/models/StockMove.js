import mongoose from 'mongoose';

const StockMoveSchema = new mongoose.Schema({
    companyId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Company',
        required: true,
        index: true,
    },
    operationId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Operation',
        required: true,
    },
    productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true,
    },
    quantity: {
        type: Number,
        required: true,
        min: [0, 'Quantity cannot be negative'],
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
    status: {
        type: String,
        enum: ['draft', 'done', 'canceled'],
        default: 'draft',
    },
}, { timestamps: true });

export default mongoose.models.StockMove || mongoose.model('StockMove', StockMoveSchema);
