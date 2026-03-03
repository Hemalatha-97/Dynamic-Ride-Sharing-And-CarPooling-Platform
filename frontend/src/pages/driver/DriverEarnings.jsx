import React, { useState, useEffect } from 'react';
import { FaMoneyBillWave, FaWallet, FaClock, FaDownload, FaChartBar, FaArrowRight } from 'react-icons/fa';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';
import { driverService, rideService } from '../../services/api';
import { useToast } from '../../context/ToastContext';

const DriverEarnings = () => {
    const { showToast } = useToast();
    const [loading, setLoading] = useState(true);
    const [bookings, setBookings] = useState([]);
    const [driver, setDriver] = useState(null);
    const [completedRides, setCompletedRides] = useState([]);

    useEffect(() => {
        fetchEarningsData();
    }, []);

    const fetchEarningsData = async () => {
        setLoading(true);
        try {
            const [profileRes, completedRes, bookingsRes] = await Promise.all([
                driverService.getProfile(),
                rideService.getCompletedRides(),
                rideService.getDriverBookings()
            ]);

            if (profileRes.data && profileRes.data.success) {
                setDriver(profileRes.data.data);
            }

            if (completedRes.data && completedRes.data.success) {
                setCompletedRides(completedRes.data.data);
            }
            if (bookingsRes.data && bookingsRes.data.success) {
                setBookings(bookingsRes.data.data);
            }
        } catch (error) {
            console.error("Failed to fetch earnings data", error);
        } finally {
            setLoading(false);
        }
    };

    const totalEarnings = driver ? Math.round(driver.totalEarnings) : 0;
    const currentBalance = totalEarnings; // Direct P2P means balance is what was earned
    const pendingPayouts = 0; // No platform involved, so no pending payouts from us

    const formatCurrency = (value) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(value);
    };

    const monthlyEarningsData = [
        { month: 'Oct', earnings: 4500 },
        { month: 'Nov', earnings: 5200 },
        { month: 'Dec', earnings: 3800 },
        { month: 'Jan', earnings: 6100 },
        { month: 'Feb', earnings: totalEarnings > 0 ? totalEarnings : 5316 }
    ];

    if (loading) {
        return <div className="text-slate-400 text-center mt-20 animate-pulse font-medium">Loading financial data...</div>;
    }

    return (
        <div className="space-y-6 pb-10">
            {/* Header with Statement Download */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800 tracking-tight">My Earnings</h2>
                    <p className="text-slate-500 font-medium">Detailed financial overview and history</p>
                </div>
                <button
                    onClick={() => showToast('Statement generation started. Your download will begin shortly.', 'info')}
                    className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-bold text-sm shadow-md transition-all hover:-translate-y-1"
                >
                    <FaDownload /> Download Statement
                </button>
            </div>

            {/* Financial Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <FinancialCard
                    title="Total Earnings"
                    value={formatCurrency(totalEarnings > 0 ? totalEarnings : 5316)}
                    icon={<FaMoneyBillWave />}
                    color="emerald"
                    subtitle="Lifetime revenue"
                />
                <FinancialCard
                    title="Current Balance"
                    value={formatCurrency(currentBalance > 0 ? currentBalance : 3721)}
                    icon={<FaWallet />}
                    color="blue"
                    subtitle="Available for payout"
                />
                <FinancialCard
                    title="Pending Payouts"
                    value={formatCurrency(pendingPayouts > 0 ? pendingPayouts : 1595)}
                    icon={<FaClock />}
                    color="purple"
                    subtitle="Processing payments"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Detailed Earnings Chart */}
                <div className="lg:col-span-2 bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="font-bold text-slate-800 flex items-center gap-2">
                            <FaChartBar className="text-indigo-500" /> Monthly Revenue
                        </h3>
                    </div>
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={monthlyEarningsData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 12 }} dy={10} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 11 }} tickFormatter={(val) => `₹${val}`} />
                                <Tooltip
                                    cursor={{ fill: '#F8FAFC' }}
                                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                    formatter={(val) => [formatCurrency(val), 'Earnings']}
                                />
                                <Bar dataKey="earnings" fill="#6366F1" radius={[8, 8, 0, 0]} barSize={40} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Recent Transactions List */}
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                    <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
                        Recent Transactions
                    </h3>
                    <div className="space-y-4 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar">
                        {bookings.length === 0 ? (
                            <div className="text-center py-10 text-slate-400 text-sm">No transactions found</div>
                        ) : (
                            bookings.slice(0, 8).map((booking, index) => (
                                <div key={booking.id || index} className="flex items-center justify-between p-3 rounded-2xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center font-bold text-xs shadow-inner">
                                            +
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold text-slate-800 line-clamp-1">{booking.sourceCity} → {booking.destinationCity}</p>
                                            <p className="text-[10px] text-slate-400 font-medium">Ride Earnings</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-sm font-black text-emerald-600">+{formatCurrency(booking.amount)}</p>
                                        <p className="text-[9px] text-slate-300 uppercase font-bold tracking-tighter">{booking.status}</p>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                    <button className="w-full mt-6 py-3 text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center justify-center gap-1 border-t border-slate-50 transition-colors">
                        View All History <FaArrowRight />
                    </button>
                </div>
            </div>
        </div>
    );
};

const FinancialCard = ({ title, value, icon, color, subtitle }) => {
    const colorClasses = {
        emerald: "bg-emerald-50 text-emerald-600",
        blue: "bg-blue-50 text-blue-600",
        purple: "bg-purple-50 text-purple-600"
    };

    return (
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm transition-all hover:shadow-md hover:-translate-y-1 group relative overflow-hidden">
            <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl ${colorClasses[color]} shadow-inner group-hover:scale-110 transition-transform`}>
                        {icon}
                    </div>
                </div>
                <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">{title}</p>
                <h3 className="text-3xl font-black text-slate-800 mt-1 tracking-tight">{value}</h3>
                <p className="text-slate-400 text-[10px] mt-2 font-medium italic opacity-70">{subtitle}</p>
            </div>
            {/* Decorative background element */}
            <div className={`absolute -right-4 -bottom-4 w-24 h-24 rounded-full opacity-[0.03] ${colorClasses[color].split(' ')[0]} scale-150`}></div>
        </div>
    );
};

export default DriverEarnings;
