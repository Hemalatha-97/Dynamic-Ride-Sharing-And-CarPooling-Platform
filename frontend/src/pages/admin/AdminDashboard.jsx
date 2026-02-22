import React, { useState, useEffect } from 'react';
import { FaUsers, FaCar, FaClipboardList, FaChartLine, FaArrowUp, FaArrowDown, FaRegClock } from 'react-icons/fa';
import { adminService } from '../../services/api';

// Native Time Ago implementation for efficiency (No external deps)
const timeAgo = (dateString) => {
    if (!dateString) return 'Just now';
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now - date) / 1000);

    if (seconds < 60) return 'Just now';

    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + " years ago";
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + " months ago";
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + " days ago";
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + " hours ago";
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + " mins ago";
    return Math.floor(seconds) + " seconds ago";
};

// Simple Area Chart Component
const AreaChart = ({ data, color }) => {
    const max = Math.max(...data);
    const min = 0;
    const range = max - min;
    const width = 100;
    const height = 40;

    // Generate path data
    const points = data.map((val, i) => {
        const x = (i / (data.length - 1)) * width;
        const y = height - ((val - min) / range) * height; // Invert Y because SVG header is top-left
        return `${x},${y}`;
    }).join(' ');

    return (
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full overflow-visible" preserveAspectRatio="none">
            <defs>
                <linearGradient id={`gradient-${color}`} x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor={color} stopOpacity="0.2" />
                    <stop offset="100%" stopColor={color} stopOpacity="0" />
                </linearGradient>
            </defs>
            {/* Area Fill */}
            <path
                d={`M0,${height} ${points} ${width},${height} Z`}
                fill={`url(#gradient-${color})`}
                stroke="none"
            />
            {/* Line Stroke */}
            <polyline
                points={points}
                fill="none"
                stroke={color}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
};

const AdminDashboard = () => {
    const [stats, setStats] = useState({
        totalUsers: 0,
        activeDrivers: 0,
        pendingApprovals: 0,
        totalRevenue: 0
    });
    const [activity, setActivity] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const statsRes = await adminService.getStats();
                if (statsRes.data) setStats(statsRes.data);
            } catch (error) {
                console.error("Failed to fetch dashboard stats", error);
            }

            try {
                const activityRes = await adminService.getRecentActivity();
                if (activityRes.data) setActivity(activityRes.data);
            } catch (error) {
                console.error("Failed to fetch recent activity", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const statCards = [
        { title: 'Total Users', value: stats.totalUsers, icon: <FaUsers />, color: 'text-blue-600', bg: 'bg-blue-100', trend: '+12%', trendUp: true, chartData: [10, 20, 15, 25, 30, 40, 35] },
        { title: 'Active Drivers', value: stats.activeDrivers, icon: <FaCar />, color: 'text-green-600', bg: 'bg-green-100', trend: '+5%', trendUp: true, chartData: [5, 8, 12, 10, 15, 18, 20] },
        { title: 'Pending', value: stats.pendingApprovals, icon: <FaClipboardList />, color: 'text-orange-600', bg: 'bg-orange-100', trend: '-2%', trendUp: false, chartData: [10, 8, 6, 5, 7, 4, 2] },
    ];

    if (loading) {
        return <div className="text-slate-500 text-center mt-20 animate-pulse">Loading dashboard...</div>;
    }

    return (
        <div className="flex flex-col gap-8">
            <h1 className="text-3xl font-black text-slate-800">Overview</h1>

            {/* Stats Cards - Grid of 3 */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {statCards.map((stat, index) => (
                    <div key={index} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 transition-all hover:shadow-md hover:-translate-y-1 group">
                        <div className="flex justify-between items-start mb-4">
                            <div className={`p-3 rounded-xl ${stat.bg} ${stat.color} text-xl shadow-sm`}>
                                {stat.icon}
                            </div>
                            <span className={`text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1 ${stat.trendUp ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                                {stat.trendUp ? <FaArrowUp size={10} /> : <FaArrowDown size={10} />}
                                {stat.trend}
                            </span>
                        </div>
                        <h3 className="text-3xl font-black text-slate-800 mb-1">{stat.value}</h3>
                        <p className="text-slate-500 text-sm font-medium mb-4">{stat.title}</p>

                        {/* Mini Sparkline Chart */}
                        <div className="h-10 w-full opacity-50 group-hover:opacity-100 transition-opacity">
                            <AreaChart data={stat.chartData} color={stat.color.replace('text-', '#').replace('-600', '')} />
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Analytics Chart */}
                <div className="lg:col-span-2 bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
                    <div className="flex justify-between items-center mb-8">
                        <div>
                            <h3 className="text-xl font-bold text-slate-800">User Growth</h3>
                            <p className="text-slate-400 text-sm">New registrations over time</p>
                        </div>
                        <select className="bg-slate-50 border border-slate-200 rounded-lg text-sm px-3 py-1 outline-none text-slate-600 hover:bg-slate-100 transition">
                            <option>This Week</option>
                            <option>This Month</option>
                            <option>This Year</option>
                        </select>
                    </div>

                    <div className="h-72 w-full relative group">
                        {/* SVG Area Chart for Main Dashboard - Enhanced */}
                        <svg viewBox="0 0 800 300" className="w-full h-full overflow-visible" preserveAspectRatio="none">
                            <defs>
                                <linearGradient id="mainChartGradient" x1="0" x2="0" y1="0" y2="1">
                                    <stop offset="0%" stopColor="#6366f1" stopOpacity="0.4" />
                                    <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
                                </linearGradient>
                                <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                                    <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                                    <feMerge>
                                        <feMergeNode in="coloredBlur" />
                                        <feMergeNode in="SourceGraphic" />
                                    </feMerge>
                                </filter>
                            </defs>
                            {/* Grid Lines */}
                            {[0, 75, 150, 225, 300].map(y => (
                                <line key={y} x1="0" y1={y} x2="800" y2={y} stroke="#f1f5f9" strokeWidth="1" />
                            ))}
                            {/* Chart Data Path - Smooth Curve */}
                            <path
                                d="M0,300 L0,250 C100,240 200,280 300,180 S500,80 600,120 S700,160 800,60 L800,300 Z"
                                fill="url(#mainChartGradient)"
                                className="transition-all duration-1000 ease-in-out"
                            />
                            <path
                                d="M0,250 C100,240 200,280 300,180 S500,80 600,120 S700,160 800,60"
                                fill="none"
                                stroke="#6366f1"
                                strokeWidth="4"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                filter="url(#glow)"
                                className="transition-all duration-1000 ease-in-out"
                            />
                            {/* Hover Tooltip Circles (Mock Interaction) */}
                            <circle cx="300" cy="180" r="6" fill="#fff" stroke="#6366f1" strokeWidth="3" className="opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                            <circle cx="600" cy="120" r="6" fill="#fff" stroke="#6366f1" strokeWidth="3" className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-75" />
                        </svg>
                        {/* X-Axis Labels */}
                        <div className="flex justify-between text-xs text-slate-400 font-bold mt-4 px-2 tracking-wide uppercase">
                            <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
                        </div>
                    </div>
                </div>

                {/* Recent Activity Feed - Real Data */}
                <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 flex flex-col">
                    <h3 className="text-xl font-bold text-slate-800 mb-6">Recent Activity</h3>
                    <div className="space-y-6 overflow-y-auto max-h-[350px] pr-2 custom-scrollbar">
                        {activity.length === 0 ? (
                            <div className="text-slate-400 text-sm text-center py-10">No recent activity</div>
                        ) : (
                            activity.map((item, i) => (
                                <div key={i} className="flex gap-4 group cursor-pointer p-2 rounded-xl hover:bg-slate-50 transition">
                                    <div className={`w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center text-sm font-bold ${item.type.includes('User') ? 'bg-blue-100 text-blue-600' : 'bg-green-100 text-green-600'
                                        }`}>
                                        {item.type.includes('User') ? 'U' : 'D'}
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-slate-800 group-hover:text-primary transition">{item.type}</p>
                                        <p className="text-xs text-slate-500 mt-0.5">{item.description}</p>
                                        <p className="text-xs text-slate-400 flex items-center gap-1 mt-1">
                                            <FaRegClock size={10} />
                                            {timeAgo(item.timestamp)}
                                        </p>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
