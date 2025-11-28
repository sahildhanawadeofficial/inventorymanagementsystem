"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FaBox, FaWarehouse, FaExchangeAlt, FaChartLine, FaCog, FaSignOutAlt } from "react-icons/fa";
import { signOut } from "next-auth/react";

export default function Sidebar() {
    const pathname = usePathname();

    const navItems = [
        { name: "Dashboard", href: "/dashboard", icon: FaChartLine },
        { name: "Operations", href: "/operations", icon: FaExchangeAlt },
        { name: "Products", href: "/products", icon: FaBox },
        { name: "Warehouses", href: "/warehouses", icon: FaWarehouse },
        { name: "Settings", href: "/settings", icon: FaCog },
    ];

    return (
        <div className="w-64 bg-slate-900 text-white h-screen fixed left-0 top-0 flex flex-col">
            <div className="p-6 border-b border-slate-800">
                <h1 className="text-2xl font-bold tracking-wider">StockMaster</h1>
            </div>

            <nav className="flex-1 p-4 space-y-2">
                {navItems.map((item) => {
                    const isActive = pathname.startsWith(item.href);
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive
                                    ? "bg-blue-600 text-white"
                                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                                }`}
                        >
                            <item.icon className="text-lg" />
                            <span className="font-medium">{item.name}</span>
                        </Link>
                    );
                })}
            </nav>

            <div className="p-4 border-t border-slate-800">
                <button
                    onClick={() => signOut()}
                    className="flex items-center gap-3 px-4 py-3 w-full text-left text-red-400 hover:bg-slate-800 hover:text-red-300 rounded-lg transition-colors"
                >
                    <FaSignOutAlt className="text-lg" />
                    <span className="font-medium">Sign Out</span>
                </button>
            </div>
        </div>
    );
}
