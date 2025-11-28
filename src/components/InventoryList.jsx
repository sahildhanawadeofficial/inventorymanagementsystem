"use client";

import { useState, useEffect } from "react";
import { FaTrash, FaEdit } from "react-icons/fa";

export default function InventoryList({ refreshTrigger }) {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchItems = async () => {
        try {
            const res = await fetch("/api/inventory");
            const data = await res.json();
            if (data.success) {
                setItems(data.data);
            } else {
                setError(data.error);
            }
        } catch (err) {
            setError("Failed to fetch items");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchItems();
    }, [refreshTrigger]);

    const handleDelete = async (id) => {
        if (!confirm("Are you sure you want to delete this item?")) return;

        try {
            const res = await fetch(`/api/inventory/${id}`, {
                method: "DELETE",
            });

            if (res.ok) {
                setItems(items.filter((item) => item._id !== id));
            } else {
                alert("Failed to delete item");
            }
        } catch (err) {
            alert("Error deleting item");
        }
    };

    if (loading) return <div className="text-center py-10">Loading inventory...</div>;
    if (error) return <div className="text-center py-10 text-red-600">{error}</div>;

    return (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-slate-100 text-slate-700 uppercase text-sm font-semibold">
                        <tr>
                            <th className="p-4 border-b">Name</th>
                            <th className="p-4 border-b">Category</th>
                            <th className="p-4 border-b">Quantity</th>
                            <th className="p-4 border-b">Price</th>
                            <th className="p-4 border-b">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="text-slate-600">
                        {items.length === 0 ? (
                            <tr>
                                <td colSpan="5" className="p-8 text-center">No items found. Add one above!</td>
                            </tr>
                        ) : (
                            items.map((item) => (
                                <tr key={item._id} className="hover:bg-slate-50 border-b last:border-b-0">
                                    <td className="p-4 font-medium text-slate-800">
                                        <div>{item.name}</div>
                                        <div className="text-xs text-slate-500">{item.description}</div>
                                    </td>
                                    <td className="p-4">{item.category}</td>
                                    <td className="p-4">
                                        <span className={`px-2 py-1 rounded text-xs font-bold ${item.quantity < 5 ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"
                                            }`}>
                                            {item.quantity}
                                        </span>
                                    </td>
                                    <td className="p-4">${item.price.toFixed(2)}</td>
                                    <td className="p-4">
                                        <button
                                            onClick={() => handleDelete(item._id)}
                                            className="text-red-500 hover:text-red-700 transition"
                                            title="Delete"
                                        >
                                            <FaTrash />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
