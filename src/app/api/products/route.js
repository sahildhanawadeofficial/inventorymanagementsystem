import dbConnect from "@/lib/db";
import Product from "@/models/Product";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";

export async function GET(req) {
    try {
        await dbConnect();
        const products = await Product.find({}).sort({ createdAt: -1 });
        return Response.json({ success: true, data: products });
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

        // Check for duplicate SKU
        const existingProduct = await Product.findOne({ sku: body.sku });
        if (existingProduct) {
            return Response.json({ success: false, error: "Product with this SKU already exists" }, { status: 400 });
        }

        const product = await Product.create(body);
        return Response.json({ success: true, data: product }, { status: 201 });
    } catch (error) {
        return Response.json({ success: false, error: error.message }, { status: 400 });
    }
}
