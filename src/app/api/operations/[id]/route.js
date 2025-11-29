import dbConnect from "@/lib/db";
import Operation from "@/models/Operation";
import StockMove from "@/models/StockMove";
import Product from "@/models/Product";
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/route";
import { hasPermission } from "@/lib/permissions";

export async function GET(req, { params }) {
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

        // Check permission
        const canRead = await hasPermission(session.user.id, companyId, 'operations', 'read');
        if (!canRead) {
            return Response.json({ success: false, error: "Insufficient permissions" }, { status: 403 });
        }

        await dbConnect();
        const { id } = await params;

        const operation = await Operation.findOne({ _id: id, companyId })
            .populate("sourceLocationId")
            .populate("destLocationId");

        if (!operation) {
            return Response.json({ success: false, error: "Operation not found" }, { status: 404 });
        }

        const moves = await StockMove.find({ operationId: id }).populate("productId");

        return Response.json({ success: true, data: { ...operation.toObject(), moves } });
    } catch (error) {
        return Response.json({ success: false, error: error.message }, { status: 400 });
    }
}

export async function PUT(req, { params }) {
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

        // Check permission
        const canWrite = await hasPermission(session.user.id, companyId, 'operations', 'write');
        if (!canWrite) {
            return Response.json({ success: false, error: "Insufficient permissions" }, { status: 403 });
        }

        const { id } = await params;
        const body = await req.json();

        await dbConnect();

        const operation = await Operation.findOne({ _id: id, companyId });
        if (!operation) {
            return Response.json({ success: false, error: "Operation not found" }, { status: 404 });
        }

        // If status is changing to 'done', validate the moves and update stock
        if (body.status === 'done' && operation.status !== 'done') {
            const moves = await StockMove.find({ operationId: id }).populate("productId");

            // For delivery operations, check if stock is sufficient
            if (operation.type === 'delivery') {
                const insufficientStock = [];

                for (const move of moves) {
                    const product = await Product.findById(move.productId);
                    if (!product) {
                        return Response.json({
                            success: false,
                            error: `Product not found for move`
                        }, { status: 404 });
                    }

                    if (product.quantity < move.quantity) {
                        insufficientStock.push({
                            name: product.name,
                            sku: product.sku,
                            available: product.quantity,
                            required: move.quantity,
                            shortage: move.quantity - product.quantity
                        });
                    }
                }

                if (insufficientStock.length > 0) {
                    const errorMessage = insufficientStock.map(item =>
                        `${item.name} (${item.sku}): Available ${item.available}, Required ${item.required}`
                    ).join('; ');

                    return Response.json({
                        success: false,
                        error: `Insufficient stock: ${errorMessage}`,
                        insufficientStock
                    }, { status: 400 });
                }
            }

            // Update all associated moves to 'done'
            await StockMove.updateMany(
                { operationId: id },
                { $set: { status: 'done' } }
            );

            // Update Product quantities based on operation type
            for (const move of moves) {
                let quantityChange = 0;

                // Determine stock change based on operation type
                if (operation.type === 'receipt') {
                    // Receipt: stock increases
                    quantityChange = move.quantity;
                } else if (operation.type === 'delivery') {
                    // Delivery: stock decreases
                    quantityChange = -move.quantity;
                } else if (operation.type === 'adjustment') {
                    // Adjustment: typically increases stock (from loss to inventory)
                    quantityChange = move.quantity;
                }
                // Internal transfers don't change total quantity

                if (quantityChange !== 0) {
                    await Product.findByIdAndUpdate(
                        move.productId,
                        { $inc: { quantity: quantityChange } }
                    );
                }
            }
        }

        const updatedOperation = await Operation.findByIdAndUpdate(id, body, {
            new: true,
            runValidators: true,
        });

        return Response.json({ success: true, data: updatedOperation });
    } catch (error) {
        return Response.json({ success: false, error: error.message }, { status: 400 });
    }
}
