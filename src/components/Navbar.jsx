"use client";

import Link from "next/link";
import { signIn, signOut, useSession } from "next-auth/react";

export default function Navbar() {
    const { data: session } = useSession();

    return (
        <nav className="bg-slate-900 text-white p-4 shadow-md">
            <div className="container mx-auto flex justify-between items-center">
                <Link href="/" className="text-xl font-bold tracking-wider">
                    InventorySys
                </Link>

                <div className="flex items-center gap-4">
                    {session ? (
                        <>
                            <Link href="/dashboard" className="hover:text-slate-300 transition">
                                Dashboard
                            </Link>
                            <div className="flex items-center gap-2">
                                {session.user?.image && (
                                    <img
                                        src={session.user.image}
                                        alt={session.user.name}
                                        className="w-8 h-8 rounded-full border border-slate-600"
                                    />
                                )}
                                <span className="hidden md:block text-sm text-slate-300">
                                    {session.user?.name}
                                </span>
                                <button
                                    onClick={() => signOut()}
                                    className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm transition"
                                >
                                    Sign Out
                                </button>
                            </div>
                        </>
                    ) : (
                        <button
                            onClick={() => signIn("google")}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded transition"
                        >
                            Sign In
                        </button>
                    )}
                </div>
            </div>
        </nav>
    );
}
