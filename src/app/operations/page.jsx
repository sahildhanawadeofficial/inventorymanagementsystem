"use client";

import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { FaPlus, FaFilter, FaTruckLoading, FaShippingFast, FaExchangeAlt, FaEdit } from "react-icons/fa";
import OperationForm from "@/components/OperationForm";
import OperationDetail from "@/components/OperationDetail";
import { useCompany } from "@/components/CompanyContext";
import PermissionGuard from "@/components/PermissionGuard";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";

export default function OperationsPage() {
    const { activeCompanyId } = useCompany();
    const searchParams = useSearchParams();
    const [filterType, setFilterType] = useState("");
    const [filterStatus, setFilterStatus] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [selectedOperation, setSelectedOperation] = useState(null);
    const [initialOperationType, setInitialOperationType] = useState(null);

    // Fetch function for infinite scroll
    const fetchOperations = useCallback(async (page, limit) => {
        if (!activeCompanyId) {
            return { success: false, data: [] };
        }

        const skip = (page - 1) * limit;
        const params = new URLSearchParams({ limit, skip });
        if (filterType) params.append("type", filterType);
        if (filterStatus) params.append("status", filterStatus);

        const res = await fetch(`/api/operations?${params}`, {
            headers: { 'x-company-id': activeCompanyId },
            cache: 'no-store'
        });

        return await res.json();
    }, [activeCompanyId, filterType, filterStatus]);

    // Use infinite scroll hook
    const { data: operations, loading, hasMore, lastElementRef, reset } = useInfiniteScroll(
        fetchOperations,
        parseInt(process.env.NEXT_PUBLIC_FETCH_LIMIT) || 20,
        [activeCompanyId, filterType, filterStatus]
    );

    // Check for action query param
    useEffect(() => {
        if (searchParams.get('action') === 'new') {
            const type = searchParams.get('type');
            if (type) {
                setInitialOperationType(type);
            }
            setShowForm(true);
        }
    }, [searchParams]);

    const handleSave = () => {
        setShowForm(false);
        reset(); // Reload data
    };

    const handleOperationClick = (operation) => {
        setSelectedOperation(operation._id);
    };

    const handleDetailClose = () => {
        setSelectedOperation(null);
        reset(); // Refresh data to show any updates
    };

    const getIcon = (type) => {
        switch (type) {
            case "receipt": return FaTruckLoading;
            case "delivery": return FaShippingFast;
            case "internal": return FaExchangeAlt;
            default: return FaEdit;
        }
    };

    const getTypeColor = (type) => {
        switch (type) {
            case "receipt": return "bg-blue-100 text-blue-700";
            case "delivery": return "bg-emerald-100 text-emerald-700";
            case "internal": return "bg-purple-100 text-purple-700";
            default: return "bg-amber-100 text-amber-700";
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case "done": return "bg-green-100 text-green-700";
            case "draft": return "bg-slate-100 text-slate-600";
            case "ready": return "bg-blue-100 text-blue-700";
            case "canceled": return "bg-red-100 text-red-700";
            default: return "bg-amber-100 text-amber-700";
        }
    };

    if (!activeCompanyId) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <p className="text-slate-500">Please select a company first</p>
            </div>
        );
    }

    return (
        <div>
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-slate-800">Operations</h1>
                <PermissionGuard module="operations" action="write">
                    <button
                        onClick={() => setShowForm(true)}
                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors shadow-sm"
                    >
                        <FaPlus /> New Operation
                    </button>
                </PermissionGuard>
            </div>

            {showForm && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="w-full max-w-2xl">
                        <OperationForm
                            onSave={handleSave}
                            onCancel={() => setShowForm(false)}
                            initialType={initialOperationType}
                        />
                    </div>
                </div>
            )}

            {selectedOperation && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <OperationDetail
                        operationId={selectedOperation}
                        onClose={handleDetailClose}
                        onUpdate={() => reset()}
                    />
                </div>
            )}

            <div className="bg-white rounded-xl shadow-sm border border-slate-100 mb-6 p-4">
                <div className="flex items-center gap-4">
                    <FaFilter className="text-slate-400" />
                    <div className="flex gap-4 flex-1">
                        <select
                            value={filterType}
                            onChange={(e) => setFilterType(e.target.value)}
                            className="px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                        >
                            <option value="">All Types</option>
                            <option value="receipt">Receipts</option>
                            <option value="delivery">Deliveries</option>
                            <option value="internal">Internal Transfers</option>
                            <option value="adjustment">Adjustments</option>
                        </select>
                        <select
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                            className="px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                        >
                            <option value="">All Statuses</option>
                            <option value="draft">Draft</option>
                            <option value="waiting">Waiting</option>
                            <option value="ready">Ready</option>
                            <option value="done">Done</option>
                            <option value="canceled">Canceled</option>
                        </select>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
                {loading && operations.length === 0 ? (
                    <div className="text-center py-10 text-slate-500">Loading operations...</div>
                ) : operations.length === 0 ? (
                    <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-12 text-center">
                        <p className="text-slate-500 mb-4">No operations found.</p>
                        <p className="text-sm text-slate-400">Create your first operation to get started.</p>
                    </div>
                ) : (
                    <>
                        {operations.map((op, index) => {
                            const Icon = getIcon(op.type);
                            return (
                                <div
                                    key={op._id}
                                    ref={index === operations.length - 1 ? lastElementRef : null}
                                    onClick={() => handleOperationClick(op)}
                                    className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 hover:shadow-md transition-shadow cursor-pointer"
                                >
                                    <div className="flex items-start justify-between">
                                        <div className="flex items-start gap-4 flex-1">
                                            <div className={`p-3 rounded-lg ${getTypeColor(op.type)} bg-opacity-20`}>
                                                <Icon className="text-xl" />
                                            </div>
                                            <div className="flex-1">
                                                <div className="flex items-center gap-3 mb-2">
                                                    <h3 className="font-bold text-slate-800">{op.reference}</h3>
                                                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${getTypeColor(op.type)}`}>
                                                        {op.type}
                                                    </span>
                                                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${getStatusColor(op.status)}`}>
                                                        {op.status}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-4 text-sm text-slate-600">
                                                    <span>From: <span className="font-medium">{op.sourceLocationId?.name || "N/A"}</span></span>
                                                    <span>→</span>
                                                    <span>To: <span className="font-medium">{op.destLocationId?.name || "N/A"}</span></span>
                                                </div>
                                                {op.partnerName && (
                                                    <p className="text-sm text-slate-500 mt-1">Partner: {op.partnerName}</p>
                                                )}
                                            </div>
                                        </div>
                                        <button className="text-blue-600 hover:text-blue-800 font-medium text-sm">
                                            View Details →
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                        {loading && (
                            <div className="p-4 text-center text-slate-500">
                                Loading more operations...
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
