import dbConnect from "@/lib/db";
import Invitation from "@/models/Invitation";
import Company from "@/models/Company";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";

// GET /api/invitations - Get user's pending invitations
export async function GET(req) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return Response.json({ success: false, error: "Not authenticated" }, { status: 401 });
        }

        await dbConnect();

        // Find all pending invitations for this user's email
        const invitations = await Invitation.find({
            email: session.user.email.toLowerCase(),
            status: 'pending'
        })
            .populate('companyId', 'name industry')
            .populate('invitedBy', 'name email')
            .sort({ createdAt: -1 });

        // Filter out expired invitations
        const validInvitations = invitations.filter(inv => !inv.isExpired());

        return Response.json({ success: true, data: validInvitations });
    } catch (error) {
        console.error("Error fetching invitations:", error);
        return Response.json({ success: false, error: error.message }, { status: 500 });
    }
}
