import dbConnect from "@/lib/db";
import Operation from "@/models/Operation";
import StockMove from "@/models/StockMove";
import Location from "@/models/Location";
import Activity from "@/models/Activity";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";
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

        // Check permission
        const canRead = await hasPermission(session.user.id, companyId, 'operations', 'read');
        if (!canRead) {
            return Response.json({ success: false, error: "Insufficient permissions" }, { status: 403 });
        }

        await dbConnect();
        const { searchParams } = new URL(req.url);
        const type = searchParams.get("type");
        const status = searchParams.get("status");
        const limit = parseInt(searchParams.get('limit')) || 20;
        const skip = parseInt(searchParams.get('skip')) || 0;

        const query = { companyId }; // Filter by company
        if (type) query.type = type;
        if (status) query.status = status;

        const operations = await Operation.find(query)
            .populate("sourceLocationId")
            .populate("destLocationId")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        return Response.json({ success: true, data: operations });
    } catch (error) {
        return Response.json({ success: false, error: error.message }, { status: 400 });
    }
}

export async function POST(req) {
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

        await dbConnect();
        const body = await req.json();

        // Generate a reference if not provided
        if (!body.reference) {
            const count = await Operation.countDocuments({ type: body.type, companyId });
            const prefix = body.type.toUpperCase().substring(0, 3);
            body.reference = `${prefix}/${new Date().getFullYear()}/${String(count + 1).padStart(4, '0')}`;
        }

        // Add companyId to operation
        const operation = await Operation.create({
            ...body,
            companyId
        });

        // If moves are provided in the body, create them
        if (body.moves && Array.isArray(body.moves)) {
            const movesToCreate = body.moves.map(move => ({
                ...move,
                operationId: operation._id,
                companyId, // Add companyId to moves
                sourceLocationId: operation.sourceLocationId,
                destLocationId: operation.destLocationId,
                status: 'draft'
            }));
            await StockMove.insertMany(movesToCreate);
        }

        // Log activity
        try {
            await Activity.create({
                companyId,
                userId: session.user.id,
                action: 'create_operation',
                details: {
                    operationId: operation._id,
                    reference: operation.reference,
                    type: operation.type
                }
            });
        } catch (activityError) {
            console.error('Failed to log activity:', activityError);
        }

        return Response.json({ success: true, data: operation }, { status: 201 });
    } catch (error) {
        return Response.json({ success: false, error: error.message }, { status: 400 });
    }
}
