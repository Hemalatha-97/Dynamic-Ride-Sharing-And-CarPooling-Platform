import React, { useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { FaMapMarkedAlt, FaHistory, FaUser, FaSignOutAlt, FaBars, FaTimes, FaCar, FaSearch } from 'react-icons/fa';

const UserLayout = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    const handleLogout = () => {
        localStorage.clear();
        navigate('/login');
    };

    const navItems = [
        { path: '/user/dashboard', name: 'Dashboard', icon: <FaMapMarkedAlt /> },
        { path: '/user/explore', name: 'Explore Rides', icon: <FaSearch className="text-blue-400" /> },
        { path: '/user/rides', name: 'My Rides', icon: <FaHistory /> },
        { path: '/user/profile', name: 'Profile', icon: <FaUser /> },
    ];

    return (
        <div className="flex h-screen bg-slate-900 text-white font-sans">
            {/* Desktop Sidebar */}
            <aside className="hidden md:flex flex-col w-64 bg-slate-800 shadow-xl z-20 border-r border-slate-700">
                <div className="p-6 border-b border-slate-700 flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-500/20 rounded-full flex items-center justify-center text-blue-400">
                        <FaCar className="text-2xl" />
                    </div>
                    <span className="text-xl font-bold text-white tracking-tight">DynamicRide</span>
                </div>

                <nav className="flex-1 p-4 space-y-2">
                    {navItems.map((item) => (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 font-medium ${location.pathname === item.path
                                ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50'
                                : 'text-slate-400 hover:bg-slate-700 hover:text-white'
                                }`}
                        >
                            {item.icon}
                            <span>{item.name}</span>
                        </Link>
                    ))}
                </nav>

                <div className="p-4 border-t border-slate-700">
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-3 px-4 py-3 w-full text-left text-red-400 hover:bg-red-500/10 rounded-xl transition-colors font-medium"
                    >
                        <FaSignOutAlt />
                        <span>Logout</span>
                    </button>
                </div>
            </aside>

            {/* Mobile Header & Sidebar */}
            <div className={`fixed inset-0 bg-black/80 z-30 transition-opacity md:hidden ${isSidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} onClick={() => setIsSidebarOpen(false)} />

            <aside className={`fixed inset-y-0 left-0 w-64 bg-slate-800 shadow-2xl z-40 transform transition-transform duration-300 md:hidden ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="p-6 border-b border-slate-700 flex justify-between items-center">
                    <span className="text-xl font-bold text-white">Menu</span>
                    <button onClick={() => setIsSidebarOpen(false)} className="text-slate-400 hover:text-white">
                        <FaTimes className="text-xl" />
                    </button>
                </div>
                <nav className="p-4 space-y-2">
                    {navItems.map((item) => (
                        <Link
                            key={item.path}
                            to={item.path}
                            onClick={() => setIsSidebarOpen(false)}
                            className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium ${location.pathname === item.path
                                ? 'bg-blue-600 text-white'
                                : 'text-slate-400 hover:bg-slate-700 hover:text-white'
                                }`}
                        >
                            {item.icon}
                            <span>{item.name}</span>
                        </Link>
                    ))}
                    <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-3 w-full text-left text-red-400 hover:bg-red-500/10 rounded-xl mt-4">
                        <FaSignOutAlt />
                        <span>Logout</span>
                    </button>
                </nav>
            </aside>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col h-screen overflow-hidden bg-slate-900">
                {/* Mobile Header */}
                <header className="md:hidden bg-slate-800 shadow-md p-4 flex items-center justify-between z-10 border-b border-slate-700">
                    <button onClick={() => setIsSidebarOpen(true)} className="text-white p-2 -ml-2">
                        <FaBars className="text-xl" />
                    </button>
                    <span className="font-bold text-white">DynamicRide</span>
                    <div className="w-8"></div> {/* Spacer for centering */}
                </header>

                <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-slate-50 relative z-0 custom-scrollbar">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default UserLayout;
