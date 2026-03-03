import React, { useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { FaCheck, FaTimes, FaCar, FaUser, FaClock, FaIdCard, FaFileAlt } from 'react-icons/fa';
import { adminService } from '../../services/api';
import StatusModal from '../../components/common/StatusModal';

const PendingApprovals = () => {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modal, setModal] = useState({ isOpen: false, type: 'success', title: '', message: '' });

    useEffect(() => {
        fetchPendingApprovals();
    }, []);

    const fetchPendingApprovals = async () => {
        try {
            const response = await adminService.getPendingApprovals();
            setRequests(response.data);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    const handleAction = async (requestId, action, entityName) => {
        try {
            // Payload matches ApprovalActionRequest backend DTO
            const payload = {
                action: action, // "APPROVE" or "REJECT"
                adminRemark: action === 'REJECT' ? 'Does not meet criteria' : 'Approved via Admin Portal'
            };

            await adminService.approveRequest(requestId, payload);

            setModal({
                isOpen: true,
                type: action === 'APPROVE' ? 'success' : 'error', // Use error style for reject, success for approve
                title: action === 'APPROVE' ? 'Approved' : 'Rejected',
                message: `${entityName} has been ${action === 'APPROVE' ? 'approved' : 'rejected'} successfully.`,
                actionLabel: 'OK',
                onAction: () => setModal(prev => ({ ...prev, isOpen: false }))
            });

            fetchPendingApprovals();

        } catch (err) {
            console.error("Approval Error:", err);
            const msg = err.response?.data?.message || 'Failed to process request.';
            setModal({
                isOpen: true,
                type: 'error',
                title: 'Action Failed',
                message: msg,
                actionLabel: 'Dismiss',
                onAction: () => setModal(prev => ({ ...prev, isOpen: false }))
            });
        }
    };

    if (loading) return <div className="p-10 text-center text-slate-500 animate-pulse">Loading requests...</div>;

    return (
        <div className="max-w-6xl mx-auto">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-black text-slate-800">Pending Approvals</h1>
                    <p className="text-slate-500 mt-1">Review and manage registration requests.</p>
                </div>
                <div className="bg-white px-4 py-2 rounded-lg border border-slate-200 shadow-sm text-sm font-bold text-slate-600">
                    Total Pending: {requests.length}
                </div>
            </div>

            {requests.length === 0 ? (
                <div className="bg-white p-12 rounded-3xl shadow-sm border border-slate-100 text-center">
                    <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center text-green-500 text-3xl mx-auto mb-6">
                        <FaCheck />
                    </div>
                    <h3 className="text-xl font-bold text-slate-800 mb-2">All Caught Up!</h3>
                    <p className="text-slate-500">There are no pending approvals at the moment.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
                    {requests.map((req) => (
                        <div key={req.requestId} className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-md transition-all group">
                            {/* Card Header */}
                            <div className="p-6 border-b border-slate-50 bg-slate-50/50 flex justify-between items-start">
                                <div className="flex items-center gap-4">
                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl shadow-sm ${req.entityType === 'DRIVER' ? 'bg-indigo-100 text-indigo-600' : 'bg-teal-100 text-teal-600'
                                        }`}>
                                        {req.entityType === 'DRIVER' ? <FaCar /> : <FaUser />}
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-slate-800">{req.fullName}</h3>
                                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{req.entityType}</p>
                                    </div>
                                </div>
                                <div className="text-xs font-medium text-slate-400 flex items-center gap-1 bg-white px-2 py-1 rounded border border-slate-100">
                                    <FaClock /> {new Date(req.requestDate).toLocaleDateString()}
                                </div>
                            </div>

                            {/* Card Body */}
                            <div className="p-6 space-y-4">
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <p className="text-xs text-slate-400 font-bold uppercase mb-1">Email</p>
                                        <p className="text-slate-700 font-medium truncate" title={req.email}>{req.email}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-400 font-bold uppercase mb-1">Phone</p>
                                        <p className="text-slate-700 font-medium">{req.phone || 'N/A'}</p>
                                    </div>
                                </div>

                                {req.entityType === 'DRIVER' && (
                                    <div className="bg-indigo-50/50 rounded-xl p-4 border border-indigo-100/50 space-y-3">
                                        <div>
                                            <p className="text-xs text-indigo-400 font-bold uppercase mb-1 flex items-center gap-1"><FaIdCard /> License</p>
                                            <p className="text-slate-700 font-medium">{req.licenseNumber}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-indigo-400 font-bold uppercase mb-1 flex items-center gap-1"><FaCar /> Vehicle</p>
                                            <p className="text-slate-700 font-medium">{req.vehicleDetails}</p>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Card Actions */}
                            <div className="p-4 bg-slate-50 flex gap-3">
                                <button
                                    onClick={() => handleAction(req.requestId, 'REJECT', req.fullName)}
                                    className="flex-1 py-3 rounded-xl text-sm font-bold text-slate-600 hover:bg-red-50 hover:text-red-600 transition-colors flex items-center justify-center gap-2"
                                >
                                    <FaTimes /> Reject
                                </button>
                                <button
                                    onClick={() => handleAction(req.requestId, 'APPROVE', req.fullName)}
                                    className="flex-1 py-3 rounded-xl text-sm font-bold text-white bg-slate-900 hover:bg-black shadow-lg shadow-slate-900/10 hover:shadow-xl transition-all flex items-center justify-center gap-2"
                                >
                                    <FaCheck /> Approve
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Status Modal Integration */}
            <AnimatePresence>
                {modal.isOpen && (
                    <StatusModal
                        isOpen={modal.isOpen}
                        type={modal.type}
                        title={modal.title}
                        message={modal.message}
                        actionLabel={modal.actionLabel}
                        onAction={modal.onAction}
                        onClose={() => setModal(prev => ({ ...prev, isOpen: false }))}
                    />
                )}
            </AnimatePresence>
        </div>
    );
};

export default PendingApprovals;
