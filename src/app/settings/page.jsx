"use client";

import { useSession } from "next-auth/react";
import { FaUser, FaWarehouse, FaCog, FaBell } from "react-icons/fa";

export default function SettingsPage() {
    const { data: session } = useSession();

    const settingsSections = [
        {
            title: "Profile Settings",
            icon: FaUser,
            description: "Manage your account information and preferences",
            color: "bg-blue-50 text-blue-600",
        },
        {
            title: "Warehouse Configuration",
            icon: FaWarehouse,
            description: "Configure default warehouse and location settings",
            color: "bg-emerald-50 text-emerald-600",
        },
        {
            title: "Notifications",
            icon: FaBell,
            description: "Set up alerts for low stock and pending operations",
            color: "bg-amber-50 text-amber-600",
        },
        {
            title: "System Settings",
            icon: FaCog,
            description: "Advanced configuration and system preferences",
            color: "bg-purple-50 text-purple-600",
        },
    ];

    return (
        <div>
            <h1 className="text-3xl font-bold text-slate-800 mb-8">Settings</h1>

            <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 mb-8">
                <div className="flex items-center gap-4">
                    {session?.user?.image && (
                        <img
                            src={session.user.image}
                            alt={session.user.name}
                            className="w-16 h-16 rounded-full border-2 border-slate-200"
                        />
                    )}
                    <div>
                        <h2 className="text-xl font-bold text-slate-800">{session?.user?.name}</h2>
                        <p className="text-slate-500">{session?.user?.email}</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {settingsSections.map((section, index) => (
                    <div key={index} className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 hover:shadow-md transition-shadow cursor-pointer group">
                        <div className="flex items-start gap-4">
                            <div className={`p-4 rounded-lg ${section.color}`}>
                                <section.icon className="text-2xl" />
                            </div>
                            <div className="flex-1">
                                <h3 className="text-lg font-bold text-slate-800 mb-1 group-hover:text-blue-600 transition-colors">
                                    {section.title}
                                </h3>
                                <p className="text-sm text-slate-500">{section.description}</p>
                            </div>
                            <span className="text-slate-400 group-hover:text-blue-600 transition-colors">→</span>
                        </div>
                    </div>
                ))}
            </div>

            <div className="mt-8 bg-slate-50 rounded-xl border border-slate-200 p-6">
                <h3 className="font-bold text-slate-800 mb-2">About StockMaster</h3>
                <p className="text-sm text-slate-600 mb-4">
                    Advanced Inventory Management System built with Next.js, MongoDB, and NextAuth.
                </p>
                <p className="text-xs text-slate-500">Version 1.0.0</p>
            </div>
        </div>
    );
}
