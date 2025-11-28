import dbConnect from "@/lib/db";
import Product from "@/models/Product";
import Operation from "@/models/Operation";
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/route";

export async function GET(req) {
    try {
        await dbConnect();

        // Total Products
        const totalProducts = await Product.countDocuments({});

        // Low Stock Items
        // We can't easily compare two fields in a simple find query without aggregation, 
        // but we can fetch and filter or use $expr
        const lowStockItems = await Product.find({
            $expr: { $lte: ["$quantity", "$minStockLevel"] }
        }).countDocuments();

        // Pending Receipts
        const pendingReceipts = await Operation.countDocuments({
            type: 'receipt',
            status: { $in: ['draft', 'waiting', 'ready'] }
        });

        // Pending Deliveries
        const pendingDeliveries = await Operation.countDocuments({
            type: 'delivery',
            status: { $in: ['draft', 'waiting', 'ready'] }
        });

        return Response.json({
            success: true,
            data: {
                totalProducts,
                lowStockItems,
                pendingReceipts,
                pendingDeliveries
            }
        });
    } catch (error) {
        return Response.json({ success: false, error: error.message }, { status: 400 });
    }
}
