import dbConnect from "@/lib/db";
import Operation from "@/models/Operation";
import StockMove from "@/models/StockMove";
import Location from "@/models/Location";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";

export async function GET(req) {
    try {
        await dbConnect();
        const { searchParams } = new URL(req.url);
        const type = searchParams.get("type");
        const status = searchParams.get("status");

        const query = {};
        if (type) query.type = type;
        if (status) query.status = status;

        const operations = await Operation.find(query)
            .populate("sourceLocationId")
            .populate("destLocationId")
            .sort({ createdAt: -1 });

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

        await dbConnect();
        const body = await req.json();

        // Generate a reference if not provided
        if (!body.reference) {
            const count = await Operation.countDocuments({ type: body.type });
            const prefix = body.type.toUpperCase().substring(0, 3);
            body.reference = `${prefix}/${new Date().getFullYear()}/${String(count + 1).padStart(4, '0')}`;
        }

        const operation = await Operation.create(body);

        // If moves are provided in the body, create them
        if (body.moves && Array.isArray(body.moves)) {
            const movesToCreate = body.moves.map(move => ({
                ...move,
                operationId: operation._id,
                sourceLocationId: operation.sourceLocationId,
                destLocationId: operation.destLocationId,
                status: 'draft'
            }));
            await StockMove.insertMany(movesToCreate);
        }

        return Response.json({ success: true, data: operation }, { status: 201 });
    } catch (error) {
        return Response.json({ success: false, error: error.message }, { status: 400 });
    }
}
