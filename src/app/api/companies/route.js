import dbConnect from "@/lib/db";
import Company from "@/models/Company";
import CompanyMember from "@/models/CompanyMember";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";

// GET /api/companies - List all companies where user is a member
export async function GET(req) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return Response.json({ success: false, error: "Not authenticated" }, { status: 401 });
        }

        await dbConnect();

        // Find all company memberships for this user
        const memberships = await CompanyMember.find({
            userId: session.user.id,
            status: 'active'
        }).populate('companyId');

        // Separate owned vs managed companies
        const ownedCompanies = [];
        const managedCompanies = [];

        for (const membership of memberships) {
            const companyData = {
                ...membership.companyId.toObject(),
                role: membership.role,
                permissions: membership.permissions,
                joinedAt: membership.joinedAt
            };

            if (membership.role === 'owner') {
                ownedCompanies.push(companyData);
            } else {
                managedCompanies.push(companyData);
            }
        }

        return Response.json({
            success: true,
            data: {
                owned: ownedCompanies,
                managed: managedCompanies
            }
        });
    } catch (error) {
        return Response.json({ success: false, error: error.message }, { status: 500 });
    }
}

// POST /api/companies - Create a new company
export async function POST(req) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return Response.json({ success: false, error: "Not authenticated" }, { status: 401 });
        }

        const body = await req.json();
        await dbConnect();

        // Create the company
        const company = await Company.create({
            ...body,
            ownerId: session.user.id,
            status: 'active'
        });

        // Create owner membership
        await CompanyMember.create({
            companyId: company._id,
            userId: session.user.id,
            role: 'owner',
            permissions: {
                dashboard: ['read', 'write'],
                products: ['read', 'write', 'delete'],
                warehouses: ['read', 'write', 'delete'],
                operations: ['read', 'write', 'delete'],
                settings: ['read', 'write']
            },
            status: 'active'
        });

        return Response.json({
            success: true,
            data: company
        }, { status: 201 });
    } catch (error) {
        if (error.code === 11000) {
            return Response.json({
                success: false,
                error: 'You already have a company with this name'
            }, { status: 400 });
        }
        return Response.json({ success: false, error: error.message }, { status: 500 });
    }
}
