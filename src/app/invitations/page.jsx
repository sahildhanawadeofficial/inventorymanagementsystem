"use client";

import { useState, useEffect } from "react";
import { FaEnvelope, FaCheck, FaTimes, FaClock, FaBuilding } from "react-icons/fa";
import { useRouter } from "next/navigation";

export default function InvitationsPage() {
    const router = useRouter();
    const [invitations, setInvitations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(null);

    const fetchInvitations = async () => {
        try {
            const res = await fetch("/api/invitations", { cache: 'no-store' });
            const data = await res.json();
            if (data.success) {
                setInvitations(data.data);
            }
        } catch (error) {
            console.error("Failed to fetch invitations", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchInvitations();
    }, []);

    const handleInvitation = async (token, action) => {
        setProcessing(token);
        try {
            const res = await fetch(`/api/invitations/${token}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ action })
            });

            const data = await res.json();

            if (data.success) {
                alert(data.message);

                // Refresh invitations list
                fetchInvitations();

                // If accepted, redirect to the company
                if (action === 'accept' && data.data?.companyId) {
                    router.push('/dashboard');
                    router.refresh();
                }
            } else {
                alert(data.error || `Failed to ${action} invitation`);
            }
        } catch (error) {
            console.error(`Failed to ${action} invitation`, error);
            alert(`Failed to ${action} invitation`);
        } finally {
            setProcessing(null);
        }
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    };

    const getDaysUntilExpiry = (expiresAt) => {
        const days = Math.ceil((new Date(expiresAt) - new Date()) / (1000 * 60 * 60 * 24));
        return days;
    };

    return (
        <div className="max-w-4xl mx-auto">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-slate-800">Team Invitations</h1>
                <p className="text-slate-600 mt-2">Manage your pending team invitations</p>
            </div>

            {loading ? (
                <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-12 text-center">
                    <p className="text-slate-500">Loading invitations...</p>
                </div>
            ) : invitations.length === 0 ? (
                <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-12 text-center">
                    <FaEnvelope className="text-6xl text-slate-300 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-slate-800 mb-2">No Pending Invitations</h3>
                    <p className="text-slate-600">You don't have any pending team invitations at the moment.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {invitations.map((invitation) => {
                        const daysLeft = getDaysUntilExpiry(invitation.expiresAt);
                        const isProcessing = processing === invitation.token;

                        return (
                            <div
                                key={invitation._id}
                                className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 hover:shadow-md transition-shadow"
                            >
                                <div className="flex items-start justify-between">
                                    <div className="flex gap-4 flex-1">
                                        <div className="p-3 bg-blue-100 rounded-lg h-fit">
                                            <FaBuilding className="text-2xl text-blue-600" />
                                        </div>
                                        <div className="flex-1">
                                            <h3 className="text-lg font-semibold text-slate-800 mb-1">
                                                {invitation.companyId?.name || "Unknown Company"}
                                            </h3>
                                            <p className="text-sm text-slate-600 mb-2">
                                                {invitation.companyId?.industry || "No industry specified"}
                                            </p>
                                            <div className="flex flex-wrap gap-4 text-sm text-slate-500">
                                                <div className="flex items-center gap-2">
                                                    <FaEnvelope className="text-slate-400" />
                                                    <span>Invited by {invitation.invitedBy?.name || invitation.invitedBy?.email}</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <FaClock className="text-slate-400" />
                                                    <span>
                                                        {daysLeft > 0 ? (
                                                            <>Expires in {daysLeft} day{daysLeft !== 1 ? 's' : ''}</>
                                                        ) : (
                                                            <span className="text-red-600 font-medium">Expired</span>
                                                        )}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="mt-3">
                                                <p className="text-xs text-slate-500 mb-2">Permissions:</p>
                                                <div className="flex flex-wrap gap-1">
                                                    {Object.entries(invitation.permissions || {}).map(([module, perms]) => (
                                                        perms.length > 0 && (
                                                            <span
                                                                key={module}
                                                                className="px-2 py-1 bg-slate-100 text-slate-700 text-xs rounded capitalize"
                                                            >
                                                                {module}
                                                            </span>
                                                        )
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex gap-2 ml-4">
                                        <button
                                            onClick={() => handleInvitation(invitation.token, 'accept')}
                                            disabled={isProcessing || daysLeft <= 0}
                                            className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            <FaCheck />
                                            {isProcessing ? 'Processing...' : 'Accept'}
                                        </button>
                                        <button
                                            onClick={() => handleInvitation(invitation.token, 'reject')}
                                            disabled={isProcessing || daysLeft <= 0}
                                            className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            <FaTimes />
                                            {isProcessing ? 'Processing...' : 'Reject'}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
