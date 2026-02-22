import React, { useState, useEffect } from 'react';
import { FaMoneyBill, FaRoute, FaUser, FaCalendarCheck, FaChartLine } from 'react-icons/fa';
import { driverService, rideService } from '../../services/api';

const DriverDashboard = () => {
    const [driver, setDriver] = useState(null);
    const [loading, setLoading] = useState(true);
    const [myRides, setMyRides] = useState([]);

    useEffect(() => {
        fetchProfile();
        fetchRides();
    }, []);

    const fetchProfile = async () => {
        try {
            const response = await driverService.getProfile();
            if (response.data.success) {
                setDriver(response.data.data);
            }
        } catch (error) {
            console.error("Failed to fetch driver profile", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchRides = async () => {
        try {
            const response = await rideService.getDriverRides();
            setMyRides(response.data);
        } catch (error) {
            console.error("Failed to fetch rides", error);
        }
    };

    if (loading) {
        return <div className="text-slate-400 text-center mt-20 animate-pulse">Loading dashboard...</div>;
    }

    return (
        <div className="space-y-8">
            {/* Header Card */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4">
                <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center text-primary text-2xl">
                        <FaUser />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold text-slate-800">
                            Welcome, {driver ? driver.fullName : 'Driver'}
                        </h2>
                        <p className="text-slate-500 text-sm">Here's what's happening today.</p>
                    </div>
                </div>
                <div className="flex gap-2">
                    {driver && driver.status === 'APPROVED' ? (
                        <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold uppercase border border-green-200">
                            Verified Driver
                        </span>
                    ) : (
                        <span className="px-3 py-1 bg-amber-100 text-amber-700 rounded-full text-xs font-bold uppercase border border-amber-200">
                            Pending Approval
                        </span>
                    )}
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard title="Today's Earnings" value="$0.00" icon={<FaMoneyBill />} color="green" />
                <StatCard title="Total Rides" value={myRides.length} icon={<FaRoute />} color="blue" />
                <StatCard title="Completion Rate" value="100%" icon={<FaChartLine />} color="purple" />
            </div>

            {/* Recent Activity / Simplified View */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Upcoming Rides Summary */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                        <FaCalendarCheck className="text-primary" /> Upcoming Rides
                    </h3>
                    {myRides.length === 0 ? (
                        <div className="text-center py-8 text-slate-400 text-sm">
                            No upcoming rides scheduled.
                        </div>
                    ) : (
                        <div className="space-y-3 overflow-y-auto max-h-[400px] pr-2 custom-scrollbar">
                            {myRides.map(ride => (
                                <div key={ride.id} className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex justify-between items-center hover:shadow-md transition group">
                                    <div className="text-sm">
                                        <div className="font-bold text-slate-800 flex items-center gap-2">
                                            <span className="text-blue-600">{ride.sourceCity || ride.source}</span>
                                            <span className="text-slate-400">→</span>
                                            <span className="text-indigo-600">{ride.destinationCity || ride.destination}</span>
                                        </div>
                                        <div className="text-slate-500 text-xs mt-1 flex gap-3">
                                            <span>{new Date(ride.departureTime).toLocaleDateString()}</span>
                                            <span>{new Date(ride.departureTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-lg font-black text-slate-800">₹{ride.price}</div>
                                        <span className="text-[10px] font-bold bg-white px-2 py-1 rounded-lg border border-slate-200 text-slate-500 uppercase tracking-tighter">
                                            {ride.seats} Seats
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Notifications / Updates (Placeholder) */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                        <FaRoute className="text-green-600" /> Recent Activity
                    </h3>
                    <div className="text-center py-8 text-slate-400 text-sm">
                        No recent activity to show.
                    </div>
                </div>
            </div>
        </div>
    );
};

const StatCard = ({ title, value, icon, color }) => (
    <div className={`bg-white p-6 rounded-2xl border-l-4 shadow-sm flex justify-between items-center transition hover:shadow-md`} style={{ borderLeftColor: `var(--color-${color}-500)` }}>
        <div>
            <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">{title}</p>
            <h3 className="text-2xl font-black text-slate-800 mt-1">{value}</h3>
        </div>
        <div className={`text-3xl opacity-80 text-${color}-500`}>
            {icon}
        </div>
    </div>
);

export default DriverDashboard;
