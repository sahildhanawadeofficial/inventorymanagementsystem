"use client";

import { useCompany } from './CompanyContext';
import { FaBuilding, FaChevronDown, FaCheck, FaPlus } from 'react-icons/fa';
import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function CompanySelector() {
    const { companies, activeCompany, switchCompany } = useCompany();
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);
    const router = useRouter();

    // Close dropdown when clicking outside
    useEffect(() => {
        function handleClickOutside(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        }

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // if (!activeCompany) return null; // Removed to allow creating company when none exist

    const allCompanies = [...companies.owned, ...companies.managed];

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex items-center gap-3 p-3 rounded-lg bg-slate-50 hover:bg-slate-100 transition-colors border border-slate-200"
            >
                <div className={`p-2 rounded-lg ${activeCompany ? 'bg-blue-600' : 'bg-slate-300'}`}>
                    <FaBuilding className="text-white text-sm" />
                </div>
                <div className="flex-1 text-left">
                    <p className="text-sm font-semibold text-slate-800 truncate">
                        {activeCompany ? activeCompany.name : 'Select Company'}
                    </p>
                    <p className="text-xs text-slate-500 capitalize">
                        {activeCompany ? activeCompany.role : 'No company selected'}
                    </p>
                </div>
                <FaChevronDown className={`text-slate-400 text-xs transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            {isOpen && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-lg shadow-lg border border-slate-200 z-50 flex flex-col">
                    <div className="max-h-60 overflow-y-auto py-2">
                        {/* Company List */}
                        {companies.owned.length > 0 && (
                            <>
                                <div className="px-3 py-1 text-xs font-semibold text-slate-500 uppercase">Owned</div>
                                {companies.owned.map((company) => (
                                    <button
                                        key={company._id}
                                        onClick={() => {
                                            switchCompany(company._id);
                                            setIsOpen(false);
                                        }}
                                        className="w-full flex items-center gap-3 px-3 py-2 hover:bg-slate-50 transition-colors"
                                    >
                                        <div className="p-2 bg-blue-600 rounded-lg">
                                            <FaBuilding className="text-white text-xs" />
                                        </div>
                                        <div className="flex-1 text-left">
                                            <p className="text-sm font-medium text-slate-800">{company.name}</p>
                                            <p className="text-xs text-slate-500">{company.industry || 'No industry'}</p>
                                        </div>
                                        {activeCompany?._id === company._id && (
                                            <FaCheck className="text-blue-600 text-sm" />
                                        )}
                                    </button>
                                ))}
                            </>
                        )}

                        {companies.managed.length > 0 && (
                            <>
                                <div className="px-3 py-1 text-xs font-semibold text-slate-500 uppercase mt-2">Managed</div>
                                {companies.managed.map((company) => (
                                    <button
                                        key={company._id}
                                        onClick={() => {
                                            switchCompany(company._id);
                                            setIsOpen(false);
                                        }}
                                        className="w-full flex items-center gap-3 px-3 py-2 hover:bg-slate-50 transition-colors"
                                    >
                                        <div className="p-2 bg-slate-600 rounded-lg">
                                            <FaBuilding className="text-white text-xs" />
                                        </div>
                                        <div className="flex-1 text-left">
                                            <p className="text-sm font-medium text-slate-800">{company.name}</p>
                                            <p className="text-xs text-slate-500">{company.industry || 'No industry'}</p>
                                        </div>
                                        {activeCompany?._id === company._id && (
                                            <FaCheck className="text-blue-600 text-sm" />
                                        )}
                                    </button>
                                ))}
                            </>
                        )}
                    </div>

                    {/* Fixed Create Company Button */}
                    <div className="p-2 border-t border-slate-200 bg-slate-50/50 rounded-b-lg">
                        <button
                            onClick={() => {
                                router.push('/onboarding');
                                setIsOpen(false);
                            }}
                            className="w-full flex items-center gap-3 px-3 py-2 text-blue-600 hover:bg-blue-50 transition-colors font-medium rounded-lg"
                        >
                            <div className="p-2 bg-blue-100 rounded-lg">
                                <FaPlus className="text-blue-600 text-xs" />
                            </div>
                            <span className="text-sm">Create New Company</span>
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
