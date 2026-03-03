import React, { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { FaLock, FaKey, FaCheckCircle, FaExclamationCircle } from 'react-icons/fa';
import { authService } from '../services/api';
import StatusModal from '../components/common/StatusModal';

const ChangePassword = () => {
    const navigate = useNavigate();
    const [passwords, setPasswords] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState({ type: '', message: '' });
    const [showModal, setShowModal] = useState(false);

    const handleChange = (e) => setPasswords({ ...passwords, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (passwords.newPassword !== passwords.confirmPassword) {
            setStatus({ type: 'error', message: 'New passwords do not match' });
            return;
        }

        setLoading(true);
        const email = localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')).email : '';

        try {
            // Using central authService instead of direct axios
            await authService.changePassword({
                email: email,
                oldPassword: passwords.oldPassword,
                newPassword: passwords.newPassword
            });

            setStatus({ type: 'success', message: 'Password changed successfully!' });
            setShowModal(true);
        } catch (err) {
            setStatus({ type: 'error', message: err.response?.data?.message || 'Failed to change password.' });
        } finally {
            setLoading(false);
        }
    };

    const handleModalClose = () => {
        setShowModal(false);
        if (status.type === 'success') {
            // Determine redirect
            const role = localStorage.getItem('role');
            if (role === 'ROLE_DRIVER') navigate('/driver/dashboard');
            else if (role === 'ROLE_ADMIN') navigate('/admin/dashboard');
            else navigate('/user/dashboard');
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
            <div className="max-w-md w-full bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100">
                <div className="bg-slate-900 p-8 text-center relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
                    <div className="relative z-10">
                        <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center mx-auto mb-4 backdrop-blur-sm shadow-inner">
                            <FaLock className="text-3xl text-blue-400" />
                        </div>
                        <h2 className="text-2xl font-bold text-white">Secure Your Account</h2>
                        <p className="text-slate-400 text-sm mt-2">Please set a new permanent password.</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} method="POST" action="#" className="p-8 space-y-6">
                    {/* Hidden username field for browser credential linking */}
                    <input type="text" name="username" value={email} readOnly className="hidden" autoComplete="username" />

                    {status.message && !showModal && (
                        <div className={`p-4 rounded-xl flex items-center gap-3 text-sm font-bold ${status.type === 'error' ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
                            {status.type === 'error' ? <FaExclamationCircle /> : <FaCheckCircle />}
                            {status.message}
                        </div>
                    )}

                    <div className="space-y-4">
                        <div>
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Temporary / Old Password</label>
                            <div className="relative mt-1">
                                <FaKey className="absolute top-3.5 left-4 text-slate-400" />
                                <input
                                    type="password"
                                    name="oldPassword"
                                    value={passwords.oldPassword}
                                    onChange={handleChange}
                                    autoComplete="current-password"
                                    className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition font-medium text-slate-700"
                                    placeholder="Enter current password"
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">New Password</label>
                            <div className="relative mt-1">
                                <FaLock className="absolute top-3.5 left-4 text-slate-400" />
                                <input
                                    type="password"
                                    name="newPassword"
                                    value={passwords.newPassword}
                                    onChange={handleChange}
                                    autoComplete="new-password"
                                    className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition font-medium text-slate-700"
                                    placeholder="Enter new password"
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Confirm Password</label>
                            <div className="relative mt-1">
                                <FaCheckCircle className="absolute top-3.5 left-4 text-slate-400" />
                                <input
                                    type="password"
                                    name="confirmPassword"
                                    value={passwords.confirmPassword}
                                    onChange={handleChange}
                                    autoComplete="new-password"
                                    className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition font-medium text-slate-700"
                                    placeholder="Confirm new password"
                                    required
                                />
                            </div>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-slate-900 text-white py-4 rounded-xl font-bold shadow-lg shadow-slate-900/20 hover:bg-slate-800 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 disabled:opacity-70 flex justify-center items-center gap-2"
                    >
                        {loading ? 'Updating...' : 'Set New Password'}
                    </button>
                </form>
            </div>

            <AnimatePresence>
                {showModal && (
                    <StatusModal
                        type={status.type}
                        title={status.type === 'success' ? 'Password Changed' : 'Error'}
                        message={status.message}
                        actionLabel="Continue to Dashboard"
                        onAction={handleModalClose}
                        onClose={handleModalClose}
                    />
                )}
            </AnimatePresence>
        </div>
    );
};

export default ChangePassword;
