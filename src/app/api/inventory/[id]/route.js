import dbConnect from "@/lib/db";
import InventoryItem from "@/models/InventoryItem";
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/route";

export async function PUT(req, { params }) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return Response.json({ success: false, error: "Not authenticated" }, { status: 401 });
        }

        const { id } = await params;
        const body = await req.json();

        await dbConnect();

        // Ensure the item belongs to the user
        const item = await InventoryItem.findOne({ _id: id, userId: session.user.id });

        if (!item) {
            return Response.json({ success: false, error: "Item not found or unauthorized" }, { status: 404 });
        }

        const updatedItem = await InventoryItem.findByIdAndUpdate(id, body, {
            new: true,
            runValidators: true,
        });

        return Response.json({ success: true, data: updatedItem });
    } catch (error) {
        return Response.json({ success: false, error: error.message }, { status: 400 });
    }
}

export async function DELETE(req, { params }) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return Response.json({ success: false, error: "Not authenticated" }, { status: 401 });
        }

        const { id } = await params;

        await dbConnect();

        const deletedItem = await InventoryItem.findOneAndDelete({ _id: id, userId: session.user.id });

        if (!deletedItem) {
            return Response.json({ success: false, error: "Item not found or unauthorized" }, { status: 404 });
        }

        return Response.json({ success: true, data: {} });
    } catch (error) {
        return Response.json({ success: false, error: error.message }, { status: 400 });
    }
}
