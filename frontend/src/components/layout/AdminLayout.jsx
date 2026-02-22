import React from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { FaTachometerAlt, FaCheckCircle, FaUsers, FaSignOutAlt, FaCar } from 'react-icons/fa';

const AdminLayout = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        localStorage.clear();
        navigate('/login');
    };

    const isActive = (path) => location.pathname === path;

    const navItems = [
        { path: '/admin/dashboard', icon: <FaTachometerAlt />, label: 'Dashboard' },
        { path: '/admin/approvals', icon: <FaCheckCircle />, label: 'Pending Approvals' },
        { path: '/admin/users', icon: <FaUsers />, label: 'User Management' },
    ];

    return (
        <div className="flex h-screen bg-[#F5F7FA] font-sans overflow-hidden">
            {/* Premium Sidebar */}
            <aside className="w-72 bg-[#0B0F19] text-white flex flex-col shadow-2xl z-20 relative">
                {/* Branding */}
                <div className="p-8 pb-4">
                    <Link to="/admin/dashboard" className="text-2xl font-black tracking-tighter text-white flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-primary to-teal-400 rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
                            <FaCar className="text-[#0B0F19] text-xl" />
                        </div>
                        Dynamic<span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-teal-400">Ride</span>
                        <span className="text-xs bg-white/10 px-2 py-0.5 rounded text-slate-300 font-medium ml-1">Admin</span>
                    </Link>
                </div>

                {/* Navigation */}
                <nav className="flex-grow px-4 py-6 space-y-2 overflow-y-auto custom-scrollbar">
                    <p className="px-4 text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Main Menu</p>
                    {navItems.map((item) => (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={`flex items-center space-x-3 px-4 py-3.5 rounded-xl transition-all duration-300 group ${isActive(item.path)
                                ? 'bg-gradient-to-r from-primary to-purple-600 text-white shadow-lg shadow-primary/30 font-bold'
                                : 'text-slate-400 hover:bg-white/5 hover:text-white'
                                }`}
                        >
                            <span className={`text-lg transition-transform duration-300 ${isActive(item.path) ? 'scale-110' : 'group-hover:scale-110'}`}>
                                {item.icon}
                            </span>
                            <span>{item.label}</span>
                            {isActive(item.path) && (
                                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.8)]"></div>
                            )}
                        </Link>
                    ))}
                </nav>

                {/* Sidebar Footer */}
                <div className="p-4 border-t border-white/5 bg-[#0B0F19]">
                    <button
                        onClick={handleLogout}
                        className="flex items-center space-x-3 text-slate-400 p-3.5 rounded-xl hover:bg-red-500/10 hover:text-red-400 w-full transition-all duration-300 group"
                    >
                        <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center group-hover:bg-red-500/20 transition-colors">
                            <FaSignOutAlt className="group-hover:text-red-400" />
                        </div>
                        <span className="font-medium">Sign Out</span>
                    </button>
                    <div className="mt-4 text-center">
                        <p className="text-[10px] text-slate-600">© 2026 DynamicRide Admin Portal</p>
                    </div>
                </div>
            </aside>

            {/* Main Content Area */}
            <main className="flex-1 overflow-y-auto relative bg-[#F5F7FA]">
                {/* Top Bar (could be searching/profile, keeping it simple for now) */}
                <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-slate-200 px-8 py-4 flex justify-between items-center">
                    <h2 className="text-xl font-bold text-slate-800">
                        {navItems.find(i => isActive(i.path))?.label || 'Dashboard'}
                    </h2>
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-slate-100 to-slate-200 border border-slate-300 flex items-center justify-center text-slate-600 font-bold shadow-sm">
                            AD
                        </div>
                    </div>
                </div>

                <div className="p-8 max-w-7xl mx-auto">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default AdminLayout;
