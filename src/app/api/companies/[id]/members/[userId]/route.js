import dbConnect from "@/lib/db";
import CompanyMember from "@/models/CompanyMember";
import Company from "@/models/Company";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { hasPermission } from "@/lib/permissions";

// PUT /api/companies/[id]/members/[userId] - Update member permissions
export async function PUT(req, { params }) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return Response.json({ success: false, error: "Not authenticated" }, { status: 401 });
        }

        const { id, userId } = await params;
        const body = await req.json();

        await dbConnect();

        // Check permission
        const canManageMembers = await hasPermission(session.user.id, id, 'settings', 'write');
        if (!canManageMembers) {
            return Response.json({ success: false, error: "Insufficient permissions" }, { status: 403 });
        }

        // Can't modify owner's permissions
        const targetMember = await CompanyMember.findOne({ companyId: id, userId });

        if (!targetMember) {
            return Response.json({ success: false, error: "Member not found" }, { status: 404 });
        }

        if (targetMember.role === 'owner') {
            return Response.json({ success: false, error: "Cannot modify owner permissions" }, { status: 400 });
        }

        // Update permissions
        const updatedMember = await CompanyMember.findOneAndUpdate(
            { companyId: id, userId },
            { permissions: body.permissions },
            { new: true }
        );

        return Response.json({ success: true, data: updatedMember });
    } catch (error) {
        return Response.json({ success: false, error: error.message }, { status: 500 });
    }
}

// DELETE /api/companies/[id]/members/[userId] - Remove member
export async function DELETE(req, { params }) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return Response.json({ success: false, error: "Not authenticated" }, { status: 401 });
        }

        const { id, userId } = await params;

        await dbConnect();

        // Check permission
        const canManageMembers = await hasPermission(session.user.id, id, 'settings', 'delete');
        if (!canManageMembers) {
            return Response.json({ success: false, error: "Insufficient permissions" }, { status: 403 });
        }

        // Can't remove owner
        const targetMember = await CompanyMember.findOne({ companyId: id, userId });
        if (!targetMember) {
            return Response.json({ success: false, error: "Member not found" }, { status: 404 });
        }

        if (targetMember.role === 'owner') {
            return Response.json({ success: false, error: "Cannot remove owner" }, { status: 400 });
        }

        // Soft delete (set status to inactive)
        targetMember.status = 'inactive';
        await targetMember.save();

        return Response.json({ success: true, message: "Member removed successfully" });
    } catch (error) {
        return Response.json({ success: false, error: error.message }, { status: 500 });
    }
}
