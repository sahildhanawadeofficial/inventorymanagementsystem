"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { FaTachometerAlt, FaBoxes, FaWarehouse, FaExchangeAlt, FaCog, FaSignOutAlt, FaEnvelope } from "react-icons/fa";
import CompanySelector from "./CompanySelector";

export default function Sidebar() {
    const pathname = usePathname();
    const { data: session } = useSession();

    const menuItems = [
        { name: "Dashboard", href: "/dashboard", icon: FaTachometerAlt },
        { name: "Products", href: "/products", icon: FaBoxes },
        { name: "Warehouses", href: "/warehouses", icon: FaWarehouse },
        { name: "Operations", href: "/operations", icon: FaExchangeAlt },
        { name: "Invitations", href: "/invitations", icon: FaEnvelope },
        {
            name: "Settings",
            href: "/settings",
            icon: FaCog,
            submenu: [
                { name: "Team & Permissions", href: "/settings/team" }
            ]
        },
    ];

    return (
        <aside className="fixed left-0 top-0 h-screen w-64 bg-white border-r border-slate-200 flex flex-col">
            {/* Header */}
            <div className="p-6 border-b border-slate-200">
                <h1 className="text-2xl font-bold text-blue-600">StockMaster</h1>
            </div>

            {/* Company Selector */}
            <div className="p-4 border-b border-slate-200">
                <CompanySelector />
            </div>

            {/* Navigation */}
            <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
                {menuItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname.startsWith(item.href);
                    return (
                        <div key={item.href}>
                            <Link
                                href={item.href}
                                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive
                                    ? "bg-blue-600 text-white"
                                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-800"
                                    }`}
                            >
                                <Icon className="text-lg" />
                                <span className="font-medium">{item.name}</span>
                            </Link>
                            {item.submenu && (
                                <div className="ml-8 mt-1 space-y-1">
                                    {item.submenu.map((subItem) => (
                                        <Link
                                            key={subItem.href}
                                            href={subItem.href}
                                            className={`block px-4 py-2 rounded-lg text-sm transition-colors ${pathname === subItem.href
                                                ? "bg-blue-50 text-blue-600 font-medium"
                                                : "text-slate-600 hover:bg-slate-50"
                                                }`}
                                        >
                                            {subItem.name}
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </div>
                    );
                })}
            </nav>

            {/* User Section */}
            <div className="p-4 border-t border-slate-200">
                {session?.user && (
                    <div className="flex items-center gap-3 px-2 py-3 mb-2">
                        {session.user.image ? (
                            <Image
                                src={session.user.image}
                                alt={session.user.name || 'User'}
                                width={40}
                                height={40}
                                className="rounded-full object-cover"
                            />
                        ) : (
                            <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-semibold">
                                {(session.user.name || session.user.email || 'U').charAt(0).toUpperCase()}
                            </div>
                        )}
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-slate-800 truncate">
                                {session.user.name || 'User'}
                            </p>
                            <p className="text-xs text-slate-500 truncate">
                                {session.user.email}
                            </p>
                        </div>
                    </div>
                )}
                <button
                    onClick={() => signOut()}
                    className="flex items-center gap-3 px-4 py-2 w-full text-left text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                    <FaSignOutAlt className="text-lg" />
                    <span className="font-medium">Sign Out</span>
                </button>
            </div>
        </aside>
    );
}
