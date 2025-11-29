"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCompany } from '@/components/CompanyContext';
import { FaBuilding, FaPlus, FaUsers, FaCrown } from 'react-icons/fa';

export default function CompaniesPage() {
    const router = useRouter();
    const { companies, loading, switchCompany } = useCompany();
    const [activeTab, setActiveTab] = useState('owned');

    const handleCompanyClick = (companyId) => {
        switchCompany(companyId);
        router.push('/dashboard');
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <p className="text-slate-500">Loading companies...</p>
            </div>
        );
    }

    const displayCompanies = activeTab === 'owned' ? companies.owned : companies.managed;

    return (
        <div className="max-w-6xl mx-auto">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800">Your Companies</h1>
                    <p className="text-slate-600 mt-1">Select a company to access your inventory</p>
                </div>
                <button
                    onClick={() => router.push('/onboarding')}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
                >
                    <FaPlus /> Create New Company
                </button>
            </div>

            <div className="flex gap-4 mb-6 border-b border-slate-200">
                <button
                    onClick={() => setActiveTab('owned')}
                    className={`px-4 py-2 font-medium transition-colors ${activeTab === 'owned'
                            ? 'text-blue-600 border-b-2 border-blue-600'
                            : 'text-slate-600 hover:text-slate-800'
                        }`}
                >
                    Owned Companies ({companies.owned.length})
                </button>
                <button
                    onClick={() => setActiveTab('managed')}
                    className={`px-4 py-2 font-medium transition-colors ${activeTab === 'managed'
                            ? 'text-blue-600 border-b-2 border-blue-600'
                            : 'text-slate-600 hover:text-slate-800'
                        }`}
                >
                    Managed Companies ({companies.managed.length})
                </button>
            </div>

            {displayCompanies.length === 0 ? (
                <div className="text-center py-16 bg-slate-50 rounded-xl border border-dashed border-slate-300">
                    <FaBuilding className="text-slate-300 text-5xl mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-slate-800 mb-2">
                        {activeTab === 'owned' ? 'No companies yet' : 'No managed companies'}
                    </h3>
                    <p className="text-slate-600 mb-6">
                        {activeTab === 'owned'
                            ? 'Create your first company to get started'
                            : 'You haven\'t been invited to manage any companies yet'}
                    </p>
                    {activeTab === 'owned' && (
                        <button
                            onClick={() => router.push('/onboarding')}
                            className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
                        >
                            <FaPlus /> Create Company
                        </button>
                    )}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {displayCompanies.map((company) => (
                        <button
                            key={company._id}
                            onClick={() => handleCompanyClick(company._id)}
                            className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:shadow-md hover:border-blue-300 transition-all text-left group"
                        >
                            <div className="flex items-start justify-between mb-4">
                                <div className="p-3 bg-blue-50 rounded-lg group-hover:bg-blue-100 transition-colors">
                                    <FaBuilding className="text-blue-600 text-2xl" />
                                </div>
                                {company.role === 'owner' && (
                                    <div className="flex items-center gap-1 px-2 py-1 bg-amber-50 text-amber-700 text-xs font-medium rounded">
                                        <FaCrown /> Owner
                                    </div>
                                )}
                            </div>

                            <h3 className="text-lg font-bold text-slate-800 mb-1 group-hover:text-blue-600 transition-colors">
                                {company.name}
                            </h3>

                            <p className="text-sm text-slate-600 mb-3">
                                {company.industry || 'No industry specified'}
                            </p>

                            <div className="flex items-center gap-4 text-xs text-slate-500">
                                <div className="flex items-center gap-1">
                                    <FaUsers />
                                    <span>Team access</span>
                                </div>
                            </div>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
