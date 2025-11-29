import dbConnect from "@/lib/db";
import Invitation from "@/models/Invitation";
import CompanyMember from "@/models/CompanyMember";
import User from "@/models/User";
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/route";

// GET /api/invitations/[token] - Get invitation details
export async function GET(req, { params }) {
    try {
        const { token } = await params;
        await dbConnect();

        const invitation = await Invitation.findOne({ token })
            .populate('companyId', 'name industry logoUrl')
            .populate('invitedBy', 'name email');

        if (!invitation) {
            return Response.json({ success: false, error: "Invitation not found" }, { status: 404 });
        }

        if (invitation.isExpired()) {
            invitation.status = 'expired';
            await invitation.save();
            return Response.json({ success: false, error: "Invitation has expired" }, { status: 410 });
        }

        if (invitation.status !== 'pending') {
            return Response.json({ success: false, error: `Invitation already ${invitation.status}` }, { status: 400 });
        }

        return Response.json({ success: true, data: invitation });
    } catch (error) {
        return Response.json({ success: false, error: error.message }, { status: 500 });
    }
}

// POST /api/invitations/[token] - Accept or reject invitation
export async function POST(req, { params }) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return Response.json({ success: false, error: "Not authenticated" }, { status: 401 });
        }

        const { token } = await params;
        const body = await req.json();
        const { action } = body; // 'accept' or 'reject'

        await dbConnect();

        const invitation = await Invitation.findOne({ token });
        if (!invitation) {
            return Response.json({ success: false, error: "Invitation not found" }, { status: 404 });
        }

        if (invitation.isExpired()) {
            invitation.status = 'expired';
            await invitation.save();
            return Response.json({ success: false, error: "Invitation has expired" }, { status: 410 });
        }

        if (invitation.status !== 'pending') {
            return Response.json({ success: false, error: `Invitation already ${invitation.status}` }, { status: 400 });
        }

        // Check if invitation email matches user's email
        const user = await User.findOne({ email: session.user.email });
        if (invitation.email !== session.user.email.toLowerCase()) {
            return Response.json({
                success: false,
                error: "This invitation was sent to a different email address"
            }, { status: 403 });
        }

        if (action === 'accept') {
            // Check if user is already a member
            const existingMember = await CompanyMember.findOne({
                companyId: invitation.companyId,
                userId: user._id
            });

            if (existingMember && existingMember.status === 'active') {
                return Response.json({ success: false, error: "You are already a member of this company" }, { status: 400 });
            }

            // Create or reactivate membership
            if (existingMember) {
                existingMember.status = 'active';
                existingMember.permissions = invitation.permissions;
                await existingMember.save();
            } else {
                await CompanyMember.create({
                    companyId: invitation.companyId,
                    userId: user._id,
                    role: invitation.role,
                    permissions: invitation.permissions,
                    status: 'active'
                });
            }

            invitation.status = 'accepted';
            invitation.acceptedAt = new Date();
            await invitation.save();

            return Response.json({
                success: true,
                message: "Invitation accepted successfully",
                data: { companyId: invitation.companyId }
            });
        } else if (action === 'reject') {
            invitation.status = 'rejected';
            await invitation.save();

            return Response.json({
                success: true,
                message: "Invitation rejected"
            });
        } else {
            return Response.json({ success: false, error: "Invalid action" }, { status: 400 });
        }
    } catch (error) {
        return Response.json({ success: false, error: error.message }, { status: 500 });
    }
}
