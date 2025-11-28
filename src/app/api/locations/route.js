import dbConnect from "@/lib/db";
import Location from "@/models/Location";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";

export async function GET(req) {
    try {
        await dbConnect();
        const { searchParams } = new URL(req.url);
        const warehouseId = searchParams.get("warehouseId");

        const query = {};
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

        await dbConnect();
        const body = await req.json();

        const location = await Location.create(body);
        return Response.json({ success: true, data: location }, { status: 201 });
    } catch (error) {
        return Response.json({ success: false, error: error.message }, { status: 400 });
    }
}
