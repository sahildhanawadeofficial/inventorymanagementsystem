import dbConnect from "@/lib/db";
import Product from "@/models/Product";
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/route";
import { hasPermission } from "@/lib/permissions";

export async function PUT(req, { params }) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return Response.json({ success: false, error: "Not authenticated" }, { status: 401 });
        }

        const { id } = await params;
        const body = await req.json();

        await dbConnect();

        // Find product to get companyId
        const product = await Product.findById(id);
        if (!product) {
            return Response.json({ success: false, error: "Product not found" }, { status: 404 });
        }

        // Check permission
        const canWrite = await hasPermission(session.user.id, product.companyId.toString(), 'products', 'write');
        if (!canWrite) {
            return Response.json({ success: false, error: "Insufficient permissions" }, { status: 403 });
        }

        const updatedProduct = await Product.findByIdAndUpdate(id, body, {
            new: true,
            runValidators: true,
        });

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

        // Find product to get companyId
        const product = await Product.findById(id);
        if (!product) {
            return Response.json({ success: false, error: "Product not found" }, { status: 404 });
        }

        // Check permission
        const canDelete = await hasPermission(session.user.id, product.companyId.toString(), 'products', 'delete');
        if (!canDelete) {
            return Response.json({ success: false, error: "Insufficient permissions" }, { status: 403 });
        }

        const deletedProduct = await Product.findByIdAndDelete(id);

        return Response.json({ success: true, data: {} });
    } catch (error) {
        return Response.json({ success: false, error: error.message }, { status: 400 });
    }
}
