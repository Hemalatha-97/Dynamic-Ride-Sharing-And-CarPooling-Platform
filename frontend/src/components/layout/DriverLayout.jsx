import React, { useState, useEffect } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { FaCar, FaHistory, FaMoneyBillWave, FaSignOutAlt, FaUser, FaPlusCircle, FaCalendarCheck, FaFileAlt } from 'react-icons/fa';
import { rideService } from '../../services/api';

const DriverLayout = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [pendingCount, setPendingCount] = useState(0);

    useEffect(() => {
        const fetchPendingCount = async () => {
            try {
                const response = await rideService.getDriverBookings();
                const bookings = response.data?.data || response.data || [];
                const pending = bookings.filter(b => b.status === 'PENDING_DRIVER_APPROVAL' || b.status === 'PENDING_APPROVAL').length;
                setPendingCount(pending);
            } catch (error) {
                console.error("Failed to fetch pending count", error);
            }
        };

        fetchPendingCount();
        const interval = setInterval(fetchPendingCount, 30000); // Poll every 30 seconds
        return () => clearInterval(interval);
    }, []);

    const handleLogout = () => {
        localStorage.clear();
        navigate('/login');
    };

    const isActive = (path) => location.pathname === path;

    return (
        <div className="flex h-screen bg-slate-900 overflow-hidden">
            {/* Sidebar */}
            <aside className="w-64 bg-slate-800 shadow-xl border-r border-slate-700 flex flex-col hidden md:flex">
                <div className="p-6 border-b border-slate-700 flex items-center space-x-2">
                    <FaCar className="text-blue-500 text-2xl" />
                    <h1 className="text-xl font-bold text-white">Driver Portal</h1>
                </div>
                <nav className="flex-grow p-4 space-y-2">
                    <Link to="/driver/dashboard" className={`flex items-center space-x-3 p-3 rounded-xl transition duration-200 ${isActive('/driver/dashboard') ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' : 'text-slate-400 hover:bg-slate-700 hover:text-white'}`}>
                        <FaCar />
                        <span>Dashboard</span>
                    </Link>
                    <Link to="/driver/post-ride" className={`flex items-center space-x-3 p-3 rounded-xl transition duration-200 ${isActive('/driver/post-ride') ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' : 'text-slate-400 hover:bg-slate-700 hover:text-white'}`}>
                        <FaPlusCircle />
                        <span>Post a Ride</span>
                    </Link>
                    <Link to="/driver/rides" className={`flex items-center space-x-3 p-3 rounded-xl transition duration-200 ${isActive('/driver/rides') ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' : 'text-slate-400 hover:bg-slate-700 hover:text-white'}`}>
                        <FaHistory />
                        <span>My Rides</span>
                    </Link>
                    <Link to="/driver/bookings" className={`flex items-center justify-between p-3 rounded-xl transition duration-200 ${isActive('/driver/bookings') ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' : 'text-slate-400 hover:bg-slate-700 hover:text-white'}`}>
                        <div className="flex items-center space-x-3">
                            <FaCalendarCheck />
                            <span>My Bookings</span>
                        </div>
                        {pendingCount > 0 && (
                            <span className="bg-primary text-white text-[10px] font-black px-2 py-0.5 rounded-full animate-bounce">
                                {pendingCount}
                            </span>
                        )}
                    </Link>
                    <Link to="/driver/earnings" className={`flex items-center space-x-3 p-3 rounded-xl transition duration-200 ${isActive('/driver/earnings') ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' : 'text-slate-400 hover:bg-slate-700 hover:text-white'}`}>
                        <FaMoneyBillWave />
                        <span>Earnings</span>
                    </Link>
                    <Link to="/driver/profile" className={`flex items-center space-x-3 p-3 rounded-xl transition duration-200 ${isActive('/driver/profile') ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' : 'text-slate-400 hover:bg-slate-700 hover:text-white'}`}>
                        <FaUser />
                        <span>Profile</span>
                    </Link>
                </nav>
                <div className="p-4 border-t border-slate-700">
                    <button
                        onClick={handleLogout}
                        className="flex items-center space-x-3 text-red-400 p-3 rounded-xl hover:bg-red-500/10 hover:text-red-300 w-full transition duration-200"
                    >
                        <FaSignOutAlt />
                        <span>Logout</span>
                    </button>
                </div>
            </aside>

            {/* Mobile Header & Main Content */}
            <div className="flex-1 flex flex-col overflow-hidden">
                <header className="bg-slate-800 shadow p-4 md:hidden flex justify-between items-center border-b border-slate-700">
                    <h1 className="font-bold text-white">Driver Portal</h1>
                    <button onClick={handleLogout} className="text-red-400"><FaSignOutAlt /></button>
                </header>
                <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-slate-50 text-slate-800">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default DriverLayout;
