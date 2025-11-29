"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { FaBox, FaExclamationTriangle, FaTruckLoading, FaShippingFast, FaPlus, FaUserPlus } from "react-icons/fa";
import { useCompany } from "@/components/CompanyContext";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";

export default function Dashboard() {
    const { activeCompanyId } = useCompany();
    const [stats, setStats] = useState({
        totalProducts: 0,
        lowStockItems: 0,
        pendingReceipts: 0,
        pendingDeliveries: 0,
    });
    const [loadingStats, setLoadingStats] = useState(true);

    // Fetch function for infinite scroll activities
    const fetchActivities = useCallback(async (page, limit) => {
        if (!activeCompanyId) {
            return { success: false, data: [] };
        }

        const skip = (page - 1) * limit;
        const res = await fetch(`/api/dashboard/activities?limit=${limit}&skip=${skip}`, {
            headers: { 'x-company-id': activeCompanyId },
            cache: 'no-store'
        });

        return await res.json();
    }, [activeCompanyId]);

    // Use infinite scroll hook for activities
    const { data: activities, loading: loadingActivities, hasMore, lastElementRef, reset } = useInfiniteScroll(
        fetchActivities,
        parseInt(process.env.NEXT_PUBLIC_FETCH_LIMIT) || 10,
        [activeCompanyId]
    );

    useEffect(() => {
        if (!activeCompanyId) return;

        async function fetchStats() {
            try {
                const res = await fetch("/api/dashboard/stats", {
                    headers: { 'x-company-id': activeCompanyId },
                    cache: 'no-store'
                });
                const data = await res.json();
                if (data.success) {
                    setStats(data.data);
                }
            } catch (error) {
                console.error("Failed to fetch stats", error);
            } finally {
                setLoadingStats(false);
            }
        }

        fetchStats();
        // Activities are handled by useInfiniteScroll hook
    }, [activeCompanyId]);

    const cards = [
        {
            title: "Total Products",
            value: stats.totalProducts,
            icon: FaBox,
            color: "bg-blue-500",
        },
        {
            title: "Low Stock Items",
            value: stats.lowStockItems,
            icon: FaExclamationTriangle,
            color: "bg-red-500",
        },
        {
            title: "Pending Receipts",
            value: stats.pendingReceipts,
            icon: FaTruckLoading,
            color: "bg-amber-500",
        },
        {
            title: "Pending Deliveries",
            value: stats.pendingDeliveries,
            icon: FaShippingFast,
            color: "bg-emerald-500",
        },
    ];

    if (!activeCompanyId) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <p className="text-slate-500">Please select a company first</p>
            </div>
        );
    }

    if (loadingStats && activities.length === 0) {
        return <div className="flex items-center justify-center h-full text-slate-500">Loading dashboard...</div>;
    }

    return (
        <div>
            <h1 className="text-3xl font-bold text-slate-800 mb-8">Dashboard</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {cards.map((card, index) => (
                    <div key={index} className="bg-white rounded-xl shadow-sm p-6 flex items-center justify-between border border-slate-100 hover:shadow-md transition-shadow">
                        <div>
                            <p className="text-slate-500 text-sm font-medium mb-1">{card.title}</p>
                            <h3 className="text-3xl font-bold text-slate-800">{card.value}</h3>
                        </div>
                        <div className={`p-4 rounded-full ${card.color} bg-opacity-10 text-${card.color.split('-')[1]}-600`}>
                            <card.icon className={`text-2xl ${card.color.replace('bg-', 'text-')}`} />
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white rounded-xl shadow-sm p-6 border border-slate-100">
                    <h2 className="text-xl font-bold text-slate-800 mb-4">Recent Activity</h2>
                    {loadingActivities && activities.length === 0 ? (
                        <div className="flex items-center justify-center h-48 text-slate-500">Loading activities...</div>
                    ) : activities.length === 0 ? (
                        <div className="flex items-center justify-center h-48 text-slate-400 bg-slate-50 rounded-lg border-dashed border-2 border-slate-200">
                            No recent activity
                        </div>
                    ) : (
                        <div className="space-y-3 max-h-96 overflow-y-auto">
                            {activities.map((activity, index) => {
                                const getActivityDescription = () => {
                                    const action = activity.action.replace(/_/g, ' ');
                                    const details = activity.details || {};

                                    switch (activity.action) {
                                        case 'create_product':
                                            return `Created product "${details.productName || 'Unknown'}" (SKU: ${details.sku || 'N/A'})`;
                                        case 'update_product':
                                            return `Updated product "${details.productName || 'Unknown'}"`;
                                        case 'delete_product':
                                            return `Deleted product "${details.productName || 'Unknown'}"`;
                                        case 'create_operation':
                                            return `Created ${details.type || 'operation'} ${details.reference || ''}`;
                                        case 'update_operation':
                                            return `Updated operation ${details.reference || ''}`;
                                        case 'delete_operation':
                                            return `Deleted operation ${details.reference || ''}`;
                                        case 'invite_member':
                                            return `Invited team member ${details.email || ''}`;
                                        case 'update_member':
                                            return `Updated permissions for ${details.memberName || 'member'}`;
                                        case 'remove_member':
                                            return `Removed team member ${details.memberName || ''}`;
                                        default:
                                            return action;
                                    }
                                };

                                return (
                                    <div
                                        key={activity._id}
                                        ref={index === activities.length - 1 ? lastElementRef : null}
                                        className="p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors"
                                    >
                                        <div className="flex items-start gap-3">
                                            {activity.userId?.image ? (
                                                <Image
                                                    src={activity.userId.image}
                                                    alt={activity.userId.name || 'User'}
                                                    width={32}
                                                    height={32}
                                                    className="rounded-full object-cover flex-shrink-0"
                                                />
                                            ) : (
                                                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold text-sm flex-shrink-0">
                                                    {(activity.userId?.name || activity.userId?.email || 'U').charAt(0).toUpperCase()}
                                                </div>
                                            )}
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-medium text-slate-800">
                                                    {activity.userId?.name || 'Unknown User'}
                                                </p>
                                                <p className="text-sm text-slate-600 mt-1">
                                                    {getActivityDescription()}
                                                </p>
                                                <p className="text-xs text-slate-400 mt-1">
                                                    {new Date(activity.createdAt).toLocaleString()}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                            {loadingActivities && (
                                <div className="p-2 text-center text-xs text-slate-500">
                                    Loading more...
                                </div>
                            )}
                        </div>
                    )}
                </div>

                <div className="bg-white rounded-xl shadow-sm p-6 border border-slate-100">
                    <h2 className="text-xl font-bold text-slate-800 mb-4">Quick Actions</h2>
                    <div className="grid grid-cols-2 gap-4">
                        <Link href="/products?action=new" className="p-4 text-left bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors group block">
                            <span className="block font-semibold text-blue-700 mb-1 group-hover:translate-x-1 transition-transform flex items-center gap-2">
                                <FaPlus className="text-sm" /> New Product
                            </span>
                            <span className="text-sm text-blue-600">Add product to inventory</span>
                        </Link>
                        <Link href="/operations?action=new&type=receipt" className="p-4 text-left bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors group block">
                            <span className="block font-semibold text-purple-700 mb-1 group-hover:translate-x-1 transition-transform flex items-center gap-2">
                                <FaTruckLoading className="text-sm" /> New Receipt
                            </span>
                            <span className="text-sm text-purple-600">Process incoming stock</span>
                        </Link>
                        <Link href="/operations?action=new&type=delivery" className="p-4 text-left bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors group block">
                            <span className="block font-semibold text-emerald-700 mb-1 group-hover:translate-x-1 transition-transform flex items-center gap-2">
                                <FaShippingFast className="text-sm" /> New Delivery
                            </span>
                            <span className="text-sm text-emerald-600">Ship to customers</span>
                        </Link>
                        <Link href="/settings/team?action=invite" className="p-4 text-left bg-amber-50 hover:bg-amber-100 rounded-lg transition-colors group block">
                            <span className="block font-semibold text-amber-700 mb-1 group-hover:translate-x-1 transition-transform flex items-center gap-2">
                                <FaUserPlus className="text-sm" /> Invite Member
                            </span>
                            <span className="text-sm text-amber-600">Add team member</span>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
