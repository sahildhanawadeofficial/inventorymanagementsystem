import dbConnect from "@/lib/db";
import CompanyMember from "@/models/CompanyMember";
import Invitation from "@/models/Invitation";
import Company from "@/models/Company";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { PERMISSION_TEMPLATES } from "@/lib/permissions";

// GET /api/companies/[id]/members - List company members
export async function GET(req, { params }) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return Response.json({ success: false, error: "Not authenticated" }, { status: 401 });
        }

        const { id } = await params;
        await dbConnect();

        // Check if user is a member of the company
        const membership = await CompanyMember.findOne({
            companyId: id,
            userId: session.user.id,
            status: 'active'
        });

        if (!membership) {
            return Response.json({ success: false, error: "Not authorized" }, { status: 403 });
        }

        const { searchParams } = new URL(req.url);
        const limit = parseInt(searchParams.get('limit')) || 20;
        const skip = parseInt(searchParams.get('skip')) || 0;

        // Fetch members with pagination
        const members = await CompanyMember.find({
            companyId: id,
            status: 'active'
        })
            .populate('userId', 'name email image')
            .sort({ role: 1, createdAt: 1 }) // Owners first, then by date
            .skip(skip)
            .limit(limit);

        return Response.json({ success: true, data: members });
    } catch (error) {
        console.error("Error fetching members:", error);
        return Response.json({ success: false, error: error.message }, { status: 500 });
    }
}

// POST /api/companies/[id]/members - Invite a member
export async function POST(req, { params }) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return Response.json({ success: false, error: "Not authenticated" }, { status: 401 });
        }

        const { id } = await params;
        const body = await req.json();
        const { email, roleTemplate, permissions: customPermissions } = body;

        await dbConnect();

        // Only owner can invite members
        const company = await Company.findById(id);
        if (!company) {
            return Response.json({ success: false, error: "Company not found" }, { status: 404 });
        }

        if (company.ownerId.toString() !== session.user.id) {
            return Response.json({ success: false, error: "Only owner can invite members" }, { status: 403 });
        }

        // Check if invitation already exists first
        const existingInvitation = await Invitation.findOne({
            email: email.toLowerCase(),
            companyId: id,
            status: 'pending'
        });

        if (existingInvitation) {
            return Response.json({ success: false, error: "Invitation already sent to this email" }, { status: 400 });
        }

        // Check if user is already a member
        // (This check requires looking up the user by email first, which might not exist yet, 
        // but if they do exist, we should check. For now, we'll rely on the invitation acceptance logic to handle duplicates)

        // Determine permissions
        let permissions;
        if (roleTemplate && PERMISSION_TEMPLATES[roleTemplate]) {
            permissions = PERMISSION_TEMPLATES[roleTemplate];
        } else if (customPermissions) {
            permissions = customPermissions;
        } else {
            permissions = PERMISSION_TEMPLATES.viewer; // Default
        }

        // Create invitation
        const invitation = await Invitation.create({
            email: email.toLowerCase(),
            companyId: id,
            invitedBy: session.user.id,
            role: 'member',
            permissions,
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
            status: 'pending'
        });

        return Response.json({
            success: true,
            data: invitation,
            message: 'Invitation sent successfully'
        }, { status: 201 });
    } catch (error) {
        console.error("Error creating invitation:", error);
        return Response.json({ success: false, error: error.message }, { status: 500 });
    }
}
