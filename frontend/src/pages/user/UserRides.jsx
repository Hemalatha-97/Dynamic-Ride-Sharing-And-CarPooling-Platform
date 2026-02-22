import React from 'react';
import { FaCalendarAlt, FaClock } from 'react-icons/fa';

const UserRides = () => {
    // No mock data.
    const rides = [];

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">My Rides</h2>

            {rides.length === 0 ? (
                <div className="bg-whiterounded-xl shadow-sm border border-gray-100 p-8 text-center text-gray-500 bg-white">
                    <p>No ride history available.</p>
                </div>
            ) : (
                rides.map(ride => (
                    // ... rendering logic if rides existed ...
                    <div key={ride.id}></div>
                ))
            )}
        </div>
    );
};

export default UserRides;
