import React, { useState, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { FaCar, FaArrowRight, FaCalendarCheck, FaUser, FaRoute } from 'react-icons/fa';
import { rideService } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import StatusModal from '../../components/common/StatusModal';

const DriverRides = () => {
    const [myRides, setMyRides] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('upcoming');
    const { showToast } = useToast();
    const [confirmModal, setConfirmModal] = useState({ isOpen: false, rideId: null });

    useEffect(() => {
        fetchRides();
    }, [activeTab]);

    const fetchRides = async () => {
        setLoading(true);
        try {
            const response = activeTab === 'upcoming'
                ? await rideService.getUpcomingRides()
                : await rideService.getCompletedRides();

            if (response.data && response.data.success && Array.isArray(response.data.data)) {
                setMyRides(response.data.data);
            } else if (Array.isArray(response.data)) {
                setMyRides(response.data);
            }
        } catch (error) {
            console.error("Failed to fetch rides", error);
        } finally {
            setLoading(false);
        }
    };

    const handleCancelRide = async (rideId) => {
        setConfirmModal({ isOpen: true, rideId });
    };

    const executeCancelRide = async () => {
        const rideId = confirmModal.rideId;
        setConfirmModal({ isOpen: false, rideId: null });

        try {
            const response = await rideService.cancelRide(rideId);
            if (response.data && response.data.success) {
                showToast('Ride cancelled successfully.', 'info');
                fetchRides();
            }
        } catch (error) {
            console.error("Ride cancellation failed", error);
            showToast("Failed to cancel ride. Please try again.", 'error');
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                    <FaCar className="text-primary" /> My Rides ({myRides.length})
                </h2>

                <div className="flex bg-slate-100 p-1 rounded-xl">
                    <button
                        onClick={() => setActiveTab('upcoming')}
                        className={`px-4 py-2 rounded-lg text-sm font-bold transition ${activeTab === 'upcoming' ? 'bg-white text-primary shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        Upcoming
                    </button>
                    <button
                        onClick={() => setActiveTab('completed')}
                        className={`px-4 py-2 rounded-lg text-sm font-bold transition ${activeTab === 'completed' ? 'bg-white text-primary shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        Completed
                    </button>
                </div>
            </div>

            <div className="space-y-4">
                {loading ? (
                    <div className="text-center py-20 text-slate-400 animate-pulse">Loading {activeTab} rides...</div>
                ) : (
                    <div className="space-y-3">
                        {myRides.map(ride => (
                            <div key={ride.id} className="bg-white border border-slate-100 rounded-2xl p-4 hover:shadow-md hover:border-blue-100 transition-all group">
                                <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                                    {/* Left: Route & Status */}
                                    <div className="flex items-center gap-4 flex-1 w-full md:w-auto">
                                        <div className="w-10 h-10 bg-slate-50 flex items-center justify-center text-blue-500 rounded-xl shadow-inner shrink-0">
                                            <FaRoute className="text-sm" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2">
                                                <span className="font-bold text-slate-800 text-sm truncate">{ride.sourceCity || ride.source}</span>
                                                <FaArrowRight className="text-slate-300 text-[10px]" />
                                                <span className="font-bold text-slate-800 text-sm truncate">{ride.destinationCity || ride.destination}</span>
                                            </div>
                                            <div className="mt-1 flex items-center gap-3">
                                                <span className={`px-2 py-0.5 text-[8px] font-black rounded-lg uppercase tracking-widest border ${ride.status === 'COMPLETED' ? 'bg-blue-50 text-blue-600 border-blue-100' : 'bg-green-50 text-green-600 border-green-100'
                                                    }`}>
                                                    {ride.status}
                                                </span>
                                                <div className="flex items-center gap-2 text-[10px] text-slate-400 font-bold">
                                                    <span className="flex items-center gap-1"><FaCalendarCheck className="text-[9px]" /> {new Date(ride.departureTime).toLocaleDateString()}</span>
                                                    <span className="flex items-center gap-1">• {new Date(ride.departureTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Middle: Details */}
                                    <div className="flex items-center gap-8 px-6 md:border-x border-slate-50">
                                        <div className="text-center">
                                            <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Distance</p>
                                            <p className="text-[10px] font-black text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">{ride.distanceKm || '0'} KM</p>
                                        </div>
                                        <div className="text-center">
                                            <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Seats</p>
                                            <p className="text-xs font-bold text-slate-600">{ride.seats}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Price</p>
                                            <p className="text-sm font-black text-slate-800 tracking-tight">₹{ride.price}</p>
                                        </div>
                                    </div>

                                    {/* Right: Actions */}
                                    <div className="flex items-center gap-2 w-full md:w-auto">
                                        {activeTab === 'upcoming' && (
                                            <>
                                                <button className="flex-1 md:flex-none px-4 py-2 bg-blue-50 text-blue-600 rounded-xl text-[10px] font-bold hover:bg-blue-100 transition-colors uppercase tracking-widest">
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={() => handleCancelRide(ride.id)}
                                                    className="flex-1 md:flex-none px-4 py-2 bg-red-50 text-red-500 rounded-xl text-[10px] font-bold hover:bg-red-100 transition-colors uppercase tracking-widest"
                                                >
                                                    Cancel
                                                </button>
                                            </>
                                        )}
                                        {activeTab === 'completed' && (
                                            <div className="px-4 py-2 bg-slate-50 text-slate-400 rounded-xl text-[10px] font-bold uppercase tracking-widest border border-slate-100">
                                                View Summary
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <AnimatePresence>
                {confirmModal.isOpen && (
                    <StatusModal
                        type="confirm"
                        title="Cancel Ride?"
                        message="Are you sure you want to cancel this ride? This will notify and cancel all passenger bookings."
                        actionLabel="Yes, Cancel Ride"
                        onAction={executeCancelRide}
                        onClose={() => setConfirmModal({ isOpen: false, rideId: null })}
                    />
                )}
            </AnimatePresence>
        </div>
    );
};

export default DriverRides;
