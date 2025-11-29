import mongoose from 'mongoose';

const CompanySchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please provide a company name.'],
        maxlength: [100, 'Company name cannot be more than 100 characters'],
        trim: true,
    },
    address: {
        street: String,
        city: String,
        state: String,
        zipCode: String,
        country: String,
    },
    industry: {
        type: String,
        enum: ['Retail', 'Manufacturing', 'Wholesale', 'E-commerce', 'Services', 'Other'],
    },
    logoUrl: {
        type: String,
    },
    ownerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true,
    },
    settings: {
        timezone: {
            type: String,
            default: 'UTC',
        },
        currency: {
            type: String,
            default: 'USD',
        },
    },
    status: {
        type: String,
        enum: ['active', 'suspended', 'deleted'],
        default: 'active',
    },
}, { timestamps: true });

// Compound index to ensure company name is unique per owner
CompanySchema.index({ ownerId: 1, name: 1 }, { unique: true });

export default mongoose.models.Company || mongoose.model('Company', CompanySchema);
