"use client";

import Link from "next/link";
import { useSession, signIn } from "next-auth/react";
import { useCompany } from "@/components/CompanyContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function Home() {
  const { data: session, status } = useSession();
  const { companies, loading: companyLoading, hasCompanies } = useCompany();
  const router = useRouter();

  // Redirect logic for authenticated users
  useEffect(() => {
    if (status === "authenticated" && !companyLoading) {
      if (!hasCompanies) {
        // No companies - go to onboarding
        router.push('/onboarding');
      } else {
        // Has companies - go to companies selector
        router.push('/companies');
      }
    }
  }, [status, companyLoading, hasCompanies, router]);

  // Show loading while checking
  if (status === "loading" || (status === "authenticated" && companyLoading)) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-80px)]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Only show landing page for non-authenticated users
  if (status !== "authenticated") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-80px)] text-center">
        <h1 className="text-5xl font-bold mb-6 text-slate-800">
          <span className="text-blue-600">StockMaster</span>: Inventory Management Simplified
        </h1>
        <p className="text-xl text-slate-600 mb-8 max-w-2xl">
          Track your products, manage stock levels, handle receipts & deliveries, and organize your inventory efficiently with our modern dashboard.
        </p>
        <div className="flex gap-4">
          <button
            onClick={() => signIn("google")}
            className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg text-lg font-semibold transition shadow-lg"
          >
            Sign In with Google
          </button>
          <Link
            href="/warehouses"
            className="bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 px-8 py-3 rounded-lg text-lg font-semibold transition shadow-sm"
          >
            Learn More
          </Link>
        </div>

        <p className="mt-6 text-sm text-slate-500">
          Sign in to access your inventory management system
        </p>
      </div>
    );
  }

  // Return null while redirecting
  return null;
}
