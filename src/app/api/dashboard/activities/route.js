import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import dbConnect from "@/lib/db";
import Activity from "@/models/Activity";

export async function GET(req) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return Response.json({ success: false, error: "Not authenticated" }, { status: 401 });
        }

        const companyId = req.headers.get('x-company-id');
        if (!companyId) {
            return Response.json({ success: false, error: "Company ID required" }, { status: 400 });
        }

        await dbConnect();

        // Get pagination params
        const { searchParams } = new URL(req.url);
        const limit = parseInt(searchParams.get('limit')) || 20;
        const skip = parseInt(searchParams.get('skip')) || 0;

        // Fetch activities for the company with pagination
        const activities = await Activity.find({ companyId })
            .populate('userId', 'name email image')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        return Response.json({ success: true, data: activities });
    } catch (error) {
        console.error('Get activities error:', error);
        return Response.json({ success: false, error: error.message }, { status: 500 });
    }
}
