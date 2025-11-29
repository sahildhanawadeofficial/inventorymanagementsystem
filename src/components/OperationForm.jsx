"use client";

import { useState, useEffect } from "react";
import { FaSave, FaTimes, FaPlus, FaTrash } from "react-icons/fa";
import { useCompany } from "@/components/CompanyContext";

export default function OperationForm({ onSave, onCancel, initialType }) {
    const { activeCompanyId } = useCompany();
    const [locations, setLocations] = useState([]);
    const [products, setProducts] = useState([]);
    const [formData, setFormData] = useState({
        type: initialType || "receipt",
        sourceLocationId: "",
        destLocationId: "",
        partnerName: "",
    });
    const [moves, setMoves] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (activeCompanyId) {
            fetchLocations();
            fetchProducts();
        }
    }, [activeCompanyId]);

    const fetchLocations = async () => {
        try {
            const res = await fetch("/api/locations", {
                headers: { 'x-company-id': activeCompanyId }
            });
            const data = await res.json();
            if (data.success) {
                setLocations(data.data);
            }
        } catch (error) {
            console.error("Failed to fetch locations", error);
        }
    };

    const fetchProducts = async () => {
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

    const handleAddProduct = () => {
        setMoves([...moves, { productId: "", quantity: 0 }]);
    };

    const handleRemoveProduct = (index) => {
        setMoves(moves.filter((_, i) => i !== index));
    };

    const handleProductChange = (index, field, value) => {
        const updatedMoves = [...moves];
        updatedMoves[index][field] = field === "quantity" ? Number(value) : value;
        setMoves(updatedMoves);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        // Validate that all products have valid data
        const validMoves = moves.filter(m => m.productId && m.quantity > 0);

        if (validMoves.length === 0) {
            setError("Please add at least one product with a valid quantity");
            setLoading(false);
            return;
        }

        try {
            const res = await fetch("/api/operations", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-company-id": activeCompanyId
                },
                body: JSON.stringify({
                    ...formData,
                    moves: validMoves,
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || "Failed to create operation");
            }

            onSave(data.data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const getLocationsByType = (type) => {
        return locations.filter(loc => {
            if (formData.type === "receipt") {
                return type === "source" ? loc.type === "supplier" : loc.type === "internal";
            } else if (formData.type === "delivery") {
                return type === "source" ? loc.type === "internal" : loc.type === "customer";
            } else if (formData.type === "adjustment") {
                return type === "source" ? loc.type === "inventory_loss" : loc.type === "internal";
            } else {
                return loc.type === "internal";
            }
        });
    };

    return (
        <div className="bg-white p-6 rounded-xl shadow-lg border border-slate-100 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-slate-800">New Operation</h2>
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
                    <label className="block text-sm font-medium text-slate-700 mb-1">Operation Type</label>
                    <select
                        value={formData.type}
                        onChange={(e) => setFormData({ ...formData, type: e.target.value, sourceLocationId: "", destLocationId: "" })}
                        className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    >
                        <option value="receipt">Receipt (Incoming Stock)</option>
                        <option value="delivery">Delivery (Outgoing Stock)</option>
                        <option value="internal">Internal Transfer</option>
                        <option value="adjustment">Inventory Adjustment</option>
                    </select>
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                        {formData.type === "receipt" ? "Supplier" : formData.type === "delivery" ? "Customer" : "Partner"} Name (Optional)
                    </label>
                    <input
                        type="text"
                        value={formData.partnerName}
                        onChange={(e) => setFormData({ ...formData, partnerName: e.target.value })}
                        placeholder="e.g., Acme Corp"
                        className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">From Location</label>
                        <select
                            value={formData.sourceLocationId}
                            onChange={(e) => setFormData({ ...formData, sourceLocationId: e.target.value })}
                            required
                            className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                        >
                            <option value="">Select source</option>
                            {getLocationsByType("source").map((loc) => (
                                <option key={loc._id} value={loc._id}>
                                    {loc.warehouseId?.name} - {loc.name}
                                </option>
                            ))}
                        </select>
                        {getLocationsByType("source").length === 0 && (
                            <p className="text-xs text-amber-600 mt-1">
                                No {formData.type === "receipt" ? "supplier" : formData.type === "delivery" ? "internal" : formData.type === "adjustment" ? "inventory_loss" : "internal"} locations available. Create one in Warehouses page.
                            </p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">To Location</label>
                        <select
                            value={formData.destLocationId}
                            onChange={(e) => setFormData({ ...formData, destLocationId: e.target.value })}
                            required
                            className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                        >
                            <option value="">Select destination</option>
                            {getLocationsByType("dest").map((loc) => (
                                <option key={loc._id} value={loc._id}>
                                    {loc.warehouseId?.name} - {loc.name}
                                </option>
                            ))}
                        </select>
                        {getLocationsByType("dest").length === 0 && (
                            <p className="text-xs text-amber-600 mt-1">
                                No {formData.type === "receipt" ? "internal" : formData.type === "delivery" ? "customer" : "internal"} locations available. Create one in Warehouses page.
                            </p>
                        )}
                    </div>
                </div>

                <div className="border-t border-slate-200 pt-4">
                    <div className="flex justify-between items-center mb-3">
                        <label className="block text-sm font-medium text-slate-700">Products</label>
                        <button
                            type="button"
                            onClick={handleAddProduct}
                            className="text-sm text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1"
                        >
                            <FaPlus /> Add Product
                        </button>
                    </div>

                    {moves.length === 0 ? (
                        <p className="text-sm text-slate-400 text-center py-6 bg-slate-50 rounded-lg border border-dashed border-slate-200">
                            No products added yet. Click "Add Product" to begin.
                        </p>
                    ) : (
                        <div className="space-y-3">
                            {moves.map((move, index) => (
                                <div key={index} className="grid grid-cols-12 gap-2 items-end">
                                    <div className="col-span-7">
                                        <select
                                            value={move.productId}
                                            onChange={(e) => handleProductChange(index, "productId", e.target.value)}
                                            className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                        >
                                            <option value="">Select product</option>
                                            {products.map((p) => (
                                                <option key={p._id} value={p._id}>
                                                    {p.name} ({p.sku})
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="col-span-4">
                                        <input
                                            type="number"
                                            placeholder="Quantity"
                                            value={move.quantity || ""}
                                            onChange={(e) => handleProductChange(index, "quantity", e.target.value)}
                                            min="1"
                                            className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                        />
                                    </div>
                                    <div className="col-span-1">
                                        <button
                                            type="button"
                                            onClick={() => handleRemoveProduct(index)}
                                            className="w-full p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                        >
                                            <FaTrash />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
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
                        {loading ? "Creating..." : "Create & Add Products"}
                    </button>
                </div>
            </form>
        </div>
    );
}
