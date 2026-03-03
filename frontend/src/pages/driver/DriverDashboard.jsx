import React, { useState, useEffect } from 'react';
import {
    FaRoute, FaUser, FaCalendarCheck, FaChartBar, FaChartLine,
    FaRupeeSign, FaCheckCircle, FaClock, FaCheck, FaTimes, FaToggleOn, FaToggleOff
} from 'react-icons/fa';
import {
    AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts';
import { driverService, rideService } from '../../services/api';

const DriverDashboard = () => {
    const [driver, setDriver] = useState(null);
    const [loading, setLoading] = useState(true);
    const [myRides, setMyRides] = useState([]);
    const [completedRides, setCompletedRides] = useState([]);
    const [bookings, setBookings] = useState([]);

    useEffect(() => {
        fetchAllData();
    }, []);

    const fetchAllData = async () => {
        setLoading(true);
        try {
            const [profileRes, upcomingRes, completedRes, bookingsRes] = await Promise.all([
                driverService.getProfile(),
                rideService.getUpcomingRides(),
                rideService.getCompletedRides(),
                rideService.getDriverBookings()
            ]);

            if (profileRes.data.success) setDriver(profileRes.data.data);

            if (upcomingRes.data && upcomingRes.data.success) {
                setMyRides(upcomingRes.data.data);
            } else if (Array.isArray(upcomingRes.data)) {
                setMyRides(upcomingRes.data);
            }

            if (completedRes.data && completedRes.data.success) {
                setCompletedRides(completedRes.data.data);
            }

            if (bookingsRes.data && bookingsRes.data.success) {
                setBookings(bookingsRes.data.data);
            }
        } catch (error) {
            console.error("Failed to fetch dashboard data", error);
        } finally {
            setLoading(false);
        }
    };

    // Helper to parse dates correctly
    const parseRideDate = (rideTime) => {
        if (!rideTime) return new Date(0);
        if (Array.isArray(rideTime)) {
            const [year, month, day, hour, minute] = rideTime;
            return new Date(year, month - 1, day, hour, minute);
        }
        return new Date(rideTime);
    };

    // Calculations
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const todayEarnings = completedRides
        .filter(r => parseRideDate(r.rideTime) >= today)
        .reduce((sum, r) => sum + (r.totalPrice || 0), 0);

    const weekEarnings = completedRides
        .filter(r => parseRideDate(r.rideTime) >= startOfWeek)
        .reduce((sum, r) => sum + (r.totalPrice || 0), 0);

    const monthEarnings = completedRides
        .filter(r => parseRideDate(r.rideTime) >= startOfMonth)
        .reduce((sum, r) => sum + (r.totalPrice || 0), 0);

    const lifetimeEarnings = driver?.totalEarnings || 0;

    const totalRides = myRides.length + completedRides.length;
    const completedRidesCount = completedRides.length;
    const cancellationCount = bookings.filter(b => b.status === 'CANCELLED' || b.status === 'REJECTED').length;
    const upcomingCount = myRides.length;
    const pendingApprovalCount = bookings.filter(b => b.status === 'PENDING_APPROVAL' || b.status === 'PENDING_DRIVER_APPROVAL').length;

    // Area Chart Data - Last 7 Days Earnings
    const last7Days = [...Array(7)].map((_, i) => {
        const d = new Date(today);
        d.setDate(today.getDate() - i);
        return d;
    }).reverse();

    const earningsTrendData = last7Days.map(date => {
        const dayEarnings = completedRides
            .filter(r => {
                const rideDate = parseRideDate(r.rideTime);
                return rideDate.getDate() === date.getDate() &&
                    rideDate.getMonth() === date.getMonth() &&
                    rideDate.getFullYear() === date.getFullYear();
            })
            .reduce((sum, r) => sum + (r.totalPrice || 0), 0);
        return {
            name: date.toLocaleDateString([], { weekday: 'short' }),
            value: dayEarnings
        };
    });

    // Pie Chart Data - Status Distribution
    const statusData = [
        { name: 'Completed', value: completedRidesCount, color: '#10b981' },
        { name: 'Upcoming', value: upcomingCount, color: '#6366f1' },
        { name: 'Cancelled', value: cancellationCount, color: '#ef4444' }
    ].filter(d => d.value > 0);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-vh-50 py-12">
                <div className="text-slate-400 text-center animate-pulse font-medium">
                    <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    Preparing your advanced dashboard...
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6 pb-6">
            {/* 1️⃣ Compact Premium Header Section */}
            <div className="bg-white p-6 rounded-premium shadow-soft border border-slate-100 flex flex-col md:flex-row justify-between items-center gap-6">
                <div className="flex items-center gap-5 w-full md:w-auto">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center text-white text-2xl shadow-lg shadow-blue-200 ring-4 ring-white relative group cursor-pointer overflow-hidden">
                        {driver?.fullName?.charAt(0) || <FaUser />}
                        <div className="absolute inset-0 bg-black/10 scale-0 group-hover:scale-100 transition-transform"></div>
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <h2 className="text-2xl font-black text-slate-800 tracking-tight">
                                {driver ? driver.fullName : 'Driver'}
                            </h2>
                            <span className="bg-emerald-50 text-emerald-600 text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest border border-emerald-100">
                                ACTIVE
                            </span>
                        </div>
                        <p className="text-slate-400 text-sm font-medium flex items-center gap-1.5 mt-0.5">
                            {driver?.status === 'APPROVED' ? (
                                <><FaCheckCircle className="text-emerald-500 text-xs" /> Verified Premium Driver</>
                            ) : (
                                <span className="text-blue-500 italic">Verification in progress</span>
                            )}
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center justify-between md:justify-end gap-6 w-full md:w-auto">

                    <div className="bg-gradient-to-r from-indigo-600 to-violet-600 text-white p-5 rounded-premium shadow-xl shadow-indigo-100 flex items-center gap-4 min-w-[180px] hover:shadow-indigo-200 transition-all cursor-pointer group">
                        <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center text-white shadow-inner group-hover:rotate-12 transition-transform">
                            <FaRupeeSign className="text-xl" />
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-indigo-100/70 uppercase tracking-widest leading-none mb-1.5">Today Revenue</p>
                            <p className="text-2xl font-black leading-none tracking-tight">₹{todayEarnings}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* 2️⃣ Stats Overview Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Daily Revenue" value={`₹${todayEarnings}`} icon={<FaRupeeSign />} color="blue" />
                <StatCard title="Weekly Trend" value={`₹${weekEarnings}`} icon={<FaChartLine />} color="indigo" />
                <StatCard title="Monthly Goal" value={`₹${monthEarnings}`} icon={<FaChartBar />} color="emerald" />
                <StatCard title="Pending Requests" value={pendingApprovalCount} icon={<FaCalendarCheck />} color="rose" />
            </div>

            {/* 3️⃣ Advanced Visualizations Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Area Chart: Revenue Trend */}
                <div className="lg:col-span-8">
                    <div className="bg-white p-8 rounded-premium shadow-soft border border-slate-100 h-full hover:shadow-premium transition-shadow">
                        <div className="flex justify-between items-center mb-10">
                            <div>
                                <h3 className="text-xl font-black text-slate-800">Financial Growth</h3>
                                <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mt-1">Net Earnings over 7 Days</p>
                            </div>
                            <div className="px-4 py-2 bg-slate-50 rounded-xl border border-slate-100 flex items-center gap-3">
                                <div className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-pulse"></div>
                                <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Revenue Flow</span>
                            </div>
                        </div>
                        <div className="h-[300px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={earningsTrendData}>
                                    <defs>
                                        <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                    <XAxis
                                        dataKey="name"
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: '#64748b', fontSize: 10, fontWeight: 800 }}
                                        dy={15}
                                    />
                                    <YAxis
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: '#64748b', fontSize: 10, fontWeight: 800 }}
                                        tickFormatter={(val) => `₹${val}`}
                                    />
                                    <Tooltip
                                        contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.15)', padding: '15px' }}
                                        itemStyle={{ fontWeight: 900, fontSize: '12px' }}
                                        labelStyle={{ fontWeight: 900, marginBottom: '5px', color: '#1e293b' }}
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="value"
                                        stroke="#6366f1"
                                        strokeWidth={4}
                                        fillOpacity={1}
                                        fill="url(#colorValue)"
                                        animationDuration={1500}
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>

                {/* Pie Chart: Status Distribution */}
                <div className="lg:col-span-4">
                    <div className="bg-white p-8 rounded-premium shadow-soft border border-slate-100 h-full flex flex-col hover:shadow-premium transition-shadow">
                        <h3 className="text-xl font-black text-slate-800 mb-2">Ride Efficiency</h3>
                        <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-8">Status distribution percentage</p>

                        <div className="flex-1 min-h-[220px] relative">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={statusData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={70}
                                        outerRadius={95}
                                        paddingAngle={8}
                                        dataKey="value"
                                        animationBegin={200}
                                        animationDuration={1200}
                                    >
                                        {statusData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                                        ))}
                                    </Pie>
                                    <Tooltip
                                        contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
                                <p className="text-2xl font-black text-slate-800">{totalRides}</p>
                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">Total</p>
                            </div>
                        </div>

                        <div className="mt-6 space-y-3">
                            {statusData.map((item, idx) => (
                                <div key={idx} className="flex items-center justify-between text-[11px] font-black uppercase tracking-widest">
                                    <div className="flex items-center gap-3">
                                        <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }}></div>
                                        <span className="text-slate-500">{item.name}</span>
                                    </div>
                                    <span className="text-slate-800">{Math.round((item.value / totalRides) * 100)}%</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* 4️⃣ Performance & Highlights Section */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Performance Metrics List */}
                <div className="lg:col-span-7 bg-white p-8 rounded-premium shadow-soft border border-slate-100 flex flex-col hover:shadow-premium transition-shadow">
                    <div className="flex justify-between items-center mb-8">
                        <h3 className="text-xl font-black text-slate-800">Operational Excellence</h3>
                        <span className="text-[10px] font-black text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full uppercase tracking-widest">Efficiency 98%</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                        <PerformanceItem label="Total Engagement" value={totalRides} icon={<FaRoute />} color="blue" description="All-time active rides" />
                        <PerformanceItem label="Successful Trips" value={completedRidesCount} icon={<FaCheck />} color="emerald" description="Completed bookings" />
                        <PerformanceItem label="Missed Opportunities" value={cancellationCount} icon={<FaTimes />} color="red" description="Cancelled/Rejected" />
                        <PerformanceItem label="Customer Satisfaction" value="4.9" icon={<FaChartLine />} color="indigo" description="Highly rated by users" />
                    </div>

                    <div className="mt-8 pt-6 border-t border-slate-50 flex flex-col sm:flex-row items-center justify-between gap-6">
                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center text-2xl shadow-inner rotate-3">
                                <FaCheckCircle />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-tight">Master Driver Status</p>
                                <p className="text-base font-black text-slate-800">You're in the Top 5% overall!</p>
                            </div>
                        </div>
                        <div className="px-6 py-3 bg-slate-50/50 rounded-2xl border border-slate-100 italic text-[11px] font-bold text-slate-500 text-center sm:text-left shadow-sm">
                            "Excellence is not an act, but a habit."
                        </div>
                    </div>
                </div>

                {/* Promo / CTA Card */}
                <div className="lg:col-span-5 bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-800 p-8 rounded-premium text-white shadow-2xl relative overflow-hidden flex flex-col justify-center border border-white/5 group">
                    <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full -mr-40 -mt-40 blur-[100px] group-hover:scale-110 transition-transform duration-700"></div>
                    <div className="absolute bottom-0 left-0 w-40 h-40 bg-indigo-400/10 rounded-full -ml-20 -mb-20 blur-[80px]"></div>

                    <div className="relative z-10 text-center">
                        <div className="w-24 h-24 bg-white/15 backdrop-blur-xl rounded-[32px] flex items-center justify-center text-white text-4xl mx-auto mb-8 shadow-2xl border border-white/20 rotate-6 group-hover:rotate-0 transition-transform duration-500">
                            <FaCalendarCheck />
                        </div>
                        <h3 className="text-3xl font-black mb-3 tracking-tighter">Maximize Your Gains</h3>
                        <p className="text-indigo-100/80 text-base font-medium mb-10 max-w-[280px] mx-auto leading-relaxed">
                            Check for peak hours and upcoming ride zones to increase revenue.
                        </p>
                        <div className="flex justify-center">
                            <button className="group/btn px-10 py-5 bg-white text-indigo-700 rounded-2xl font-black text-sm uppercase tracking-widest shadow-2xl hover:bg-slate-50 hover:-translate-y-1 active:scale-95 transition-all flex items-center gap-3">
                                Manage Rides <FaRoute className="group-hover/btn:translate-x-1 transition-transform" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const StatCard = ({ title, value, icon, color, unit = "" }) => {
    const colorMap = {
        blue: "bg-blue-50 text-blue-600 border-blue-100 shadow-blue-100/20",
        indigo: "bg-indigo-50 text-indigo-600 border-indigo-100 shadow-indigo-100/20",
        emerald: "bg-emerald-50 text-emerald-600 border-emerald-100 shadow-emerald-100/20",
        purple: "bg-purple-50 text-purple-600 border-purple-100 shadow-purple-100/20",
        rose: "bg-rose-50 text-rose-600 border-rose-100 shadow-rose-100/20",
        red: "bg-red-50 text-red-600 border-red-100 shadow-red-100/20"
    };

    return (
        <div className="bg-white p-7 rounded-premium border border-slate-100 shadow-soft transition-all hover:shadow-premium hover:-translate-y-1.5 group cursor-pointer overflow-hidden relative">
            <div className="absolute -right-2 -top-2 w-20 h-20 bg-slate-50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className={`w-14 h-14 rounded-[22px] flex items-center justify-center text-2xl mb-5 ${colorMap[color]} shadow-inner transition-all duration-500 group-hover:rotate-[360deg] relative z-10`}>
                {icon}
            </div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 relative z-10">{title}</p>
            <h3 className="text-3xl font-black text-slate-800 tracking-tight flex items-baseline gap-1 relative z-10">
                {value}
                {unit && <span className="text-xs text-slate-400 lowercase">{unit}</span>}
            </h3>
        </div>
    );
};

const PerformanceItem = ({ label, value, icon, color, description }) => {
    const colorMap = {
        blue: "bg-blue-50 text-blue-600",
        emerald: "bg-emerald-50 text-emerald-600",
        red: "bg-red-50 text-red-600",
        indigo: "bg-indigo-50 text-indigo-600"
    };

    return (
        <div className="flex items-start gap-4 group p-3 hover:bg-slate-50 rounded-2xl transition-colors cursor-default">
            <div className={`w-12 h-12 shrink-0 rounded-2xl flex items-center justify-center text-xl ${colorMap[color]} shadow-inner group-hover:scale-110 transition-transform`}>
                {icon}
            </div>
            <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-black text-slate-500 uppercase tracking-tighter">{label}</span>
                    <span className="text-xl font-black text-slate-800 tracking-tight">{value}</span>
                </div>
                {description && <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">{description}</p>}
                <div className="w-full h-1.5 bg-slate-100 rounded-full mt-2 overflow-hidden">
                    <div className="h-full bg-current rounded-full transition-all duration-1000" style={{ backgroundColor: 'currentColor', opacity: 0.1, width: '70%' }}></div>
                </div>
            </div>
        </div>
    );
};

export default DriverDashboard;
