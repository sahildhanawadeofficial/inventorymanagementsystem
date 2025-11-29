import dbConnect from "@/lib/db";
import Product from "@/models/Product";
import Operation from "@/models/Operation";
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/route";
import { hasPermission } from "@/lib/permissions";

export async function GET(req) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return Response.json({ success: false, error: "Not authenticated" }, { status: 401 });
        }

        // Get company ID from header
        const companyId = req.headers.get('x-company-id');
        if (!companyId) {
            return Response.json({ success: false, error: "Company ID required" }, { status: 400 });
        }

        // Check permission - need at least read access to dashboard
        const canRead = await hasPermission(session.user.id, companyId, 'dashboard', 'read');
        if (!canRead) {
            return Response.json({ success: false, error: "Insufficient permissions" }, { status: 403 });
        }

        await dbConnect();

        // Total Products (filtered by company)
        const totalProducts = await Product.countDocuments({ companyId });

        // Low Stock Items (filtered by company)
        const lowStockItems = await Product.find({
            companyId,
            $expr: { $lte: ["$quantity", "$minStockLevel"] }
        }).countDocuments();

        // Pending Receipts (filtered by company)
        const pendingReceipts = await Operation.countDocuments({
            companyId,
            type: 'receipt',
            status: { $in: ['draft', 'waiting', 'ready'] }
        });

        // Pending Deliveries (filtered by company)
        const pendingDeliveries = await Operation.countDocuments({
            companyId,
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
