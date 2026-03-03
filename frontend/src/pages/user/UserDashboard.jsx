import React, { useState, useEffect } from 'react';
import {
    FaHistory, FaCheckCircle, FaCalendarAlt, FaRupeeSign,
    FaRoute, FaCarSide, FaArrowRight, FaSuitcase
} from 'react-icons/fa';
import {
    BarChart, Bar, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, Cell
} from 'recharts';
import { useAuth } from '../../context/AuthContext';
import { rideService, authService } from '../../services/api';
import { useNavigate } from 'react-router-dom';

const UserDashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [userProfile, setUserProfile] = useState(null);

    useEffect(() => {
        const fetchDashboardData = async () => {
            setLoading(true);
            try {
                const profileResponse = await authService.getProfile();
                if (profileResponse.data.success) {
                    setUserProfile(profileResponse.data.data);
                }
            } catch (err) {
                console.error("Failed to fetch dashboard profile", err);
            }

            try {
                const bookingsResponse = await rideService.getBookingHistory();
                if (bookingsResponse.data && Array.isArray(bookingsResponse.data)) {
                    setBookings(bookingsResponse.data);
                } else if (bookingsResponse.data && bookingsResponse.data.success && Array.isArray(bookingsResponse.data.data)) {
                    setBookings(bookingsResponse.data.data);
                }
            } catch (err) {
                console.error("Failed to fetch dashboard bookings", err);
            } finally {
                setLoading(false);
            }
        };
        fetchDashboardData();
    }, []);

    const displayName = userProfile?.fullName || user?.fullName || 'Traveler';

    // Helper to parse dates
    const parseRideDate = (rideTime) => {
        if (!rideTime) return new Date(0);
        if (Array.isArray(rideTime)) {
            const [year, month, day, hour, minute] = rideTime;
            return new Date(year, month - 1, day, hour, minute);
        }
        return new Date(rideTime);
    };

    const now = new Date();
    const totalRides = bookings.length;
    const upcomingBookings = bookings.filter(b =>
        ['PENDING_APPROVAL', 'PENDING_DRIVER_APPROVAL', 'APPROVED', 'PAYMENT_SUCCESS'].includes(b.status) &&
        parseRideDate(b.rideTime) > now
    );
    const upcomingRidesCount = upcomingBookings.length;
    const completedRidesCount = bookings.filter(b =>
        b.status === 'COMPLETED' ||
        (['PAYMENT_SUCCESS'].includes(b.status) && parseRideDate(b.rideTime) <= now)
    ).length;
    const totalSpent = bookings.reduce((sum, b) => sum + (b.totalPrice || b.amount || 0), 0);
    const activeBooking = upcomingBookings.length > 0 ? upcomingBookings[0] : null;

    // --- Chart Data Calculations ---

    // 1. Spending Chart (Bar) - Last 6 Months
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentMonth = now.getMonth();
    const spendingData = Array.from({ length: 6 }, (_, i) => {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const monthIndex = d.getMonth();
        const monthBookings = bookings.filter(b => {
            const bDate = parseRideDate(b.rideTime);
            return bDate.getMonth() === monthIndex && bDate.getFullYear() === d.getFullYear();
        });
        const spent = monthBookings.reduce((sum, b) => sum + (b.totalPrice || 0), 0);
        return { name: months[monthIndex], value: spent };
    }).reverse();

    // 2. Activity Trend (Area) - Last 7 Days
    const activityTrendData = Array.from({ length: 7 }, (_, i) => {
        const d = new Date(now);
        d.setDate(now.getDate() - i);
        const dayBookings = bookings.filter(b => {
            const bDate = parseRideDate(b.rideTime);
            return bDate.getDate() === d.getDate() && bDate.getMonth() === d.getMonth() && bDate.getFullYear() === d.getFullYear();
        });
        return { name: d.toLocaleDateString([], { weekday: 'short' }), rides: dayBookings.length };
    }).reverse();

    if (loading) {
        return (
            <div className="flex items-center justify-center min-vh-50 py-12">
                <div className="text-slate-400 text-center animate-pulse font-medium">
                    <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    Curating your travel insights...
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6 pb-6">
            {/* 1️⃣ Premium Header */}
            <div className="bg-white p-7 rounded-premium shadow-soft border border-slate-100 flex flex-col md:flex-row justify-between items-center gap-6">
                <div className="flex items-center gap-5 w-full md:w-auto">
                    <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center text-white text-2xl font-black shadow-lg shadow-indigo-100 ring-4 ring-white">
                        {displayName.charAt(0)}
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <h2 className="text-2xl font-black text-slate-800 tracking-tight">Hi, {displayName}!</h2>
                            <span className="bg-indigo-50 text-indigo-600 text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest border border-indigo-100">
                                {userProfile?.role || 'PREMIUM MEMBER'}
                            </span>
                        </div>
                        <p className="text-slate-400 text-sm font-medium mt-0.5 flex items-center gap-1.5 cursor-default">
                            <FaCheckCircle className="text-indigo-500 text-xs" /> Reliable Traveler since 2024
                        </p>
                    </div>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-6 w-full md:w-auto">
                    <button
                        onClick={() => navigate('/user/explore')}
                        className="group bg-indigo-600 text-white px-10 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 flex items-center gap-3 w-full md:w-auto justify-center active:scale-95"
                    >
                        <FaCarSide className="text-base group-hover:scale-110 transition-transform" /> Start a Journey
                    </button>
                </div>
            </div>

            {/* 2️⃣ Summary & Impact Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                <div className="lg:col-span-3 grid grid-cols-1 sm:grid-cols-3 gap-6">
                    <SummaryCard title="Total Travels" value={totalRides} icon={<FaHistory />} color="blue" />
                    <SummaryCard title="Success Rate" value={`${Math.round((completedRidesCount / (totalRides || 1)) * 100)}%`} icon={<FaCheckCircle />} color="emerald" />
                    <SummaryCard title="Upcoming" value={upcomingRidesCount} icon={<FaCalendarAlt />} color="indigo" />
                </div>
                <ImpactCard totalSpent={totalSpent} totalRides={totalRides} />
            </div>

            {/* 3️⃣ Analytics and Quick Actions */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Spending Analysis */}
                <div className="lg:col-span-8 bg-white/80 backdrop-blur-xl p-8 rounded-premium shadow-soft border border-white/40 hover:shadow-premium transition-all">
                    <div className="flex justify-between items-center mb-8">
                        <div>
                            <h3 className="text-xl font-black text-slate-800">Financial Insights</h3>
                            <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mt-1">Spending Pattern (Last 6 Months)</p>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="text-right mr-3">
                                <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Total Investment</p>
                                <p className="text-xl font-black text-indigo-600">₹{totalSpent}</p>
                            </div>
                            <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center text-xl shadow-inner border border-indigo-100/50">
                                <FaRupeeSign />
                            </div>
                        </div>
                    </div>
                    <div className="h-[280px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={spendingData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 10, fontWeight: 800 }} dy={10} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 10, fontWeight: 800 }} tickFormatter={(val) => `₹${val}`} />
                                <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.15)', padding: '15px' }} />
                                <Bar dataKey="value" fill="#6366f1" radius={[8, 8, 0, 0]} barSize={45}>
                                    {spendingData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={index === spendingData.length - 1 ? '#4f46e5' : '#c7d2fe'} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="lg:col-span-4 space-y-6">
                    <h3 className="text-lg font-black text-slate-800 flex items-center gap-2 px-1">
                        Quick Actions
                    </h3>
                    <div className="grid grid-cols-2 gap-4">
                        <QuickActionBtn
                            icon={<FaCarSide />}
                            label="Book Ride"
                            desc="Find a pool"
                            color="indigo"
                            onClick={() => navigate('/user/explore')}
                        />
                        <QuickActionBtn
                            icon={<FaHistory />}
                            label="History"
                            desc="View logs"
                            color="purple"
                            onClick={() => navigate('/user/rides')}
                        />
                        <QuickActionBtn
                            icon={<FaSuitcase />}
                            label="My Trips"
                            desc="Manage active"
                            color="emerald"
                            onClick={() => navigate('/user/rides')}
                        />
                        <QuickActionBtn
                            icon={<FaRoute />}
                            label="Routes"
                            desc="Saved paths"
                            color="blue"
                            onClick={() => { }}
                        />
                    </div>

                    <div className="bg-gradient-to-br from-indigo-600 to-purple-700 p-6 rounded-[32px] text-white shadow-xl shadow-indigo-200/50 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl"></div>
                        <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-1">Refer & Earn</p>
                        <h4 className="text-lg font-black mb-3">Invite Friends</h4>
                        <p className="text-xs text-indigo-100/80 mb-4 leading-relaxed">Share DynamicRide and get ₹50 off on your next journey.</p>
                        <button className="bg-white text-indigo-600 px-6 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-indigo-50 transition-colors">
                            Copy Link
                        </button>
                    </div>
                </div>
            </div>

            {/* 4️⃣ Recent Activity & Active Trip */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Recent Activity Table */}
                <div className="lg:col-span-12 bg-white p-8 rounded-premium shadow-soft border border-slate-100 overflow-hidden">
                    <div className="flex justify-between items-center mb-8">
                        <div>
                            <h3 className="text-xl font-black text-slate-800">Recent Activity</h3>
                            <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mt-1">Your latest travel logs</p>
                        </div>
                        <button onClick={() => navigate('/user/rides')} className="text-indigo-600 text-[10px] font-black uppercase tracking-widest hover:underline">
                            View All Activity
                        </button>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-50">
                                    <th className="pb-4 pl-2 text-center">Date</th>
                                    <th className="pb-4">Route</th>
                                    <th className="pb-4">Driver</th>
                                    <th className="pb-4">Status</th>
                                    <th className="pb-4 text-right pr-2">Fare</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {bookings.slice(0, 5).map((booking, idx) => (
                                    <tr key={idx} className="group hover:bg-slate-50/50 transition-colors">
                                        <td className="py-5 pl-2">
                                            <div className="text-center">
                                                <p className="text-xs font-black text-slate-800">{new Date(parseRideDate(booking.rideTime)).toLocaleDateString([], { day: '2-digit', month: 'short' })}</p>
                                                <p className="text-[9px] font-bold text-slate-400 uppercase">{new Date(parseRideDate(booking.rideTime)).getFullYear()}</p>
                                            </div>
                                        </td>
                                        <td className="py-5">
                                            <div className="flex items-center gap-3">
                                                <p className="text-xs font-black text-slate-700">{booking.sourceCity || booking.source?.split(',')[0]}</p>
                                                <FaArrowRight className="text-[8px] text-slate-300" />
                                                <p className="text-xs font-black text-slate-700">{booking.destinationCity || booking.destination?.split(',')[0]}</p>
                                            </div>
                                        </td>
                                        <td className="py-5">
                                            <div className="flex items-center gap-3">
                                                <div className="w-7 h-7 bg-slate-100 rounded-lg flex items-center justify-center text-[10px] font-black text-slate-500">
                                                    {booking.driverName?.charAt(0)}
                                                </div>
                                                <p className="text-xs font-bold text-slate-600">{booking.driverName}</p>
                                            </div>
                                        </td>
                                        <td className="py-5">
                                            <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${['PAYMENT_SUCCESS', 'APPROVED'].includes(booking.status)
                                                ? 'bg-emerald-50 text-emerald-600 border-emerald-100'
                                                : ['PENDING_APPROVAL', 'PENDING_DRIVER_APPROVAL'].includes(booking.status)
                                                    ? 'bg-amber-50 text-amber-600 border-amber-100'
                                                    : 'bg-slate-50 text-slate-400 border-slate-100'
                                                }`}>
                                                {booking.status?.replace(/_/g, ' ')}
                                            </span>
                                        </td>
                                        <td className="py-5 text-right pr-2">
                                            <p className="text-sm font-black text-slate-800">₹{booking.totalPrice || booking.amount}</p>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {bookings.length === 0 && (
                            <div className="py-12 text-center">
                                <p className="text-xs font-black text-slate-300 uppercase tracking-widest">No activities recorded yet</p>
                            </div>
                        )}
                    </div>
                </div>

                <div className="lg:col-span-5">
                    <h3 className="text-lg font-black text-slate-800 mb-4 flex items-center gap-2">
                        Active Trip
                    </h3>
                    {activeBooking ? (
                        <div className="bg-gradient-to-br from-slate-900 to-slate-800 p-8 rounded-[32px] text-white shadow-2xl relative overflow-hidden group border border-white/5 h-full">
                            <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-500/10 rounded-full -mr-24 -mt-24 blur-3xl"></div>

                            <div className="relative z-10 space-y-8 flex flex-col justify-between h-full">
                                <div className="space-y-6">
                                    <div className="flex justify-between items-center">
                                        <span className="px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
                                            {activeBooking.status}
                                        </span>
                                        <div className="text-right">
                                            <p className="text-2xl font-black tracking-tighter italic">₹{activeBooking.totalPrice}</p>
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <div className="flex items-center gap-4">
                                            <div className="w-2.5 h-2.5 rounded-full bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.5)]"></div>
                                            <span className="text-xl font-black tracking-tight">{activeBooking.sourceCity || activeBooking.source?.split(',')[0]}</span>
                                        </div>
                                        <div className="h-8 w-0.5 bg-slate-700 ml-1 border-l border-dashed border-slate-600"></div>
                                        <div className="flex items-center gap-4">
                                            <div className="w-2.5 h-2.5 rounded-full bg-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.5)]"></div>
                                            <span className="text-xl font-black tracking-tight">{activeBooking.destinationCity || activeBooking.destination?.split(',')[0]}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-6 border-t border-white/5 flex items-center justify-between mt-auto">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center font-black text-indigo-300 text-lg shadow-inner italic">
                                            {activeBooking.driverName?.charAt(0) || 'D'}
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Assigned Driver</p>
                                            <p className="text-sm font-bold text-slate-100">{activeBooking.driverName}</p>
                                        </div>
                                    </div>
                                    <button onClick={() => navigate('/user/rides')} className="w-10 h-10 bg-white/5 hover:bg-white/10 rounded-xl flex items-center justify-center transition-colors group/btn">
                                        <FaArrowRight className="text-slate-400 group-hover/btn:translate-x-1 transition-transform" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="h-full py-16 border border-dashed border-slate-200 rounded-[32px] text-center bg-slate-50/50 flex flex-col items-center justify-center group cursor-pointer hover:bg-slate-50 transition-colors" onClick={() => navigate('/user/explore')}>
                            <div className="w-20 h-20 bg-white rounded-3xl shadow-soft flex items-center justify-center text-slate-200 text-4xl mb-6 group-hover:scale-110 group-hover:rotate-6 transition-transform">
                                <FaSuitcase />
                            </div>
                            <p className="text-xs font-black text-slate-400 uppercase tracking-widest">No ongoing journeys</p>
                            <span className="mt-3 text-indigo-600 text-[10px] font-black uppercase tracking-widest underline decoration-indigo-200 underline-offset-4">Plan a new trip</span>
                        </div>
                    )}
                </div>

                <div className="lg:col-span-7 bg-gradient-to-br from-slate-900 via-indigo-950 to-indigo-900 p-10 rounded-[32px] text-white relative overflow-hidden flex items-center shadow-premium group border border-white/5 min-h-[300px]">
                    <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full -mr-48 -mt-48 blur-[120px] group-hover:scale-110 transition-transform duration-700"></div>
                    <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500/10 rounded-full -ml-32 -mb-32 blur-[100px]"></div>

                    <div className="relative z-10 w-full">
                        <h3 className="text-4xl font-black mb-4 tracking-tighter">Your next story awaits...</h3>
                        <p className="text-indigo-200/70 text-lg font-medium mb-10 max-w-sm leading-relaxed">
                            Join over 5,000 travelers sharing sustainable rides every single day.
                        </p>
                        <div className="flex flex-wrap gap-5">
                            <button onClick={() => navigate('/user/explore')} className="bg-white text-slate-900 px-10 py-5 rounded-2xl font-black text-xs uppercase tracking-[0.15em] shadow-2xl hover:-translate-y-1 transition-all active:scale-95">
                                Browse Rides
                            </button>
                            <button onClick={() => navigate('/user/rides')} className="bg-white/5 backdrop-blur-md border border-white/10 text-white px-10 py-5 rounded-2xl font-black text-xs uppercase tracking-[0.15em] hover:bg-white/10 transition-all">
                                Travel Log
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- New Helper Components ---

const QuickActionBtn = ({ icon, label, desc, color, onClick }) => {
    const colorMap = {
        indigo: "text-indigo-600 bg-indigo-50 hover:bg-indigo-100",
        purple: "text-purple-600 bg-purple-50 hover:bg-purple-100",
        emerald: "text-emerald-600 bg-emerald-50 hover:bg-emerald-100",
        blue: "text-blue-600 bg-blue-50 hover:bg-blue-100"
    };

    return (
        <button
            onClick={onClick}
            className="p-5 bg-white rounded-3xl border border-slate-100 shadow-soft hover:shadow-premium hover:-translate-y-1 transition-all text-left flex flex-col gap-4 group active:scale-95"
        >
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg shadow-inner ${colorMap[color]}`}>
                {icon}
            </div>
            <div>
                <p className="text-xs font-black text-slate-800 tracking-tight">{label}</p>
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">{desc}</p>
            </div>
        </button>
    );
};

const ImpactCard = ({ totalSpent, totalRides }) => {
    const co2Saved = totalRides * 4.2; // Mock calculation
    const treesEquivalent = Math.floor(co2Saved / 1.5);

    return (
        <div className="bg-slate-900 p-7 rounded-[32px] text-white shadow-xl relative overflow-hidden group border border-white/5">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full -mr-16 -mt-16 blur-2xl"></div>
            <div className="relative z-10 flex flex-col justify-between h-full">
                <div>
                    <div className="flex items-center gap-2 mb-4">
                        <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center text-xs">
                            🌱
                        </div>
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-400">Eco Impact</p>
                    </div>
                    <div className="space-y-1">
                        <h3 className="text-3xl font-black tracking-tight">{co2Saved.toFixed(1)}kg</h3>
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">CO2 Emissions Saved</p>
                    </div>
                </div>
                <div className="pt-5 border-t border-white/5 mt-5">
                    <p className="text-[10px] font-bold text-slate-400 italic">Equivalent to planting {treesEquivalent} trees this year.</p>
                </div>
            </div>
        </div>
    );
};

const SummaryCard = ({ title, value, icon, color }) => {
    const colorMap = {
        blue: "bg-blue-50 text-blue-600 border-blue-100",
        emerald: "bg-emerald-50 text-emerald-600 border-emerald-100",
        indigo: "bg-indigo-50 text-indigo-600 border-indigo-100",
        purple: "bg-purple-50 text-purple-600 border-purple-100"
    };

    return (
        <div className="bg-white p-7 rounded-[24px] border border-slate-100 shadow-soft transition-all hover:shadow-premium hover:-translate-y-1.5 group cursor-default">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl mb-5 ${colorMap[color]} shadow-inner transition-transform group-hover:scale-110`}>
                {icon}
            </div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">{title}</p>
            <h3 className="text-3xl font-black text-slate-800 tracking-tight">{value}</h3>
        </div>
    );
};

export default UserDashboard;
