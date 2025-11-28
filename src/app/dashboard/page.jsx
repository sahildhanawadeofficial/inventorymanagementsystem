"use client";

import { useEffect, useState } from "react";
import { FaBox, FaExclamationTriangle, FaTruckLoading, FaShippingFast } from "react-icons/fa";

export default function Dashboard() {
    const [stats, setStats] = useState({
        totalProducts: 0,
        lowStockItems: 0,
        pendingReceipts: 0,
        pendingDeliveries: 0,
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchStats() {
            try {
                const res = await fetch("/api/dashboard/stats");
                const data = await res.json();
                if (data.success) {
                    setStats(data.data);
                }
            } catch (error) {
                console.error("Failed to fetch stats", error);
            } finally {
                setLoading(false);
            }
        }
        fetchStats();
    }, []);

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

    if (loading) {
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
                    <div className="flex items-center justify-center h-48 text-slate-400 bg-slate-50 rounded-lg border-dashed border-2 border-slate-200">
                        Chart Placeholder
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm p-6 border border-slate-100">
                    <h2 className="text-xl font-bold text-slate-800 mb-4">Quick Actions</h2>
                    <div className="grid grid-cols-2 gap-4">
                        <button className="p-4 text-left bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors group">
                            <span className="block font-semibold text-blue-700 mb-1 group-hover:translate-x-1 transition-transform">New Receipt &rarr;</span>
                            <span className="text-sm text-blue-600">Process incoming stock</span>
                        </button>
                        <button className="p-4 text-left bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors group">
                            <span className="block font-semibold text-emerald-700 mb-1 group-hover:translate-x-1 transition-transform">New Delivery &rarr;</span>
                            <span className="text-sm text-emerald-600">Ship to customers</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
