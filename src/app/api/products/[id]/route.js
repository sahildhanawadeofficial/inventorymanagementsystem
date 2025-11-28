import dbConnect from "@/lib/db";
import Product from "@/models/Product";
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

        const updatedProduct = await Product.findByIdAndUpdate(id, body, {
            new: true,
            runValidators: true,
        });

        if (!updatedProduct) {
            return Response.json({ success: false, error: "Product not found" }, { status: 404 });
        }

        return Response.json({ success: true, data: updatedProduct });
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

        const deletedProduct = await Product.findByIdAndDelete(id);

        if (!deletedProduct) {
            return Response.json({ success: false, error: "Product not found" }, { status: 404 });
        }

        return Response.json({ success: true, data: {} });
    } catch (error) {
        return Response.json({ success: false, error: error.message }, { status: 400 });
    }
}
