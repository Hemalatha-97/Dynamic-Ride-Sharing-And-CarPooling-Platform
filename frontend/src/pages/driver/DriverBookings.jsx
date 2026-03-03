import React, { useState, useEffect } from 'react';
import { FaCalendarCheck, FaUser, FaPhone, FaEnvelope, FaMapMarkerAlt, FaUsers, FaCheck, FaTimes, FaMoneyBillWave } from 'react-icons/fa';
import { rideService } from '../../services/api';
import { useToast } from '../../context/ToastContext';

const DriverBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('PENDING_APPROVAL');
    const [actionLoading, setActionLoading] = useState(false);
    const { showToast } = useToast();

    const tabs = [
        { id: 'PENDING_APPROVAL', label: 'Requested Rides' },
        { id: 'APPROVED', label: 'Approved (Awaiting Payment)' },
        { id: 'PAYMENT_SUCCESS', label: 'Confirmed Rides' },
        { id: 'REJECTED', label: 'Rejected' },
        { id: 'COMPLETED', label: 'Completed' }
    ];

    useEffect(() => {
        fetchBookings();
        const interval = setInterval(fetchBookings, 15000);
        return () => clearInterval(interval);
    }, []);

    const fetchBookings = async () => {
        try {
            const response = await rideService.getDriverBookings();
            if (response.data && response.data.success && Array.isArray(response.data.data)) {
                setBookings(response.data.data);
            } else if (Array.isArray(response.data)) {
                setBookings(response.data);
            }
        } catch (error) {
            console.error("Failed to fetch driver bookings", error);
        } finally {
            setLoading(false);
        }
    };

    const handleAction = async (bookingId, action) => {
        setActionLoading(true);
        try {
            if (action === 'approve') {
                await rideService.approveBooking(bookingId);
                showToast('Booking approved successfully!', 'success');
            } else {
                await rideService.rejectBooking(bookingId);
            }
            await fetchBookings();
        } catch (error) {
            console.error(`Failed to ${action} booking`, error);
            showToast(`Failed to ${action} booking. Please try again.`, 'error');
        } finally {
            setActionLoading(false);
        }
    };

    const [expandedIds, setExpandedIds] = useState([]);

    const toggleExpand = (id) => {
        setExpandedIds(prev =>
            prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
        );
    };

    const filteredBookings = bookings.filter(b => {
        if (activeTab === 'PENDING_APPROVAL') {
            return b.status === 'PENDING_APPROVAL' || b.status === 'PENDING_DRIVER_APPROVAL';
        }
        return b.status === activeTab;
    });

    if (loading) {
        return <div className="text-center py-20 text-slate-400 animate-pulse font-medium">Loading requests...</div>;
    }

    return (
        <div className="space-y-6 pb-10">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-slate-800 tracking-tight flex items-center gap-3">
                    <FaCalendarCheck className="text-blue-500" /> Ride Requests
                    <span className="bg-blue-100 text-blue-600 px-3 py-1 rounded-full text-sm font-bold">
                        {bookings.length}
                    </span>
                </h2>
            </div>

            {/* Tabs Navigation */}
            <div className="flex border-b border-slate-100 overflow-x-auto custom-scrollbar no-scrollbar pb-1">
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`px-4 py-3 text-sm font-bold whitespace-nowrap transition-all relative ${activeTab === tab.id
                            ? 'text-blue-600'
                            : 'text-slate-400 hover:text-slate-600'
                            }`}
                    >
                        {tab.label}
                        {bookings.filter(b => b.status === tab.id || (tab.id === 'PENDING_APPROVAL' && b.status === 'PENDING_DRIVER_APPROVAL')).length > 0 && (
                            <span className={`ml-2 px-2 py-0.5 rounded-full text-[10px] ${activeTab === tab.id ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500'
                                }`}>
                                {bookings.filter(b => b.status === tab.id || (tab.id === 'PENDING_APPROVAL' && b.status === 'PENDING_DRIVER_APPROVAL')).length}
                            </span>
                        )}
                        {activeTab === tab.id && (
                            <div className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600 rounded-t-full" />
                        )}
                    </button>
                ))}
            </div>

            {/* Bookings List */}
            {filteredBookings.length === 0 ? (
                <div className="bg-white p-20 rounded-3xl shadow-sm border border-slate-100 text-center">
                    <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-200 text-3xl">
                        <FaCalendarCheck />
                    </div>
                    <h3 className="text-xl font-bold text-slate-700">No {tabs.find(t => t.id === activeTab).label.toLowerCase()}</h3>
                    <p className="text-slate-400 mt-2 max-w-xs mx-auto">Requests in this category will appear here once they are received or processed.</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {filteredBookings.map((booking) => {
                        const isExpanded = expandedIds.includes(booking.id);
                        return (
                            <div key={booking.id} className={`bg-white border rounded-2xl overflow-hidden transition-all duration-300 ${isExpanded ? 'shadow-lg border-blue-200' : 'border-slate-100 hover:border-slate-300'}`}>
                                {/* Compact Row */}
                                <div
                                    className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer hover:bg-slate-50/50"
                                    onClick={() => toggleExpand(booking.id)}
                                >
                                    <div className="flex items-center gap-4 flex-1">
                                        <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 text-sm font-black shrink-0">
                                            {booking.passengerName?.charAt(0) || 'P'}
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-slate-800 text-sm">{booking.passengerName}</h4>
                                            <p className="text-[10px] text-slate-400 font-medium truncate max-w-[200px]">
                                                {booking.pickupLocation || booking.source} → {booking.dropLocation || booking.destination}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-6 justify-between md:justify-end">
                                        <div className="flex items-center gap-4">
                                            <div className="text-center min-w-[50px]">
                                                <div className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Seats</div>
                                                <div className="text-sm font-black text-slate-700">{booking.seatsBooked}</div>
                                            </div>
                                            <div className="text-center min-w-[70px]">
                                                <div className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Fare</div>
                                                <div className="text-sm font-black text-emerald-600">₹{Math.round(booking.amount)}</div>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-4">
                                            <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border ${(booking.status === 'PENDING_APPROVAL' || booking.status === 'PENDING_DRIVER_APPROVAL') ? 'bg-indigo-50 text-indigo-600 border-indigo-100' :
                                                (booking.status === 'PAYMENT_SUCCESS') ? 'bg-green-50 text-green-600 border-green-100' :
                                                    booking.status === 'APPROVED' ? 'bg-blue-50 text-blue-600 border-blue-100' :
                                                        'bg-slate-50 text-slate-400 border-slate-100'
                                                }`}>
                                                {(booking.status === 'PENDING_APPROVAL' || booking.status === 'PENDING_DRIVER_APPROVAL') ? 'PENDING' : booking.status.replace(/_/g, ' ')}
                                            </span>

                                            <button className={`w-8 h-8 rounded-full flex items-center justify-center transition-transform duration-300 ${isExpanded ? 'bg-slate-100 rotate-180' : 'bg-slate-50'}`}>
                                                <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                                                </svg>
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                {/* Expanded Details */}
                                {isExpanded && (
                                    <div className="px-5 pb-5 pt-2 border-t border-slate-50 bg-slate-50/20 grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-top-2 duration-300">
                                        <div className="space-y-4">
                                            <div className="flex items-start gap-3">
                                                <div className="mt-1 w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
                                                    <FaMapMarkerAlt className="text-blue-500 text-[10px]" />
                                                </div>
                                                <div>
                                                    <p className="text-[9px] uppercase font-bold text-slate-400 tracking-widest">Pickup</p>
                                                    <p className="text-xs font-bold text-slate-700">{booking.pickupLocation || booking.source}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-start gap-3">
                                                <div className="mt-1 w-5 h-5 rounded-full bg-red-100 flex items-center justify-center shrink-0">
                                                    <FaMapMarkerAlt className="text-red-500 text-[10px]" />
                                                </div>
                                                <div>
                                                    <p className="text-[9px] uppercase font-bold text-slate-400 tracking-widest">Dropoff</p>
                                                    <p className="text-xs font-bold text-slate-700">{booking.dropLocation || booking.destination}</p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex flex-col justify-between gap-4">
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="bg-white p-3 rounded-xl border border-slate-100">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <FaEnvelope className="text-blue-400 text-xs" />
                                                        <p className="text-[9px] uppercase font-bold text-slate-400 tracking-widest">Email</p>
                                                    </div>
                                                    <p className="text-xs font-bold text-slate-700 truncate">{booking.passengerEmail}</p>
                                                </div>
                                                <div className="bg-white p-3 rounded-xl border border-slate-100">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <FaPhone className="text-blue-400 text-xs" />
                                                        <p className="text-[9px] uppercase font-bold text-slate-400 tracking-widest">Phone</p>
                                                    </div>
                                                    <p className="text-xs font-bold text-slate-700">{booking.passengerPhone}</p>
                                                </div>
                                            </div>

                                            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                                                <div className="flex items-center gap-4">
                                                    <div>
                                                        <p className="text-[8px] uppercase font-bold text-slate-400 tracking-widest">Payment Mode</p>
                                                        <p className="text-[10px] font-black text-slate-600">{booking.paymentMode || 'Not Selected'}</p>
                                                    </div>
                                                    <div>
                                                        <p className="text-[8px] uppercase font-bold text-slate-400 tracking-widest">Status</p>
                                                        <p className={`text-[10px] font-black uppercase ${booking.paymentStatus === 'PAID' ? 'text-emerald-600' : 'text-slate-400'}`}>
                                                            {booking.paymentStatus || 'PENDING'}
                                                        </p>
                                                    </div>
                                                </div>

                                                {activeTab === 'PENDING_APPROVAL' && (
                                                    <div className="flex gap-2">
                                                        <button
                                                            onClick={(e) => { e.stopPropagation(); handleAction(booking.id, 'reject'); }}
                                                            disabled={actionLoading}
                                                            className="px-4 py-2 rounded-xl text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 transition-colors disabled:opacity-50"
                                                        >
                                                            Reject
                                                        </button>
                                                        <button
                                                            onClick={(e) => { e.stopPropagation(); handleAction(booking.id, 'approve'); }}
                                                            disabled={actionLoading}
                                                            className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-md transition-all active:scale-95 disabled:opacity-50"
                                                        >
                                                            Approve Request
                                                        </button>
                                                    </div>
                                                )}

                                                {activeTab === 'APPROVED' && (
                                                    <div className="bg-blue-50 px-4 py-2 rounded-xl flex items-center gap-2 text-[10px] font-bold text-blue-600 border border-blue-100">
                                                        <FaMoneyBillWave className="shrink-0" />
                                                        <span>Awaiting passenger payment confirmation.</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default DriverBookings;
