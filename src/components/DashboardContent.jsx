"use client";

import { useState } from "react";
import AddItemForm from "@/components/AddItemForm";
import InventoryList from "@/components/InventoryList";

export default function DashboardContent() {
    const [refreshTrigger, setRefreshTrigger] = useState(0);

    const handleItemAdded = () => {
        setRefreshTrigger((prev) => prev + 1);
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1">
                <AddItemForm onItemAdded={handleItemAdded} />
            </div>

            <div className="lg:col-span-2">
                <InventoryList refreshTrigger={refreshTrigger} />
            </div>
        </div>
    );
}
