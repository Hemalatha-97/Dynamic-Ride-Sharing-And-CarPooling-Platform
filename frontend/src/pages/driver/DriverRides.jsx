import React, { useState, useEffect } from 'react';
import { FaCar, FaArrowRight, FaCalendarCheck, FaUser, FaRoute } from 'react-icons/fa';
import { rideService } from '../../services/api';

const DriverRides = () => {
    const [myRides, setMyRides] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchRides();
    }, []);

    const fetchRides = async () => {
        try {
            const response = await rideService.getDriverRides();
            setMyRides(response.data);
        } catch (error) {
            console.error("Failed to fetch rides", error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <div className="text-center py-10 text-slate-400 animate-pulse">Loading rides...</div>;
    }

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                <FaCar className="text-primary" /> My Rides ({myRides.length})
            </h2>

            <div className="space-y-4">
                {myRides.length === 0 ? (
                    <div className="bg-white p-10 rounded-2xl shadow-sm border border-slate-100 text-center">
                        <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300 text-2xl">
                            <FaRoute />
                        </div>
                        <h3 className="text-lg font-bold text-slate-700">No rides scheduled</h3>
                        <p className="text-slate-400 mt-2">Post a ride to start your journey.</p>
                    </div>
                ) : myRides.map(ride => (
                    <div key={ride.id} className="bg-white border border-slate-100 rounded-2xl p-6 hover:shadow-lg transition flex flex-col md:flex-row justify-between items-center gap-4">
                        <div>
                            <div className="flex items-center gap-3 mb-2">
                                <span className="font-bold text-lg text-slate-800">{ride.source}</span>
                                <FaArrowRight className="text-slate-400 text-sm" />
                                <span className="font-bold text-lg text-slate-800">{ride.destination}</span>
                                <span className="ml-3 px-2 py-0.5 bg-green-100 text-green-700 text-xs font-bold rounded uppercase">{ride.status}</span>
                            </div>
                            <div className="flex gap-4 text-sm text-slate-500">
                                <span className="flex items-center gap-1"><FaCalendarCheck /> {new Date(ride.departureTime).toLocaleString()}</span>
                                <span className="flex items-center gap-1"><FaUser /> {ride.seats} seats</span>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="text-sm text-slate-400 uppercase font-bold tracking-wider">Estimated Fare</p>
                            <p className="text-2xl font-black text-slate-800">₹{ride.price}</p>
                            <div className="flex gap-2 mt-3">
                                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-bold hover:bg-blue-700 shadow-lg shadow-blue-600/20 transition">Reschedule</button>
                                <button className="px-4 py-2 bg-red-100 text-red-600 rounded-lg text-xs font-bold hover:bg-red-200 transition">Cancel</button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default DriverRides;
