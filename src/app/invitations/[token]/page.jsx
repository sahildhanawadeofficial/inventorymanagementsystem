"use client";

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { FaBuilding, FaCheck, FaTimes, FaSpinner } from 'react-icons/fa';
import { toast } from 'react-toastify';

export default function InvitationPage() {
    const { token } = useParams();
    const router = useRouter();
    const { data: session, status } = useSession();
    const [invitation, setInvitation] = useState(null);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (status === 'unauthenticated') {
            // Redirect to sign in, then come back
            router.push(`/api/auth/signin?callbackUrl=/invitations/${token}`);
            return;
        }

        if (status === 'authenticated' && token) {
            fetchInvitation();
        }
    }, [status, token]);

    const fetchInvitation = async () => {
        try {
            const res = await fetch(`/api/invitations/${token}`);
            const data = await res.json();

            if (res.ok) {
                setInvitation(data.data);
            } else {
                setError(data.error || 'Failed to load invitation');
            }
        } catch (err) {
            setError('Network error: Failed to load invitation');
        } finally {
            setLoading(false);
        }
    };

    const handleAction = async (action) => {
        setProcessing(true);

        try {
            const res = await fetch(`/api/invitations/${token}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action })
            });

            const data = await res.json();

            if (res.ok) {
                if (action === 'accept') {
                    toast.success('Invitation accepted! Redirecting to company...');
                    setTimeout(() => {
                        router.push('/companies');
                    }, 1500);
                } else {
                    toast.info('Invitation rejected');
                    setTimeout(() => {
                        router.push('/');
                    }, 1500);
                }
            } else {
                toast.error(data.error || `Failed to ${action} invitation`);
            }
        } catch (err) {
            toast.error('Network error');
        } finally {
            setProcessing(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <FaSpinner className="animate-spin text-4xl text-blue-600 mx-auto mb-4" />
                    <p className="text-slate-600">Loading invitation...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center p-4">
                <div className="max-w-md w-full bg-white p-8 rounded-xl shadow-lg border border-red-200 text-center">
                    <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <FaTimes className="text-red-600 text-2xl" />
                    </div>
                    <h2 className="text-2xl font-bold text-slate-800 mb-2">Invalid Invitation</h2>
                    <p className="text-slate-600 mb-6">{error}</p>
                    <button
                        onClick={() => router.push('/')}
                        className="px-6 py-2 bg-slate-600 hover:bg-slate-700 text-white rounded-lg font-medium transition-colors"
                    >
                        Go Home
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <div className="max-w-2xl w-full bg-white p-8 rounded-xl shadow-lg border border-slate-200">
                <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <FaBuilding className="text-blue-600 text-2xl" />
                    </div>
                    <h1 className="text-3xl font-bold text-slate-800 mb-2">Company Invitation</h1>
                    <p className="text-slate-600">
                        You've been invited to join <span className="font-semibold text-slate-800">{invitation.companyId.name}</span>
                    </p>
                </div>

                <div className="space-y-4 mb-8">
                    <div className="bg-slate-50 p-4 rounded-lg">
                        <p className="text-sm text-slate-600 mb-1">Company</p>
                        <p className="font-semibold text-slate-800">{invitation.companyId.name}</p>
                        {invitation.companyId.industry && (
                            <p className="text-sm text-slate-500">{invitation.companyId.industry}</p>
                        )}
                    </div>

                    <div className="bg-slate-50 p-4 rounded-lg">
                        <p className="text-sm text-slate-600 mb-1">Invited by</p>
                        <p className="font-semibold text-slate-800">{invitation.invitedBy.name}</p>
                        <p className="text-sm text-slate-500">{invitation.invitedBy.email}</p>
                    </div>

                    <div className="bg-slate-50 p-4 rounded-lg">
                        <p className="text-sm text-slate-600 mb-2">Your Permissions</p>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                            {Object.entries(invitation.permissions).map(([module, perms]) => (
                                perms.length > 0 && (
                                    <div key={module} className="flex items-center gap-2">
                                        <FaCheck className="text-green-600 text-xs" />
                                        <span className="text-slate-700 capitalize">{module}: {perms.join(', ')}</span>
                                    </div>
                                )
                            ))}
                        </div>
                    </div>
                </div>

                <div className="flex gap-4">
                    <button
                        onClick={() => handleAction('reject')}
                        disabled={processing}
                        className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-lg font-medium transition-colors disabled:opacity-50"
                    >
                        <FaTimes /> Reject
                    </button>
                    <button
                        onClick={() => handleAction('accept')}
                        disabled={processing}
                        className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
                    >
                        {processing ? <FaSpinner className="animate-spin" /> : <FaCheck />}
                        Accept Invitation
                    </button>
                </div>
            </div>
        </div>
    );
}
