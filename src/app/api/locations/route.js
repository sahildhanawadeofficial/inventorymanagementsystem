import dbConnect from "@/lib/db";
import Location from "@/models/Location";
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
        const canRead = await hasPermission(session.user.id, companyId, 'warehouses', 'read');
        if (!canRead) {
            return Response.json({ success: false, error: "Insufficient permissions" }, { status: 403 });
        }

        await dbConnect();
        const { searchParams } = new URL(req.url);
        const warehouseId = searchParams.get("warehouseId");

        const query = { companyId }; // Filter by company
        if (warehouseId) {
            query.warehouseId = warehouseId;
        }

        const locations = await Location.find(query).populate("warehouseId").sort({ name: 1 });
        return Response.json({ success: true, data: locations });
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
        const canWrite = await hasPermission(session.user.id, companyId, 'warehouses', 'write');
        if (!canWrite) {
            return Response.json({ success: false, error: "Insufficient permissions" }, { status: 403 });
        }

        await dbConnect();
        const body = await req.json();

        // Add companyId to location data
        const location = await Location.create({
            ...body,
            companyId
        });

        return Response.json({ success: true, data: location }, { status: 201 });
    } catch (error) {
        return Response.json({ success: false, error: error.message }, { status: 400 });
    }
}
