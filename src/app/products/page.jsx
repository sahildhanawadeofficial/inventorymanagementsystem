"use client";

import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { FaPlus, FaSearch, FaEdit, FaTrash } from "react-icons/fa";
import ProductForm from "@/components/ProductForm";
import { useCompany } from "@/components/CompanyContext";
import PermissionGuard, { usePermission } from "@/components/PermissionGuard";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";

export default function ProductsPage() {
    const { activeCompanyId } = useCompany();
    const searchParams = useSearchParams();
    const [showForm, setShowForm] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
    const canWrite = usePermission('products', 'write');
    const canDelete = usePermission('products', 'delete');

    // Fetch function for infinite scroll
    const fetchProducts = useCallback(async (page, limit) => {
        if (!activeCompanyId) {
            return { success: false, data: [] };
        }

        const skip = (page - 1) * limit;
        const res = await fetch(`/api/products?limit=${limit}&skip=${skip}`, {
            headers: { 'x-company-id': activeCompanyId },
            cache: 'no-store'
        });

        return await res.json();
    }, [activeCompanyId]);

    // Use infinite scroll hook
    const { data: products, loading, hasMore, lastElementRef, reset } = useInfiniteScroll(
        fetchProducts,
        parseInt(process.env.NEXT_PUBLIC_FETCH_LIMIT) || 20,
        [activeCompanyId]
    );

    // Check for action query param
    useEffect(() => {
        if (searchParams.get('action') === 'new' && canWrite) {
            setShowForm(true);
        }
    }, [searchParams, canWrite]);

    const handleSave = () => {
        setShowForm(false);
        setEditingProduct(null);
        reset(); // Reload data
    };

    const handleEdit = (product) => {
        setEditingProduct(product);
        setShowForm(true);
    };

    const handleDelete = async (id) => {
        if (!confirm("Are you sure you want to delete this product?")) return;

        try {
            const res = await fetch(`/api/products/${id}`, {
                method: "DELETE",
                headers: { 'x-company-id': activeCompanyId }
            });

            if (res.ok) {
                reset(); // Reload data
            }
        } catch (error) {
            console.error("Failed to delete product", error);
        }
    };

    const filteredProducts = products.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.sku.toLowerCase().includes(searchTerm.toLowerCase())
    );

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
                <h1 className="text-3xl font-bold text-slate-800">Products</h1>
                <PermissionGuard module="products" action="write">
                    <button
                        onClick={() => { setEditingProduct(null); setShowForm(true); }}
                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors shadow-sm"
                    >
                        <FaPlus /> New Product
                    </button>
                </PermissionGuard>
            </div>

            {showForm && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="w-full max-w-2xl">
                        <ProductForm
                            product={editingProduct}
                            onSave={handleSave}
                            onCancel={() => setShowForm(false)}
                        />
                    </div>
                </div>
            )}

            <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="p-4 border-b border-slate-100">
                    <div className="relative max-w-md">
                        <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search products..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 text-slate-600 text-xs uppercase font-semibold">
                            <tr>
                                <th className="p-4">SKU</th>
                                <th className="p-4">Name</th>
                                <th className="p-4">Category</th>
                                <th className="p-4">Price</th>
                                <th className="p-4">Stock</th>
                                <th className="p-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading && products.length === 0 ? (
                                <tr><td colSpan="6" className="p-8 text-center text-slate-500">Loading products...</td></tr>
                            ) : filteredProducts.length === 0 ? (
                                <tr><td colSpan="6" className="p-8 text-center text-slate-500">No products found.</td></tr>
                            ) : (
                                <>
                                    {filteredProducts.map((product, index) => (
                                        <tr
                                            key={product._id}
                                            ref={index === filteredProducts.length - 1 ? lastElementRef : null}
                                            className="hover:bg-slate-50 transition-colors"
                                        >
                                            <td className="p-4 font-mono text-sm text-slate-500">{product.sku}</td>
                                            <td className="p-4 font-medium text-slate-800">{product.name}</td>
                                            <td className="p-4 text-slate-600">
                                                <span className="px-2 py-1 bg-slate-100 rounded text-xs">{product.category}</span>
                                            </td>
                                            <td className="p-4 text-slate-600">${product.price.toFixed(2)}</td>
                                            <td className="p-4">
                                                <span className={`font-medium ${product.quantity <= product.minStockLevel ? 'text-red-600' : 'text-green-600'}`}>
                                                    {product.quantity} {product.unitOfMeasure}
                                                </span>
                                            </td>
                                            <td className="p-4 text-right space-x-2">
                                                {canWrite && (
                                                    <button
                                                        onClick={() => handleEdit(product)}
                                                        className="text-blue-600 hover:text-blue-800 p-1"
                                                    >
                                                        <FaEdit />
                                                    </button>
                                                )}
                                                {canDelete && (
                                                    <button
                                                        onClick={() => handleDelete(product._id)}
                                                        className="text-red-500 hover:text-red-700 p-1"
                                                    >
                                                        <FaTrash />
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                    {loading && (
                                        <tr>
                                            <td colSpan="6" className="p-4 text-center text-slate-500">
                                                Loading more products...
                                            </td>
                                        </tr>
                                    )}
                                </>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
