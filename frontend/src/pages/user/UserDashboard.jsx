import React, { useState, useEffect } from 'react';
import { FaMapMarkerAlt, FaLocationArrow, FaHistory, FaLeaf, FaCarSide } from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';
import { rideService, authService } from '../../services/api';
import AddressAutocomplete from '../../components/common/AddressAutocomplete';

const UserDashboard = () => {
    const { user } = useAuth();
    const [booking, setBooking] = useState({
        pickup: '',
        pickupCity: '',
        dropoff: '',
        dropoffCity: ''
    });
    const [searchResults, setSearchResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [userProfile, setUserProfile] = useState(null);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const profileResponse = await authService.getProfile();
                if (profileResponse.data.success) {
                    setUserProfile(profileResponse.data.data);
                }
            } catch (err) {
                console.error("Failed to fetch dashboard profile", err);
            }
        };
        fetchProfile();
    }, []);

    const displayName = userProfile?.fullName || user?.fullName || 'Traveler';

    const handleBooking = async (e) => {
        if (e) e.preventDefault();
        if (!booking.pickupCity || !booking.dropoffCity) return;

        setLoading(true);
        setError(null);
        setSearchResults([]);

        try {
            const response = await rideService.searchRides(booking.pickupCity, booking.dropoffCity);
            if (response.data) {
                setSearchResults(response.data);
            }
        } catch (error) {
            console.error("Search failed", error);
            setError("Failed to search rides. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col gap-8 h-full">
            {/* Header / Welcome Banner */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-10 rounded-full -mr-16 -mt-16 blur-2xl"></div>
                <div className="absolute bottom-0 left-0 w-32 h-32 bg-blue-400 opacity-20 rounded-full -ml-10 -mb-10 blur-xl"></div>

                <div className="relative z-10">
                    <h1 className="text-3xl md:text-5xl font-black mb-2 tracking-tight">
                        Welcome back, {displayName.split(' ')[0]}!
                    </h1>
                    <p className="text-blue-100 text-lg font-medium max-w-lg">
                        Where would you like to go today? We have drivers ready to take you there safely and comfortably.
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 flex-1 min-h-0">
                {/* Left Column: Quick Book & Stats */}
                <div className="space-y-6 flex flex-col">
                    {/* Compact Booking Card - Light Theme */}
                    <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-xl relative overflow-hidden group">
                        <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-indigo-50 opacity-50 group-hover:opacity-100 transition-opacity duration-500"></div>
                        <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2 relative z-10">
                            <FaCarSide className="text-blue-600" /> Quick Book
                        </h2>

                        <form onSubmit={handleBooking} className="space-y-4 relative z-10">
                            <div className="relative">
                                <label className="text-xs font-bold text-slate-400 uppercase ml-1 block mb-1">Pickup City</label>
                                <AddressAutocomplete
                                    initialValue={booking.pickupCity}
                                    placeholder="e.g. Hyderabad"
                                    onSelect={(place) => setBooking(prev => ({
                                        ...prev,
                                        pickup: place ? place.displayName : '',
                                        pickupCity: place ? (place.city || place.displayName.split(',')[0]).trim() : ''
                                    }))}
                                    className="text-sm"
                                />
                            </div>

                            <div className="relative">
                                <label className="text-xs font-bold text-slate-400 uppercase ml-1 block mb-1">Destination City</label>
                                <AddressAutocomplete
                                    initialValue={booking.dropoffCity}
                                    placeholder="e.g. Bangalore"
                                    onSelect={(place) => setBooking(prev => ({
                                        ...prev,
                                        dropoff: place ? place.displayName : '',
                                        dropoffCity: place ? (place.city || place.displayName.split(',')[0]).trim() : ''
                                    }))}
                                    className="text-sm"
                                />
                            </div>

                            <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-blue-600/20 transform transition active:scale-[0.98] mt-2">
                                Find a Driver
                            </button>
                        </form>
                    </div>

                    {/* Mini Stats Grid - Light Theme */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-white p-5 rounded-2xl border border-slate-100 flex flex-col items-center text-center justify-center gap-2 hover:shadow-lg transition cursor-default group">
                            <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center text-green-600 mb-1 group-hover:scale-110 transition-transform">
                                <FaLeaf />
                            </div>
                            <span className="text-2xl font-black text-slate-800">12kg</span>
                            <span className="text-xs font-bold text-slate-400 uppercase">CO2 Saved</span>
                        </div>
                        <div className="bg-white p-5 rounded-2xl border border-slate-100 flex flex-col items-center text-center justify-center gap-2 hover:shadow-lg transition cursor-default group">
                            <div className="w-10 h-10 rounded-full bg-purple-50 flex items-center justify-center text-purple-600 mb-1 group-hover:scale-110 transition-transform">
                                <FaHistory />
                            </div>
                            <span className="text-2xl font-black text-slate-800">24</span>
                            <span className="text-xs font-bold text-slate-400 uppercase">Total Rides</span>
                        </div>
                    </div>
                </div>

                {/* Right Column: Search Results / Recent Activity */}
                <div className="lg:col-span-2 flex flex-col gap-6 min-h-[400px]">
                    <div className="flex-1 bg-white rounded-3xl shadow-sm border border-slate-100 p-8 flex flex-col">
                        <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                            {searchResults.length > 0 ? 'Available Rides' : 'Recent Activity'}
                        </h3>

                        {loading && (
                            <div className="flex-1 flex flex-col items-center justify-center text-slate-400">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-2"></div>
                                Searching for rides...
                            </div>
                        )}

                        {!loading && searchResults.length > 0 && (
                            <div className="space-y-4 overflow-y-auto max-h-[500px] pr-2 custom-scrollbar">
                                {searchResults.map((ride) => (
                                    <div key={ride.id} className="p-4 border border-slate-100 rounded-2xl hover:shadow-md transition bg-slate-50 group">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <div className="flex items-center gap-2 mb-1">
                                                    <span className="font-bold text-slate-800 text-lg">{ride.source}</span>
                                                    <span className="text-slate-400">→</span>
                                                    <span className="font-bold text-slate-800 text-lg">{ride.destination}</span>
                                                </div>
                                                <div className="text-sm text-slate-500 flex gap-4">
                                                    <span>{new Date(ride.departureTime).toLocaleDateString()}</span>
                                                    <span>{new Date(ride.departureTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <div className="text-2xl font-black text-blue-600">₹{ride.price}</div>
                                                <div className="text-xs text-slate-400 font-bold uppercase">{ride.seats} seats left</div>
                                            </div>
                                        </div>
                                        <div className="mt-4 pt-3 border-t border-slate-200 flex justify-between items-center">
                                            <div className="flex items-center gap-2">
                                                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-xs">
                                                    D
                                                </div>
                                                <span className="text-sm font-bold text-slate-600">Driver #{ride.driverId || 'Unknown'}</span>
                                            </div>
                                            <button className="px-4 py-2 bg-slate-900 text-white text-sm font-bold rounded-xl hover:bg-black transition shadow-lg shadow-slate-900/20">
                                                Book Seat
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {!loading && searchResults.length === 0 && !error && (
                            <div className="flex-1 flex flex-col items-center justify-center text-center">
                                <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-4 text-slate-300 text-3xl">
                                    <FaHistory />
                                </div>
                                <h3 className="text-lg font-bold text-slate-700">No rides found</h3>
                                <p className="text-slate-400 max-w-xs mx-auto mt-2">Try searching for a route to see available rides here.</p>
                            </div>
                        )}

                        {error && (
                            <div className="p-4 bg-red-50 text-red-600 rounded-xl text-center font-bold">
                                {error}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UserDashboard;
