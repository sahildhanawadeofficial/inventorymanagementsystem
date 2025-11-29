"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';

const CompanyContext = createContext(null);

export function CompanyProvider({ children }) {
    const { data: session } = useSession();
    const [companies, setCompanies] = useState({ owned: [], managed: [] });
    const [activeCompanyId, setActiveCompanyId] = useState(null);
    const [activeCompany, setActiveCompany] = useState(null);
    const [loading, setLoading] = useState(true);

    // Fetch user's companies on mount
    useEffect(() => {
        if (session) {
            fetchCompanies();
        } else {
            setLoading(false);
        }
    }, [session]);

    // Set active company when companies change
    useEffect(() => {
        if (companies.owned.length > 0 || companies.managed.length > 0) {
            // Try to restore from localStorage
            const savedCompanyId = localStorage.getItem('activeCompanyId');
            const allCompanies = [...companies.owned, ...companies.managed];

            if (savedCompanyId) {
                const saved = allCompanies.find(c => c._id === savedCompanyId);
                if (saved) {
                    setActiveCompanyId(savedCompanyId);
                    setActiveCompany(saved);
                    return;
                }
            }

            // Default to first owned company, or first managed
            const defaultCompany = companies.owned[0] || companies.managed[0];
            setActiveCompanyId(defaultCompany._id);
            setActiveCompany(defaultCompany);
            localStorage.setItem('activeCompanyId', defaultCompany._id);
        }
    }, [companies]);

    const fetchCompanies = async () => {
        try {
            const res = await fetch('/api/companies', { cache: 'no-store' });
            const data = await res.json();

            if (data.success) {
                setCompanies(data.data);
            }
        } catch (error) {
            console.error('Failed to fetch companies:', error);
        } finally {
            setLoading(false);
        }
    };

    const switchCompany = (companyId) => {
        const allCompanies = [...companies.owned, ...companies.managed];
        const company = allCompanies.find(c => c._id === companyId);

        if (company) {
            setActiveCompanyId(companyId);
            setActiveCompany(company);
            localStorage.setItem('activeCompanyId', companyId);
        }
    };

    const refreshCompanies = async () => {
        await fetchCompanies();
    };

    const value = {
        companies,
        activeCompanyId,
        activeCompany,
        loading,
        switchCompany,
        refreshCompanies,
        hasCompanies: companies.owned.length > 0 || companies.managed.length > 0
    };

    return (
        <CompanyContext.Provider value={value}>
            {children}
        </CompanyContext.Provider>
    );
}

export function useCompany() {
    const context = useContext(CompanyContext);
    if (!context) {
        throw new Error('useCompany must be used within a CompanyProvider');
    }
    return context;
}
