import React from 'react';
import { FaCalendarCheck } from 'react-icons/fa';

const DriverBookings = () => {
    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                <FaCalendarCheck className="text-primary" /> My Bookings
            </h2>
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 text-center text-slate-500 italic">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300 text-2xl">
                    <FaCalendarCheck />
                </div>
                No bookings available at the moment.
            </div>
        </div>
    );
};

export default DriverBookings;
