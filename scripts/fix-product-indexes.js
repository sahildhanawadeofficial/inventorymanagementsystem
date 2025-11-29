// Script to drop old SKU index and recreate proper compound index
// Run this once: node scripts/fix-product-indexes.js

import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

async function fixIndexes() {
    try {
        console.log('Connecting to MongoDB...');
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        const db = mongoose.connection.db;
        const collection = db.collection('products');

        // List current indexes
        console.log('\n📋 Current indexes:');
        const indexes = await collection.indexes();
        indexes.forEach(index => {
            console.log(`  - ${index.name}:`, JSON.stringify(index.key));
        });

        // Drop the old sku_1 index if it exists
        try {
            console.log('\n🗑️  Dropping old sku_1 index...');
            await collection.dropIndex('sku_1');
            console.log('✅ Successfully dropped sku_1 index');
        } catch (error) {
            if (error.code === 27) {
                console.log('ℹ️  Index sku_1 does not exist (already removed)');
            } else {
                throw error;
            }
        }

        // Ensure compound index exists
        console.log('\n🔧 Creating compound index (companyId + sku)...');
        await collection.createIndex(
            { companyId: 1, sku: 1 },
            { unique: true, name: 'companyId_1_sku_1' }
        );
        console.log('✅ Compound index created');

        // List indexes after fix
        console.log('\n📋 Updated indexes:');
        const newIndexes = await collection.indexes();
        newIndexes.forEach(index => {
            console.log(`  - ${index.name}:`, JSON.stringify(index.key));
        });

        console.log('\n✨ Index fix complete! You can now add products with duplicate SKUs across different companies.');

    } catch (error) {
        console.error('❌ Error fixing indexes:', error);
    } finally {
        await mongoose.connection.close();
        console.log('\n🔌 Disconnected from MongoDB');
    }
}

fixIndexes();
