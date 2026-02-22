import React, { useState } from 'react';
import { FaSearch, FaMapMarkerAlt, FaCalendarAlt, FaChair, FaRupeeSign, FaInfoCircle } from 'react-icons/fa';
import { rideService } from '../../services/api';
import AddressAutocomplete from '../../components/common/AddressAutocomplete';
import StatusModal from '../../components/common/StatusModal';

const ExploreRides = () => {
    const [searchData, setSearchData] = useState({
        sourceCity: '',
        destinationCity: ''
    });
    const [rides, setRides] = useState([]);
    const [loading, setLoading] = useState(false);
    const [bookingLoading, setBookingLoading] = useState(null);
    const [modal, setModal] = useState({ isOpen: false, type: 'success', title: '', message: '' });

    const handleSearch = async (e) => {
        if (e) e.preventDefault();
        if (!searchData.sourceCity || !searchData.destinationCity) return;

        setLoading(true);
        try {
            const response = await rideService.searchRides(searchData.sourceCity, searchData.destinationCity);
            setRides(response.data);
        } catch (error) {
            console.error("Search failed", error);
            setModal({
                isOpen: true,
                type: 'error',
                title: 'Search Failed',
                message: 'Could not fetch rides. Please try again later.'
            });
        } finally {
            setLoading(false);
        }
    };

    const handleBook = async (rideId) => {
        setBookingLoading(rideId);
        try {
            await rideService.bookRide(rideId, 1); // Default to 1 seat for now
            setModal({
                isOpen: true,
                type: 'success',
                title: 'Ride Booked!',
                message: 'Your seat has been reserved successfully.'
            });
            // Refresh search results to show updated seats
            handleSearch();
        } catch (error) {
            console.error("Booking failed", error);
            setModal({
                isOpen: true,
                type: 'error',
                title: 'Booking Failed',
                message: error.response?.data?.message || 'Failed to book ride.'
            });
        } finally {
            setBookingLoading(null);
        }
    };

    return (
        <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
            <div className="text-center space-y-2">
                <h1 className="text-3xl font-extrabold text-slate-800">Find Your Next Journey</h1>
                <p className="text-slate-500">Search for affordable and comfortable shared rides.</p>
            </div>

            {/* Search Bar */}
            <div className="bg-white p-6 rounded-3xl shadow-xl border border-slate-100">
                <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-400 uppercase ml-1">From City</label>
                        <AddressAutocomplete
                            initialValue={searchData.sourceCity}
                            placeholder="e.g. Hyderabad"
                            onSelect={(place) => setSearchData(prev => ({ ...prev, sourceCity: place ? (place.city || place.displayName.split(',')[0]).trim() : '' }))}
                            className="text-sm"
                        />
                    </div>
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-400 uppercase ml-1">To City</label>
                        <AddressAutocomplete
                            initialValue={searchData.destinationCity}
                            placeholder="e.g. Bangalore"
                            onSelect={(place) => setSearchData(prev => ({ ...prev, destinationCity: place ? (place.city || place.displayName.split(',')[0]).trim() : '' }))}
                            className="text-sm"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={loading}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-8 rounded-2xl shadow-lg shadow-blue-600/30 transition-all flex items-center justify-center gap-2 h-[58px]"
                    >
                        {loading ? 'Searching...' : <><FaSearch /> Search Rides</>}
                    </button>
                </form>
            </div>

            {/* Results */}
            <div className="space-y-6">
                <div className="flex justify-between items-center">
                    <h2 className="text-xl font-bold text-slate-700 flex items-center gap-2">
                        {rides.length > 0 ? `${rides.length} Rides Found` : 'Available Rides'}
                    </h2>
                </div>

                {rides.length === 0 && !loading ? (
                    <div className="bg-slate-50 rounded-3xl p-12 text-center border-2 border-dashed border-slate-200">
                        <div className="bg-white w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm">
                            <FaInfoCircle className="text-slate-300 text-2xl" />
                        </div>
                        <h3 className="text-lg font-bold text-slate-600">No rides found</h3>
                        <p className="text-slate-400 text-sm">Try searching for different cities or check back later.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {rides.map(ride => (
                            <div key={ride.id} className="bg-white rounded-3xl p-6 shadow-lg border border-slate-100 hover:border-blue-200 transition-all flex flex-col justify-between group">
                                <div className="space-y-4">
                                    <div className="flex justify-between items-start">
                                        <div className="flex items-center gap-2">
                                            <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-600 uppercase">
                                                {ride.driverName.charAt(0)}
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-slate-800">{ride.driverName}</p>
                                                <p className="text-[10px] text-slate-400 font-medium uppercase tracking-tight">{ride.driverVehicle || 'Private Vehicle'}</p>
                                            </div>
                                        </div>
                                        <div className="bg-green-50 text-green-600 px-3 py-1 rounded-full text-xs font-bold border border-green-100">
                                            ₹{ride.price}
                                        </div>
                                    </div>

                                    <div className="relative py-2 space-y-4">
                                        <div className="absolute left-[11px] top-6 bottom-6 w-0.5 bg-dashed border-l-2 border-slate-100"></div>
                                        <div className="flex items-start gap-4">
                                            <div className="w-6 h-6 rounded-full bg-blue-50 flex items-center justify-center shrink-0 z-10">
                                                <div className="w-2 h-2 rounded-full bg-blue-600"></div>
                                            </div>
                                            <div className="space-y-0.5">
                                                <p className="text-xs font-bold text-slate-400 uppercase">From</p>
                                                <p className="text-sm font-bold text-slate-700 line-clamp-1">{ride.source}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-start gap-4">
                                            <div className="w-6 h-6 rounded-full bg-red-50 flex items-center justify-center shrink-0 z-10">
                                                <div className="w-2 h-2 rounded-full bg-red-600"></div>
                                            </div>
                                            <div className="space-y-0.5">
                                                <p className="text-xs font-bold text-slate-400 uppercase">To</p>
                                                <p className="text-sm font-bold text-slate-700 line-clamp-1">{ride.destination}</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4 py-4 border-y border-slate-50">
                                        <div className="flex items-center gap-2">
                                            <FaCalendarAlt className="text-blue-500" />
                                            <div>
                                                <p className="text-[10px] font-bold text-slate-400 uppercase">Departure</p>
                                                <p className="text-xs font-bold text-slate-700">{new Date(ride.departureTime).toLocaleDateString()}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <FaChair className="text-green-500" />
                                            <div>
                                                <p className="text-[10px] font-bold text-slate-400 uppercase">Seats</p>
                                                <p className="text-xs font-bold text-slate-700">{ride.seats} Available</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <button
                                    onClick={() => handleBook(ride.id)}
                                    disabled={bookingLoading === ride.id || ride.seats <= 0}
                                    className={`w-full mt-6 py-4 rounded-2xl font-bold transition-all shadow-lg ${ride.seats <= 0
                                        ? 'bg-slate-100 text-slate-400 cursor-not-allowed shadow-none'
                                        : 'bg-slate-900 text-white hover:bg-blue-600 shadow-slate-900/10'}`}
                                >
                                    {bookingLoading === ride.id ? 'Booking...' : ride.seats <= 0 ? 'Fully Booked' : 'Book Seat Now'}
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <StatusModal
                isOpen={modal.isOpen}
                type={modal.type}
                title={modal.title}
                message={modal.message}
                onClose={() => setModal(prev => ({ ...prev, isOpen: false }))}
                actionLabel="Awesome"
                onAction={() => setModal(prev => ({ ...prev, isOpen: false }))}
            />
        </div>
    );
};

export default ExploreRides;
