import dbConnect from "@/lib/db";
import Warehouse from "@/models/Warehouse";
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

        // Get pagination params
        const { searchParams } = new URL(req.url);
        const limit = parseInt(searchParams.get('limit')) || 20;
        const skip = parseInt(searchParams.get('skip')) || 0;

        // Filter by company with pagination
        const warehouses = await Warehouse.find({ companyId })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        return Response.json({ success: true, data: warehouses });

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

        // Add companyId to warehouse data
        const warehouse = await Warehouse.create({
            ...body,
            companyId
        });

        return Response.json({ success: true, data: warehouse }, { status: 201 });
    } catch (error) {
        if (error.code === 11000) {
            return Response.json({
                success: false,
                error: 'Warehouse with this name already exists in your company'
            }, { status: 400 });
        }
        return Response.json({ success: false, error: error.message }, { status: 400 });
    }
}
