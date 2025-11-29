import dbConnect from "@/lib/db";
import mongoose from "mongoose";
import Product from "@/models/Product";
import Activity from "@/models/Activity";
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
        const canRead = await hasPermission(session.user.id, companyId, 'products', 'read');
        if (!canRead) {
            return Response.json({ success: false, error: "Insufficient permissions" }, { status: 403 });
        }

        await dbConnect();

        // Get pagination params
        const { searchParams } = new URL(req.url);
        const limit = parseInt(searchParams.get('limit')) || 20;
        const skip = parseInt(searchParams.get('skip')) || 0;

        // Filter by company with pagination
        const products = await Product.find({
            companyId: new mongoose.Types.ObjectId(companyId)
        })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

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

        // Get company ID from header
        const companyId = req.headers.get('x-company-id');
        if (!companyId) {
            return Response.json({ success: false, error: "Company ID required" }, { status: 400 });
        }

        // Check permission
        const canWrite = await hasPermission(session.user.id, companyId, 'products', 'write');
        if (!canWrite) {
            return Response.json({ success: false, error: "Insufficient permissions" }, { status: 403 });
        }

        await dbConnect();
        const body = await req.json();

        // Check for duplicate SKU within this company
        const existingProduct = await Product.findOne({ sku: body.sku, companyId });
        if (existingProduct) {
            return Response.json({ success: false, error: "Product with this SKU already exists in your company" }, { status: 400 });
        }

        // Add companyId to product data
        const productData = {
            ...body,
            companyId
        };
        console.log("API: Saving product with data:", JSON.stringify(productData, null, 2));

        const product = await Product.create(productData);
        console.log("API: Saved product result:", JSON.stringify(product, null, 2));

        // Log activity
        try {
            await Activity.create({
                companyId,
                userId: session.user.id,
                action: 'create_product',
                details: {
                    productId: product._id,
                    productName: product.name,
                    sku: product.sku
                }
            });
        } catch (activityError) {
            console.error('Failed to log activity:', activityError);
        }

        return Response.json({ success: true, data: product }, { status: 201 });
    } catch (error) {
        return Response.json({ success: false, error: error.message }, { status: 400 });
    }
}
