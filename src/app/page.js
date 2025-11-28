"use client";

import Link from "next/link";
import { useSession, signIn } from "next-auth/react";

export default function Home() {
  const { data: session, status } = useSession();

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-80px)] text-center">
      <h1 className="text-5xl font-bold mb-6 text-slate-800">
        <span className="text-blue-600">StockMaster</span>: Inventory Management Simplified
      </h1>
      <p className="text-xl text-slate-600 mb-8 max-w-2xl">
        Track your products, manage stock levels, handle receipts & deliveries, and organize your inventory efficiently with our modern dashboard.
      </p>
      <div className="flex gap-4">
        {status === "loading" ? (
          <div className="bg-slate-200 animate-pulse px-8 py-3 rounded-lg text-lg font-semibold">
            Loading...
          </div>
        ) : session ? (
          <Link
            href="/dashboard"
            className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg text-lg font-semibold transition shadow-lg"
          >
            Go to Dashboard
          </Link>
        ) : (
          <button
            onClick={() => signIn("google")}
            className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg text-lg font-semibold transition shadow-lg"
          >
            Sign In with Google
          </button>
        )}
        <Link
          href="/warehouses"
          className="bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 px-8 py-3 rounded-lg text-lg font-semibold transition shadow-sm"
        >
          Learn More
        </Link>
      </div>

      {!session && status !== "loading" && (
        <p className="mt-6 text-sm text-slate-500">
          Sign in to access your inventory management system
        </p>
      )}
    </div>
  );
}
