import dbConnect from "@/lib/db";
import InventoryItem from "@/models/InventoryItem";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route"; // We need to export authOptions from route.js or move it to a shared file

export async function GET(req) {
    try {
        await dbConnect();
        const items = await InventoryItem.find({}).sort({ createdAt: -1 });
        return Response.json({ success: true, data: items });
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

        // Add user ID to the item
        // Note: session.user.id comes from the session callback in [...nextauth]/route.js
        // We need to ensure that callback is working correctly.
        // For now, assuming session.user.id is populated.

        // If session.user.id is missing (e.g. first login before session callback runs properly or if we didn't add it),
        // we might need to fetch user by email.
        // But let's rely on the session callback we wrote.

        const item = await InventoryItem.create({
            ...body,
            userId: session.user.id
        });

        return Response.json({ success: true, data: item }, { status: 201 });
    } catch (error) {
        return Response.json({ success: false, error: error.message }, { status: 400 });
    }
}
