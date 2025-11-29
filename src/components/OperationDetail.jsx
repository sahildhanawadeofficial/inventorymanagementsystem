"use client";

import { useState, useEffect } from "react";
import { FaTimes, FaPlus, FaTrash, FaCheck } from "react-icons/fa";
import { toast } from 'react-toastify';
import ConfirmModal from './ConfirmModal';
import { useCompany } from "@/components/CompanyContext";

export default function OperationDetail({ operationId, onClose, onUpdate }) {
    const { activeCompanyId } = useCompany();
    const [operation, setOperation] = useState(null);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAddProduct, setShowAddProduct] = useState(false);
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [newMove, setNewMove] = useState({ productId: "", quantity: 0 });

    const [error, setError] = useState(null);

    useEffect(() => {
        fetchOperation();
        fetchProducts();
    }, [operationId]);

    const fetchOperation = async () => {
        if (!activeCompanyId) return;
        try {
            const res = await fetch(`/api/operations/${operationId}`, {
                headers: { 'x-company-id': activeCompanyId }
            });
            const data = await res.json();
            if (data.success) {
                setOperation(data.data);
            } else {
                setError(data.error || "Failed to load operation");
            }
        } catch (error) {
            console.error("Failed to fetch operation", error);
            setError("Network error");
        } finally {
            setLoading(false);
        }
    };

    const fetchProducts = async () => {
        if (!activeCompanyId) return;
        try {
            const res = await fetch("/api/products", {
                headers: { 'x-company-id': activeCompanyId }
            });
            const data = await res.json();
            if (data.success) {
                setProducts(data.data);
            }
        } catch (error) {
            console.error("Failed to fetch products", error);
        }
    };

    const handleAddProduct = async () => {
        if (!newMove.productId || newMove.quantity <= 0) {
            alert("Please select a product and enter a valid quantity");
            return;
        }

        try {
            // Add the move to the operation
            const res = await fetch("/api/operations", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-company-id": activeCompanyId
                },
                body: JSON.stringify({
                    ...operation,
                    moves: [...(operation.moves || []), newMove],
                    _id: undefined, // Remove _id to avoid conflicts
                }),
            });

            if (res.ok) {
                setNewMove({ productId: "", quantity: 0 });
                setShowAddProduct(false);
                fetchOperation();
            }
        } catch (error) {
            console.error("Failed to add product", error);
        }
    };

    const handleValidate = () => {
        setShowConfirmModal(true);
    };

    const performValidation = async () => {
        try {
            const res = await fetch(`/api/operations/${operationId}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "x-company-id": activeCompanyId
                },
                body: JSON.stringify({ status: "done" }),
            });

            const data = await res.json();

            if (res.ok) {
                toast.success("Operation validated successfully! Stock levels updated.", {
                    position: "top-right",
                    autoClose: 3000,
                });
                fetchOperation();
                if (onUpdate) onUpdate();
            } else {
                toast.error(data.error || "Failed to validate operation", {
                    position: "top-right",
                    autoClose: 5000,
                });
            }
        } catch (error) {
            console.error("Failed to validate operation", error);
            toast.error("Network error: Failed to validate operation", {
                position: "top-right",
                autoClose: 5000,
            });
        }
    };

    if (loading) {
        return (
            <div className="bg-white p-6 rounded-xl shadow-lg border border-slate-100">
                <p className="text-center text-slate-500">Loading...</p>
            </div>
        );
    }

    if (error || !operation) {
        return (
            <div className="bg-white p-6 rounded-xl shadow-lg border border-slate-100">
                <div className="flex justify-between items-start mb-4">
                    <h3 className="text-red-600 font-bold">Error</h3>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
                        <FaTimes />
                    </button>
                </div>
                <p className="text-slate-600">{error || "Operation not found"}</p>
            </div>
        );
    }

    return (
        <div className="bg-white p-6 rounded-xl shadow-lg border border-slate-100 max-h-[90vh] overflow-y-auto max-w-4xl">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-xl font-bold text-slate-800">{operation.reference}</h2>
                    <p className="text-sm text-slate-500">
                        {operation.type} • {operation.status}
                    </p>
                </div>
                <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
                    <FaTimes />
                </button>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6 p-4 bg-slate-50 rounded-lg">
                <div>
                    <p className="text-xs text-slate-500 mb-1">From</p>
                    <p className="font-medium text-slate-800">{operation.sourceLocationId?.name}</p>
                </div>
                <div>
                    <p className="text-xs text-slate-500 mb-1">To</p>
                    <p className="font-medium text-slate-800">{operation.destLocationId?.name}</p>
                </div>
                {operation.partnerName && (
                    <div className="col-span-2">
                        <p className="text-xs text-slate-500 mb-1">Partner</p>
                        <p className="font-medium text-slate-800">{operation.partnerName}</p>
                    </div>
                )}
            </div>

            <div className="mb-6">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-slate-800">Products</h3>
                    {operation.status === "draft" && (
                        <button
                            onClick={() => setShowAddProduct(!showAddProduct)}
                            className="text-sm text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1"
                        >
                            <FaPlus /> Add Product
                        </button>
                    )}
                </div>

                {showAddProduct && (
                    <div className="mb-4 p-4 bg-blue-50 rounded-lg border border-blue-100">
                        <div className="grid grid-cols-2 gap-4">
                            <select
                                value={newMove.productId}
                                onChange={(e) => setNewMove({ ...newMove, productId: e.target.value })}
                                className="p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                            >
                                <option value="">Select product</option>
                                {products.map((p) => (
                                    <option key={p._id} value={p._id}>
                                        {p.name} ({p.sku})
                                    </option>
                                ))}
                            </select>
                            <input
                                type="number"
                                placeholder="Quantity"
                                value={newMove.quantity}
                                onChange={(e) => setNewMove({ ...newMove, quantity: Number(e.target.value) })}
                                min="1"
                                className="p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                            />
                        </div>
                        <div className="flex justify-end gap-2 mt-3">
                            <button
                                onClick={() => setShowAddProduct(false)}
                                className="px-3 py-1 text-sm text-slate-600 hover:bg-white rounded transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleAddProduct}
                                className="px-3 py-1 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors"
                            >
                                Add
                            </button>
                        </div>
                    </div>
                )}

                <div className="space-y-2">
                    {operation.moves?.length > 0 ? (
                        operation.moves.map((move, idx) => (
                            <div key={idx} className="flex justify-between items-center p-3 bg-slate-50 rounded-lg border border-slate-200">
                                <div>
                                    <p className="font-medium text-slate-800">{move.productId?.name || "Unknown Product"}</p>
                                    <p className="text-sm text-slate-500">SKU: {move.productId?.sku || "N/A"}</p>
                                </div>
                                <div className="text-right">
                                    <p className="font-bold text-slate-800">{move.quantity} {move.productId?.unitOfMeasure || "units"}</p>
                                    <p className="text-xs text-slate-500">{move.status}</p>
                                </div>
                            </div>
                        ))
                    ) : (
                        <p className="text-center text-slate-400 py-8">No products added yet</p>
                    )}
                </div>
            </div>

            {operation.status === "draft" && operation.moves?.length > 0 && (
                <div className="pt-4 border-t border-slate-100">
                    <button
                        onClick={handleValidate}
                        className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors"
                    >
                        <FaCheck /> Validate Operation
                    </button>
                    <p className="text-xs text-slate-500 text-center mt-2">
                        This will update stock levels and mark the operation as complete
                    </p>
                </div>
            )}

            <ConfirmModal
                isOpen={showConfirmModal}
                onClose={() => setShowConfirmModal(false)}
                onConfirm={performValidation}
                title="Validate Operation"
                message="Are you sure you want to validate this operation? This will update stock levels and mark the operation as complete."
                confirmText="Validate"
                cancelText="Cancel"
            />
        </div>
    );
}
