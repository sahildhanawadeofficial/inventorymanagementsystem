"use client";

import { useState, useEffect } from "react";
import { FaPlus, FaWarehouse, FaMapMarkerAlt } from "react-icons/fa";
import WarehouseForm from "@/components/WarehouseForm";
import LocationForm from "@/components/LocationForm";

export default function WarehousesPage() {
    const [warehouses, setWarehouses] = useState([]);
    const [locations, setLocations] = useState({});
    const [loading, setLoading] = useState(true);
    const [showWarehouseForm, setShowWarehouseForm] = useState(false);
    const [showLocationForm, setShowLocationForm] = useState(null); // warehouseId or null

    const fetchWarehouses = async () => {
        try {
            const res = await fetch("/api/warehouses");
            const data = await res.json();
            if (data.success) {
                setWarehouses(data.data);
                // Fetch locations for each warehouse
                data.data.forEach(wh => fetchLocations(wh._id));
            }
        } catch (error) {
            console.error("Failed to fetch warehouses", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchLocations = async (warehouseId) => {
        try {
            const res = await fetch(`/api/locations?warehouseId=${warehouseId}`);
            const data = await res.json();
            if (data.success) {
                setLocations(prev => ({ ...prev, [warehouseId]: data.data }));
            }
        } catch (error) {
            console.error("Failed to fetch locations", error);
        }
    };

    useEffect(() => {
        fetchWarehouses();
    }, []);

    const handleWarehouseSaved = () => {
        setShowWarehouseForm(false);
        fetchWarehouses();
    };

    const handleLocationSaved = (warehouseId) => {
        setShowLocationForm(null);
        fetchLocations(warehouseId);
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-slate-800">Warehouses & Locations</h1>
                <button
                    onClick={() => setShowWarehouseForm(true)}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors shadow-sm"
                >
                    <FaPlus /> New Warehouse
                </button>
            </div>

            {showWarehouseForm && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="w-full max-w-md">
                        <WarehouseForm onSave={handleWarehouseSaved} onCancel={() => setShowWarehouseForm(false)} />
                    </div>
                </div>
            )}

            {showLocationForm && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="w-full max-w-md">
                        <LocationForm
                            warehouseId={showLocationForm}
                            onSave={() => handleLocationSaved(showLocationForm)}
                            onCancel={() => setShowLocationForm(null)}
                        />
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {loading ? (
                    <div className="col-span-2 text-center py-10 text-slate-500">Loading warehouses...</div>
                ) : warehouses.length === 0 ? (
                    <div className="col-span-2 text-center py-10 text-slate-500">No warehouses found. Create one to get started.</div>
                ) : (
                    warehouses.map((wh) => (
                        <div key={wh._id} className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
                            <div className="p-6 border-b border-slate-100 flex justify-between items-start">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
                                        <FaWarehouse className="text-xl" />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-slate-800">{wh.name}</h3>
                                        <p className="text-sm text-slate-500">{wh.location}</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setShowLocationForm(wh._id)}
                                    className="text-sm text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1"
                                >
                                    <FaPlus /> Add Location
                                </button>
                            </div>

                            <div className="p-6 bg-slate-50/50">
                                <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Locations</h4>
                                <div className="space-y-2">
                                    {locations[wh._id]?.length > 0 ? (
                                        locations[wh._id].map((loc) => (
                                            <div key={loc._id} className="flex items-center justify-between bg-white p-3 rounded border border-slate-200">
                                                <div className="flex items-center gap-3">
                                                    <FaMapMarkerAlt className="text-slate-400" />
                                                    <span className="font-medium text-slate-700">{loc.name}</span>
                                                </div>
                                                <span className={`text-xs px-2 py-1 rounded-full ${loc.type === 'internal' ? 'bg-green-100 text-green-700' :
                                                        loc.type === 'customer' ? 'bg-amber-100 text-amber-700' :
                                                            loc.type === 'supplier' ? 'bg-purple-100 text-purple-700' :
                                                                'bg-slate-100 text-slate-600'
                                                    }`}>
                                                    {loc.type}
                                                </span>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-sm text-slate-400 italic">No locations added yet.</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
