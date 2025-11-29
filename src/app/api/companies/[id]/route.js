import dbConnect from "@/lib/db";
import Company from "@/models/Company";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { hasPermission } from "@/lib/permissions";

// GET /api/companies/[id] - Get company details
export async function GET(req, { params }) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return Response.json({ success: false, error: "Not authenticated" }, { status: 401 });
        }

        const { id } = await params;
        await dbConnect();

        // Check if user is a member
        const canRead = await hasPermission(session.user.id, id, 'settings', 'read');
        if (!canRead) {
            return Response.json({ success: false, error: "Access denied" }, { status: 403 });
        }

        const company = await Company.findById(id);
        if (!company || company.status === 'deleted') {
            return Response.json({ success: false, error: "Company not found" }, { status: 404 });
        }

        return Response.json({ success: true, data: company });
    } catch (error) {
        return Response.json({ success: false, error: error.message }, { status: 500 });
    }
}

// PUT /api/companies/[id] - Update company details
export async function PUT(req, { params }) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return Response.json({ success: false, error: "Not authenticated" }, { status: 401 });
        }

        const { id } = await params;
        const body = await req.json();
        await dbConnect();

        // Only owner can update company details
        const company = await Company.findById(id);
        if (!company) {
            return Response.json({ success: false, error: "Company not found" }, { status: 404 });
        }

        if (company.ownerId.toString() !== session.user.id) {
            return Response.json({ success: false, error: "Only owner can update company" }, { status: 403 });
        }

        // Update company (prevent changing ownerId and status through this endpoint)
        const { ownerId, status, ...updateData } = body;
        const updatedCompany = await Company.findByIdAndUpdate(
            id,
            updateData,
            { new: true, runValidators: true }
        );

        return Response.json({ success: true, data: updatedCompany });
    } catch (error) {
        return Response.json({ success: false, error: error.message }, { status: 500 });
    }
}

// DELETE /api/companies/[id] - Delete company (soft delete)
export async function DELETE(req, { params }) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return Response.json({ success: false, error: "Not authenticated" }, { status: 401 });
        }

        const { id } = await params;
        await dbConnect();

        const company = await Company.findById(id);
        if (!company) {
            return Response.json({ success: false, error: "Company not found" }, { status: 404 });
        }

        if (company.ownerId.toString() !== session.user.id) {
            return Response.json({ success: false, error: "Only owner can delete company" }, { status: 403 });
        }

        // Soft delete
        company.status = 'deleted';
        await company.save();

        return Response.json({ success: true, message: "Company deleted successfully" });
    } catch (error) {
        return Response.json({ success: false, error: error.message }, { status: 500 });
    }
}
