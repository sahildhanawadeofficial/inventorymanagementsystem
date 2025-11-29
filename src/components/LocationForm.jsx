"use client";

import { useState } from "react";
import { FaSave, FaTimes } from "react-icons/fa";
import { useCompany } from "@/components/CompanyContext";

export default function LocationForm({ warehouseId, onSave, onCancel }) {
    const { activeCompanyId } = useCompany();
    const [formData, setFormData] = useState({
        name: "",
        type: "internal",
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const res = await fetch("/api/locations", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-company-id": activeCompanyId
                },
                body: JSON.stringify({ ...formData, warehouseId }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || "Failed to create location");
            }

            onSave(data.data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-white p-6 rounded-xl shadow-lg border border-slate-100">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-slate-800">New Location</h2>
                <button onClick={onCancel} className="text-slate-400 hover:text-slate-600">
                    <FaTimes />
                </button>
            </div>

            {error && (
                <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm">
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Name</label>
                    <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        required
                        placeholder="e.g. Rack A, Shelf 1"
                        className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Type</label>
                    <select
                        value={formData.type}
                        onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                        className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    >
                        <option value="internal">Internal</option>
                        <option value="customer">Customer</option>
                        <option value="supplier">Supplier</option>
                        <option value="inventory_loss">Inventory Loss</option>
                        <option value="production">Production</option>
                    </select>
                </div>

                <div className="pt-4 flex justify-end gap-3">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={loading}
                        className="flex items-center gap-2 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
                    >
                        <FaSave />
                        {loading ? "Saving..." : "Save Location"}
                    </button>
                </div>
            </form>
        </div>
    );
}
