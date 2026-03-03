import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FaEnvelope, FaLock, FaCar, FaStar, FaShieldAlt } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import { authService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import StatusModal from '../components/common/StatusModal';

const Login = () => {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [credentials, setCredentials] = useState({ email: '', password: '' });
    const [loading, setLoading] = useState(false);
    const [modal, setModal] = useState({ isOpen: false, type: 'error', title: '', message: '', onAction: null, actionLabel: '' });

    const handleChange = (e) => setCredentials({ ...credentials, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const data = await login(credentials.email, credentials.password);

            if (data) {
                const { roles, forceChangePassword } = data;
                const role = roles && roles.length > 0 ? roles[0] : '';

                if (forceChangePassword) {
                    navigate('/change-password');
                    return;
                }

                if (role === 'ROLE_ADMIN') navigate('/admin/dashboard');
                else if (role === 'ROLE_DRIVER') navigate('/driver/dashboard');
                else navigate('/user/dashboard');
            }

        } catch (err) {
            console.error("Login Error:", err);
            const msg = err.response?.data?.message || 'Invalid email or password. Please try again.';
            setModal({
                isOpen: true,
                type: 'error',
                title: 'Login Failed',
                message: msg,
                actionLabel: 'Try Again',
                onAction: () => setModal(prev => ({ ...prev, isOpen: false }))
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex bg-white font-sans overflow-hidden">
            {/* Left Side - Branding & Aesthetics */}
            <div className="hidden lg:flex lg:w-1/2 bg-[#0B0F19] relative flex-col justify-between p-12 lg:p-16 overflow-hidden">
                {/* Background Decor */}
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/20 rounded-full blur-[100px] transform translate-x-1/3 -translate-y-1/3 pointer-events-none"></div>
                <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-teal-500/10 rounded-full blur-[100px] transform -translate-x-1/3 translate-y-1/3 pointer-events-none"></div>
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-5 pointer-events-none"></div>

                {/* Logo */}
                <Link to="/" className="text-3xl font-black tracking-tighter text-white flex items-center gap-2 relative z-10 w-fit">
                    <div className="w-10 h-10 bg-gradient-to-br from-primary to-teal-400 rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
                        <FaCar className="text-[#0B0F19] text-xl" />
                    </div>
                    Dynamic<span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-teal-400">Ride</span>
                </Link>

                {/* Hero Text */}
                <div className="relative z-10 my-auto">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-primary-300 text-sm font-bold mb-6 backdrop-blur-sm">
                        <FaCar /> Smart Mobility
                    </div>
                    <h1 className="text-5xl font-black text-white leading-tight mb-6">
                        Welcome back,<br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-primary">Traveler!</span>
                    </h1>
                    <p className="text-slate-400 text-lg max-w-md leading-relaxed">
                        Ready for your next adventure? Sign in to connect with your favorite carpooling community and start moving.
                    </p>
                </div>

                {/* Stats / Trust Badges */}
                <div className="grid grid-cols-2 gap-4 relative z-10">
                    <div className="bg-white/5 backdrop-blur-md rounded-2xl p-4 border border-white/10">
                        <div className="flex items-center gap-2 mb-1">
                            <FaStar className="text-yellow-400 text-xl" />
                            <span className="text-2xl font-bold text-white">4.9/5</span>
                        </div>
                        <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Community Rating</p>
                    </div>
                    <div className="bg-white/5 backdrop-blur-md rounded-2xl p-4 border border-white/10">
                        <div className="flex items-center gap-2 mb-1">
                            <FaShieldAlt className="text-teal-400 text-xl" />
                            <span className="text-2xl font-bold text-white">100%</span>
                        </div>
                        <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Secure Payment</p>
                    </div>
                </div>
            </div>

            {/* Right Side - Login Form */}
            <div className="w-full lg:w-1/2 flex flex-col justify-center items-center p-6 lg:p-24 relative bg-gray-50/50">
                <Link to="/" className="lg:hidden absolute top-6 left-6 text-2xl font-black tracking-tighter text-slate-900 flex items-center gap-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-primary to-teal-400 rounded-lg flex items-center justify-center shadow-md">
                        <FaCar className="text-white text-sm" />
                    </div>
                    DynamicRide
                </Link>

                <Link to="/" className="absolute top-10 right-10 text-sm font-bold text-slate-500 hover:text-slate-900 transition flex items-center gap-2 group">
                    &larr; Back to Home
                </Link>

                <div className="w-full max-w-md bg-white p-8 md:p-10 rounded-3xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.08)] border border-slate-100">
                    <div className="mb-8">
                        <h2 className="text-3xl font-black text-slate-900 mb-2">Sign In</h2>
                        <p className="text-slate-500 font-medium">Please enter your details to continue.</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Email Address</label>
                            <div className="relative group">
                                <FaEnvelope className="absolute top-4 left-4 text-slate-400 group-hover:text-primary transition-colors duration-300" />
                                <input
                                    type="email"
                                    name="email"
                                    value={credentials.email}
                                    onChange={handleChange}
                                    className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 text-slate-900 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all placeholder-slate-400 font-medium hover:bg-slate-100/50"
                                    placeholder="name@example.com"
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Password</label>
                            <div className="relative group">
                                <FaLock className="absolute top-4 left-4 text-slate-400 group-hover:text-primary transition-colors duration-300" />
                                <input
                                    type="password"
                                    name="password"
                                    value={credentials.password}
                                    onChange={handleChange}
                                    className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 text-slate-900 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all placeholder-slate-400 font-medium hover:bg-slate-100/50"
                                    placeholder="••••••••"
                                    required
                                />
                            </div>
                            <div className="flex justify-end pt-1">
                                <Link to="/forgot-password" name="forgot-password" className="text-xs font-bold text-primary hover:text-primary-hover transition">
                                    Forgot password?
                                </Link>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-gradient-to-r from-primary to-primary-hover text-white py-4 rounded-xl font-bold text-lg shadow-xl shadow-primary/30 hover:shadow-2xl hover:shadow-primary/40 hover:-translate-y-1 transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-6 border border-white/10"
                        >
                            {loading ? <span className="animate-pulse">Signing in...</span> : <>Log In <span className="text-white/70 group-hover:text-white transition-colors">&rarr;</span></>}
                        </button>
                    </form>

                    <div className="mt-8 text-center pt-6 border-t border-slate-100">
                        <p className="text-slate-500 font-medium text-sm">
                            Don't have an account?{' '}
                            <Link to="/register" className="text-primary font-bold hover:underline decoration-2 underline-offset-4">
                                Sign up
                            </Link>
                        </p>
                    </div>
                </div>
            </div>

            {/* Error Modal */}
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

export default Login;
