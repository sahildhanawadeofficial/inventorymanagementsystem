import dbConnect from "@/lib/db";
import Warehouse from "@/models/Warehouse";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";

export async function GET(req) {
    try {
        await dbConnect();
        const warehouses = await Warehouse.find({}).sort({ createdAt: -1 });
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

        await dbConnect();
        const body = await req.json();

        const warehouse = await Warehouse.create(body);
        return Response.json({ success: true, data: warehouse }, { status: 201 });
    } catch (error) {
        return Response.json({ success: false, error: error.message }, { status: 400 });
    }
}
