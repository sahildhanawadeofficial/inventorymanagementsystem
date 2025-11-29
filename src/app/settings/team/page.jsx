"use client";

import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { FaPlus, FaEdit, FaTrash, FaUserPlus, FaTimes, FaCheck } from "react-icons/fa";
import { useCompany } from "@/components/CompanyContext";
import PermissionGuard from "@/components/PermissionGuard";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";

export default function TeamPage() {
    const { activeCompanyId, activeCompany } = useCompany();
    const searchParams = useSearchParams();
    const [showInviteModal, setShowInviteModal] = useState(false);
    const [showPermissionsModal, setShowPermissionsModal] = useState(false);
    const [selectedMember, setSelectedMember] = useState(null);
    const [inviteEmail, setInviteEmail] = useState("");
    const [roleTemplate, setRoleTemplate] = useState("viewer");

    const modules = [
        { key: "dashboard", label: "Dashboard" },
        { key: "products", label: "Products" },
        { key: "warehouses", label: "Warehouses" },
        { key: "operations", label: "Operations" },
        { key: "settings", label: "Settings" }
    ];

    const permissionLevels = ["read", "write", "delete"];



    // Fetch function for infinite scroll
    const fetchMembers = useCallback(async (page, limit) => {
        if (!activeCompanyId) {
            return { success: false, data: [] };
        }

        const skip = (page - 1) * limit;
        const res = await fetch(`/api/companies/${activeCompanyId}/members?limit=${limit}&skip=${skip}`, {
            cache: 'no-store'
        });

        return await res.json();
    }, [activeCompanyId]);

    // Use infinite scroll hook
    const { data: members, loading, hasMore, lastElementRef, reset } = useInfiniteScroll(
        fetchMembers,
        parseInt(process.env.NEXT_PUBLIC_FETCH_LIMIT) || 20,
        [activeCompanyId]
    );

    // Check for action query param
    useEffect(() => {
        if (searchParams.get('action') === 'invite') {
            setShowInviteModal(true);
        }
    }, [searchParams]);

    const handleInvite = async (e) => {
        e.preventDefault();

        try {
            const res = await fetch(`/api/companies/${activeCompanyId}/members`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    email: inviteEmail,
                    roleTemplate
                })
            });

            const data = await res.json();
            if (data.success) {
                alert("Invitation sent successfully!");
                setShowInviteModal(false);
                setInviteEmail("");
                alert("Invitation sent successfully!");
                setShowInviteModal(false);
                setInviteEmail("");
                reset(); // Reload list
            } else {
                alert(data.error || "Failed to send invitation");
            }
        } catch (error) {
            console.error("Failed to send invitation", error);
            alert("Failed to send invitation");
        }
    };

    const handleUpdatePermissions = async (permissions) => {
        if (!selectedMember) return;

        try {
            const res = await fetch(
                `/api/companies/${activeCompanyId}/members/${selectedMember.userId._id}`,
                {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ permissions })
                }
            );

            const data = await res.json();
            if (data.success) {
                alert("Permissions updated successfully!");
                setShowPermissionsModal(false);
                setSelectedMember(null);
                alert("Permissions updated successfully!");
                setShowPermissionsModal(false);
                setSelectedMember(null);
                reset(); // Reload list
            } else {
                alert(data.error || "Failed to update permissions");
            }
        } catch (error) {
            console.error("Failed to update permissions", error);
            alert("Failed to update permissions");
        }
    };

    const handleRemoveMember = async (member) => {
        if (!confirm(`Are you sure you want to remove ${member.userId.name || member.userId.email}?`)) return;

        try {
            const res = await fetch(
                `/api/companies/${activeCompanyId}/members/${member.userId._id}`,
                { method: "DELETE" }
            );

            const data = await res.json();
            if (data.success) {
                alert("Member removed successfully!");
                reset(); // Reload list
            } else {
                alert(data.error || "Failed to remove member");
            }
        } catch (error) {
            console.error("Failed to remove member", error);
            alert("Failed to remove member");
        }
    };

    const getRoleBadgeColor = (role) => {
        switch (role) {
            case "owner": return "bg-purple-100 text-purple-700";
            case "admin": return "bg-blue-100 text-blue-700";
            case "manager": return "bg-green-100 text-green-700";
            default: return "bg-slate-100 text-slate-600";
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
                <div>
                    <h1 className="text-3xl font-bold text-slate-800">Team & Permissions</h1>
                    <p className="text-slate-600 mt-2">Manage team members and their access permissions</p>
                </div>
                <button
                    onClick={() => setShowInviteModal(true)}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors shadow-sm"
                >
                    <FaUserPlus /> Invite Member
                </button>
            </div>

            {/* Invite Modal */}
            {showInviteModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white p-6 rounded-xl shadow-lg border border-slate-100 w-full max-w-md">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold text-slate-800">Invite Team Member</h2>
                            <button onClick={() => setShowInviteModal(false)} className="text-slate-400 hover:text-slate-600">
                                <FaTimes />
                            </button>
                        </div>

                        <form onSubmit={handleInvite} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                                <input
                                    type="email"
                                    value={inviteEmail}
                                    onChange={(e) => setInviteEmail(e.target.value)}
                                    required
                                    className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                    placeholder="member@example.com"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Role Template</label>
                                <select
                                    value={roleTemplate}
                                    onChange={(e) => setRoleTemplate(e.target.value)}
                                    className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                >
                                    <option value="viewer">Viewer (Read-only)</option>
                                    <option value="manager">Manager (Read & Write)</option>
                                    <option value="admin">Admin (Full Access)</option>
                                </select>
                            </div>

                            <div className="pt-4 flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setShowInviteModal(false)}
                                    className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
                                >
                                    Send Invitation
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Permissions Modal */}
            {showPermissionsModal && selectedMember && (
                <PermissionsEditor
                    member={selectedMember}
                    modules={modules}
                    permissionLevels={permissionLevels}
                    onClose={() => {
                        setShowPermissionsModal(false);
                        setSelectedMember(null);
                    }}
                    onSave={handleUpdatePermissions}
                />
            )}

            {/* Team Members List */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-100">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 text-slate-600 text-xs uppercase font-semibold">
                            <tr>
                                <th className="p-4">Member</th>
                                <th className="p-4">Role</th>
                                <th className="p-4">Permissions</th>
                                <th className="p-4">Joined</th>
                                <th className="p-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr>
                                    <td colSpan="5" className="p-8 text-center text-slate-500">Loading members...</td>
                                </tr>
                            ) : members.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="p-8 text-center text-slate-500">No team members yet.</td>
                                </tr>
                            ) : (
                                members.map((member, index) => (
                                    <tr
                                        key={member._id}
                                        ref={index === members.length - 1 ? lastElementRef : null}
                                        className="hover:bg-slate-50 transition-colors"
                                    >
                                        <td className="p-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold">
                                                    {(member.userId.name || member.userId.email).charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <p className="font-medium text-slate-800">{member.userId.name || "No name"}</p>
                                                    <p className="text-sm text-slate-500">{member.userId.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getRoleBadgeColor(member.role)}`}>
                                                {member.role}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex gap-1">
                                                {Object.keys(member.permissions || {}).map(module => (
                                                    <span key={module} className="px-2 py-1 bg-slate-100 text-slate-600 text-xs rounded">
                                                        {module}
                                                    </span>
                                                ))}
                                            </div>
                                        </td>
                                        <td className="p-4 text-slate-600 text-sm">
                                            {new Date(member.joinedAt).toLocaleDateString()}
                                        </td>
                                        <td className="p-4 text-right">
                                            <div className="flex justify-end gap-2">
                                                {member.role !== "owner" && (
                                                    <>
                                                        <button
                                                            onClick={() => {
                                                                setSelectedMember(member);
                                                                setShowPermissionsModal(true);
                                                            }}
                                                            className="text-blue-600 hover:text-blue-800 p-2"
                                                            title="Edit Permissions"
                                                        >
                                                            <FaEdit />
                                                        </button>
                                                        <button
                                                            onClick={() => handleRemoveMember(member)}
                                                            className="text-red-500 hover:text-red-700 p-2"
                                                            title="Remove Member"
                                                        >
                                                            <FaTrash />
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                            {loading && members.length > 0 && (
                                <tr>
                                    <td colSpan="5" className="p-4 text-center text-slate-500">Loading more members...</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

function PermissionsEditor({ member, modules, permissionLevels, onClose, onSave }) {
    const [permissions, setPermissions] = useState(member.permissions || {});

    const togglePermission = (module, level) => {
        setPermissions(prev => {
            const modulePerms = prev[module] || [];
            const hasPermission = modulePerms.includes(level);

            if (hasPermission) {
                // Remove permission AND higher permissions
                const levelIndex = permissionLevels.indexOf(level);
                return {
                    ...prev,
                    [module]: modulePerms.filter(p => {
                        const pIndex = permissionLevels.indexOf(p);
                        // Keep permissions that are lower than the one being removed
                        return pIndex < levelIndex;
                    })
                };
            } else {
                // Add permission and ensure hierarchy (read < write < delete)
                const levelIndex = permissionLevels.indexOf(level);
                const newPerms = [...modulePerms];

                // Add current level
                newPerms.push(level);

                // Add prerequisite levels
                for (let i = 0; i < levelIndex; i++) {
                    if (!newPerms.includes(permissionLevels[i])) {
                        newPerms.push(permissionLevels[i]);
                    }
                }

                return {
                    ...prev,
                    [module]: newPerms
                };
            }
        });
    };

    const hasPermission = (module, level) => {
        return (permissions[module] || []).includes(level);
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white p-6 rounded-xl shadow-lg border border-slate-100 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h2 className="text-xl font-bold text-slate-800">Edit Permissions</h2>
                        <p className="text-sm text-slate-600">{member.userId.name || member.userId.email}</p>
                    </div>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
                        <FaTimes />
                    </button>
                </div>

                <div className="space-y-4">
                    {modules.map(module => (
                        <div key={module.key} className="border border-slate-200 rounded-lg p-4">
                            <h3 className="font-semibold text-slate-800 mb-3">{module.label}</h3>
                            <div className="flex gap-4">
                                {permissionLevels.map(level => (
                                    <label key={level} className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={hasPermission(module.key, level)}
                                            onChange={() => togglePermission(module.key, level)}
                                            className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                                        />
                                        <span className="text-sm text-slate-700 capitalize">{level}</span>
                                    </label>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="pt-6 flex justify-end gap-3">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={() => onSave(permissions)}
                        className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
                    >
                        Save Permissions
                    </button>
                </div>
            </div>
        </div>
    );
}
