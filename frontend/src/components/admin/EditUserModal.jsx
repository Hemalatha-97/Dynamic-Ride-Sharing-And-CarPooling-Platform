import React, { useState } from 'react';
import { FaTimes, FaSave, FaUser, FaPhone, FaCheckCircle, FaBan } from 'react-icons/fa';
import { adminService } from '../../services/api';

const EditUserModal = ({ user, onClose, onUpdate }) => {
    const [formData, setFormData] = useState({
        fullName: user.fullName || '',
        phone: user.phone || '',
        status: user.status || 'PENDING',
        password: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            await adminService.updateUser(user.id, user.role, formData);
            onUpdate(); // Refresh parent
            onClose();
        } catch (err) {
            const msg = err.response?.data?.message || 'Failed to update user.';
            setError(msg);
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden transform transition-all scale-100 p-0">
                <div className="bg-slate-900 px-6 py-4 flex justify-between items-center">
                    <h3 className="text-white font-bold text-lg flex items-center gap-2">
                        <FaUser className="text-blue-400" /> Edit User
                    </h3>
                    <button onClick={onClose} className="text-slate-400 hover:text-white transition">
                        <FaTimes />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    {error && (
                        <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm font-bold border border-red-100">
                            {error}
                        </div>
                    )}

                    <div className="grid grid-cols-1 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Full Name</label>
                            <div className="w-full bg-slate-100 border border-slate-200 rounded-lg px-3 py-2 text-slate-500 font-medium cursor-not-allowed">
                                {formData.fullName}
                            </div>
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Phone</label>
                        <div className="relative">
                            <FaPhone className="absolute top-3 left-3 text-slate-400 text-xs" />
                            <div className="w-full bg-slate-100 border border-slate-200 rounded-lg pl-8 pr-3 py-2 text-slate-500 font-medium cursor-not-allowed">
                                {formData.phone}
                            </div>
                        </div>
                    </div>

                    <div className="bg-blue-50 border border-blue-100 p-3 rounded-lg flex items-start gap-2">
                        <FaCheckCircle className="text-blue-500 mt-0.5" />
                        <div className="text-xs text-blue-700">
                            <strong>Note:</strong> Sensitive details like Name and Phone cannot be edited by Admin. You can only update the account status.
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Status</label>
                        <select
                            name="status"
                            value={formData.status}
                            onChange={handleChange}
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="APPROVED">Active (Approved)</option>
                            <option value="PENDING">Pending</option>
                            <option value="REJECTED">Blocked / Rejected</option>
                        </select>
                    </div>

                    <div className="flex justify-end gap-3 mt-6">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 rounded-lg text-slate-500 font-bold hover:bg-slate-50 transition"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-500 transition shadow-lg shadow-blue-500/30 flex items-center gap-2"
                        >
                            {loading ? 'Saving...' : <><FaSave /> Save Changes</>}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EditUserModal;
