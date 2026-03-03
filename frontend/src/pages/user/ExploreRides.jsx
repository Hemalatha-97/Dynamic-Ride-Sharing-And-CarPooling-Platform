import React, { useState, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { FaSearch, FaMapMarkerAlt, FaCalendarAlt, FaChair, FaRupeeSign, FaInfoCircle, FaPlus, FaMinus, FaMoneyBillWave, FaCreditCard, FaCheckCircle, FaLock, FaChevronRight } from 'react-icons/fa';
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
    const [hasSearched, setHasSearched] = useState(false);

    const [selectedRide, setSelectedRide] = useState(null);
    const [bookingData, setBookingData] = useState({
        seats: 1,
        pickupLocation: '',
        dropLocation: '',
        pickupCoords: null,
        dropCoords: null,
        calculatedDistance: null,
        calculatedFare: null,
        isCalculatingFare: false,
        paymentMode: 'CASH'
    });

    const handleSearch = async (e) => {
        if (e) e.preventDefault();
        if (!searchData.sourceCity || !searchData.destinationCity) return;

        setLoading(true);
        setRides([]); // Clear previous results while searching
        try {
            const response = await rideService.searchRides(searchData.sourceCity, searchData.destinationCity);
            if (response.data && response.data.success && Array.isArray(response.data.data)) {
                setRides(response.data.data);
            } else if (Array.isArray(response.data)) {
                setRides(response.data);
            }
            setHasSearched(true);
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

    const handleBookClick = (ride) => {
        setSelectedRide(ride);
        setBookingData({
            seats: 1,
            pickupLocation: ride.pickupLocations[0] || ride.source,
            dropLocation: ride.dropLocations[0] || ride.destination,
            pickupCoords: { lat: ride.sourceLat, lon: ride.sourceLng },
            dropCoords: { lat: ride.destLat, lon: ride.destLng },
            calculatedDistance: ride.distanceKm || null,
            calculatedFare: ride.price || null,
            isCalculatingFare: false,
            paymentMode: 'CASH'
        });
    };

    const handleBookingChange = (e) => {
        const { name, value } = e.target;
        setBookingData(prev => ({ ...prev, [name]: value }));
    };

    const [mockPaymentData, setMockPaymentData] = useState(null);
    const [stripeData, setStripeData] = useState(null);

    const submitBooking = async () => {
        if (!selectedRide) return;
        setBookingLoading(selectedRide.id);

        try {
            // New workflow: Just book (status will be PENDING_APPROVAL)
            await rideService.bookRide(selectedRide.id, {
                seats: parseInt(bookingData.seats),
                pickupLocation: bookingData.pickupLocation,
                dropLocation: bookingData.dropLocation,
                paymentMode: 'CASH' // Default for request, actual payment happens later
            });
            setModal({
                isOpen: true,
                type: 'success',
                title: 'Request Sent!',
                message: 'Your ride request has been sent to the driver. You can track the status in "My Rides". Once approved, you can proceed with payment.',
                actionLabel: 'View My Rides',
                onAction: () => {
                    setModal(prev => ({ ...prev, isOpen: false }));
                    window.location.href = '/user/rides';
                }
            });
            setSelectedRide(null);
            handleSearch();
        } catch (error) {
            console.error("Booking request failed", error);
            setModal({
                isOpen: true,
                type: 'error',
                title: 'Request Failed',
                message: error.response?.data?.message || 'Something went wrong while sending your request.'
            });
        } finally {
            setBookingLoading(null);
        }
    };

    // Auto-calculate fare correctly when distance or seats change
    useEffect(() => {
        const updateFare = async () => {
            if (selectedRide && bookingData.pickupCoords && bookingData.dropCoords) {
                setBookingData(prev => ({ ...prev, isCalculatingFare: true }));
                try {
                    const response = await rideService.calculateFare(
                        bookingData.pickupCoords.lat,
                        bookingData.pickupCoords.lon,
                        bookingData.dropCoords.lat,
                        bookingData.dropCoords.lon
                    );

                    if (response.data) {
                        setBookingData(prev => ({
                            ...prev,
                            calculatedDistance: response.data.distanceKm,
                            calculatedFare: response.data.price,
                            isCalculatingFare: false
                        }));
                    }
                } catch (error) {
                    console.error("Failed to calculate distance/fare", error);
                    setBookingData(prev => ({ ...prev, isCalculatingFare: false }));
                }
            }
        };

        const timer = setTimeout(updateFare, 500); // Debounce
        return () => clearTimeout(timer);
    }, [bookingData.pickupCoords, bookingData.dropCoords, selectedRide?.id]);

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
                        {hasSearched ? (rides.length > 0 ? `${rides.length} Rides Found` : 'No Rides Found') : 'Available Rides'}
                    </h2>
                </div>

                {!hasSearched ? (
                    <div className="bg-slate-50 rounded-3xl p-12 text-center border border-slate-200">
                        <div className="bg-white w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm">
                            <FaSearch className="text-slate-300 text-2xl" />
                        </div>
                        <h3 className="text-lg font-bold text-slate-600">Start Your Search</h3>
                        <p className="text-slate-400 text-sm">Enter your source and destination to find available rides.</p>
                    </div>
                ) : (rides.length === 0 && !loading) ? (
                    <div className="bg-slate-50 rounded-3xl p-12 text-center border-2 border-dashed border-slate-200">
                        <div className="bg-white w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm">
                            <FaInfoCircle className="text-slate-300 text-2xl" />
                        </div>
                        <h3 className="text-lg font-bold text-slate-600">No rides found</h3>
                        <p className="text-slate-400 text-sm">We couldn't find any rides matching {searchData.sourceCity} to {searchData.destinationCity}.</p>
                    </div>
                ) : loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="bg-slate-50 h-64 rounded-3xl border border-slate-100"></div>
                        ))}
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
                                                <p className="text-xs font-bold text-slate-700">
                                                    {new Date(ride.departureTime).toLocaleDateString([], { day: '2-digit', month: 'short' })} • {new Date(ride.departureTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <div className="flex flex-col">
                                                <div className="flex items-center gap-1.5">
                                                    <FaChair className="text-green-500 text-[10px]" />
                                                    <span className="text-xs font-bold text-slate-700">{ride.seats} Left</span>
                                                </div>
                                                {ride.distanceKm && (
                                                    <div className="flex items-center gap-1.5 mt-1">
                                                        <FaMapMarkerAlt className="text-blue-500 text-[10px]" />
                                                        <span className="text-[10px] font-black text-blue-600 bg-blue-50 px-1.5 rounded uppercase tracking-tighter">{ride.distanceKm} km</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <button
                                    onClick={() => handleBookClick(ride)}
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

            {/* Booking Modal */}
            <AnimatePresence>
                {selectedRide && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-slate-900/40 backdrop-blur-xl transition-all duration-500 overflow-y-auto">
                        <div className="bg-white/80 backdrop-blur-2xl w-full max-w-lg rounded-[3rem] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.2)] border border-white/40 overflow-hidden relative animate-in fade-in zoom-in slide-in-from-bottom-10 duration-500 flex flex-col max-h-[90vh]">

                            {/* Close Button */}
                            <button
                                onClick={() => setSelectedRide(null)}
                                className="absolute top-8 right-8 w-12 h-12 flex items-center justify-center rounded-2xl bg-white/50 backdrop-blur-md text-slate-400 hover:bg-white hover:text-red-500 transition-all z-[110] border border-white/20 shadow-sm"
                            >
                                <span className="text-xl">✕</span>
                            </button>

                            <div className="overflow-y-auto custom-scrollbar-premium p-10 space-y-8 flex-1">
                                {/* Header */}
                                <div className="space-y-2">
                                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-500/10 text-blue-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-blue-500/20">
                                        <FaInfoCircle className="text-[10px]" /> Ride Confirmation
                                    </div>
                                    <h2 className="text-3xl font-black text-slate-800 tracking-tight">Booking Details</h2>
                                </div>

                                {/* Form Section */}
                                <div className="space-y-6">
                                    {/* Seats Selection */}
                                    <div className="space-y-3">
                                        <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest px-1">Seats Selection</label>
                                        <div className="flex items-center justify-between bg-white border border-slate-200/60 p-3 rounded-2xl shadow-sm">
                                            <button
                                                type="button"
                                                onClick={() => setBookingData(prev => ({ ...prev, seats: Math.max(1, prev.seats - 1) }))}
                                                disabled={bookingData.seats <= 1}
                                                className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 hover:bg-blue-50 hover:text-blue-600 disabled:opacity-30 transition-all active:scale-90"
                                            >
                                                <FaMinus className="text-xs" />
                                            </button>
                                            <div className="flex flex-col items-center">
                                                <div className="flex items-center gap-2">
                                                    <FaChair className="text-blue-500 text-lg" />
                                                    <span className="text-3xl font-black text-slate-800 tracking-tighter">{bookingData.seats}</span>
                                                </div>
                                                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Reserved Seats</span>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => setBookingData(prev => ({ ...prev, seats: Math.min(selectedRide.seats, prev.seats + 1) }))}
                                                disabled={bookingData.seats >= selectedRide.seats}
                                                className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 hover:bg-blue-50 hover:text-blue-600 disabled:opacity-30 transition-all active:scale-90"
                                            >
                                                <FaPlus className="text-xs" />
                                            </button>
                                        </div>
                                    </div>

                                    {/* Route Selection */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest px-1">Pickup Point</label>
                                            <AddressAutocomplete
                                                label="Pickup"
                                                initialValue={bookingData.pickupLocation}
                                                placeholder="Enter pickup point"
                                                searchContext={selectedRide.sourceCity}
                                                onSelect={(place) => {
                                                    setBookingData(prev => ({
                                                        ...prev,
                                                        pickupLocation: place.displayName,
                                                        pickupCoords: { lat: place.lat, lon: place.lon }
                                                    }));
                                                }}
                                                className="text-xs"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest px-1">Drop Point</label>
                                            <AddressAutocomplete
                                                label="Drop"
                                                initialValue={bookingData.dropLocation}
                                                placeholder="Enter drop point"
                                                searchContext={selectedRide.destinationCity}
                                                onSelect={(place) => {
                                                    setBookingData(prev => ({
                                                        ...prev,
                                                        dropLocation: place.displayName,
                                                        dropCoords: { lat: place.lat, lon: place.lon }
                                                    }));
                                                }}
                                                className="text-xs"
                                            />
                                        </div>
                                    </div>

                                    {/* Distance Indicator */}
                                    {bookingData.calculatedDistance && (
                                        <div className="flex items-center justify-center gap-2 bg-blue-50 py-3 rounded-2xl border border-blue-100 animate-in fade-in slide-in-from-top-2">
                                            <FaMapMarkerAlt className="text-blue-500 text-sm" />
                                            <span className="text-xs font-black text-blue-700 uppercase tracking-wider">
                                                Route Distance: {bookingData.calculatedDistance} km
                                            </span>
                                            {bookingData.isCalculatingFare && (
                                                <div className="w-3 h-3 border-2 border-blue-600/30 border-t-blue-600 rounded-full animate-spin ml-2"></div>
                                            )}
                                        </div>
                                    )}
                                </div>

                                {/* Summary Card */}
                                <div className="bg-slate-900 rounded-[2.5rem] p-8 shadow-2xl relative overflow-hidden group">
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full -mr-16 -mt-16 blur-3xl group-hover:bg-blue-500/20 transition-all duration-700"></div>

                                    <div className="relative space-y-6">
                                        <div className="flex items-center justify-between border-b border-white/10 pb-6">
                                            <div className="space-y-1.5">
                                                <p className="text-[10px] font-black text-blue-400 uppercase tracking-[0.2em]">Fare Breakdown</p>
                                                <div className="space-y-2">
                                                    <div className="flex items-center justify-between w-[240px]">
                                                        <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Base Fare</span>
                                                        <span className="text-slate-200 text-xs font-black">₹{selectedRide.basePrice || 0}</span>
                                                    </div>
                                                    <div className="flex items-center justify-between w-[240px]">
                                                        <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Route Distance</span>
                                                        <span className="text-slate-200 text-xs font-black">
                                                            {bookingData.calculatedDistance ? `${bookingData.calculatedDistance} km` : '...'}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center justify-between w-[240px]">
                                                        <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Price Per KM</span>
                                                        <span className="text-slate-200 text-xs font-black">₹{selectedRide.pricePerKm || 12}</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="text-right flex flex-col items-end">
                                                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-none mb-2">Price per Seat</p>
                                                <div className="bg-blue-600 px-3 py-1 rounded-lg">
                                                    <p className="text-sm font-black text-white">
                                                        ₹{bookingData.calculatedFare ? Math.round(bookingData.calculatedFare) : '...'}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-end justify-between">
                                            <div className="space-y-2">
                                                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Total Fare</p>
                                                <div className="flex items-baseline gap-3">
                                                    <span className="text-5xl font-black text-white tracking-tighter">
                                                        ₹{bookingData.calculatedFare ? Math.round(bookingData.calculatedFare * bookingData.seats) : '...'}
                                                    </span>
                                                    <div className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10">
                                                        <span className="text-[9px] text-blue-400 font-bold uppercase tracking-tighter">
                                                            includes all taxes
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <div className="flex items-center gap-1.5 justify-end mb-1">
                                                    <FaChair className="text-slate-500 text-[10px]" />
                                                    <span className="text-[10px] text-slate-400 font-bold uppercase">× {bookingData.seats} Seats</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Action Button */}
                                <div className="space-y-4">
                                    <button
                                        onClick={submitBooking}
                                        disabled={bookingLoading === selectedRide.id}
                                        className="w-full py-6 rounded-[2rem] font-black text-lg transition-all shadow-[0_20px_40px_-12px_rgba(59,130,246,0.5)] flex items-center justify-center gap-3 relative overflow-hidden group bg-blue-600 hover:bg-blue-700 text-white hover:-translate-y-1 active:scale-[0.98] disabled:opacity-70"
                                    >
                                        {bookingLoading === selectedRide.id ? (
                                            <>
                                                <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin"></div>
                                                <span className="tracking-tight">Processing Request...</span>
                                            </>
                                        ) : (
                                            <>
                                                <span className="tracking-tight">Confirm & Request Ride</span>
                                                <FaChevronRight className="text-xs group-hover:translate-x-1 transition-transform" />
                                            </>
                                        )}
                                    </button>
                                    <p className="text-center text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                                        Driver will be notified immediately for approval
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </AnimatePresence>

            <AnimatePresence>
                {modal.isOpen && (
                    <StatusModal
                        type={modal.type}
                        title={modal.title}
                        message={modal.message}
                        actionLabel={modal.actionLabel || 'Dismiss'}
                        onAction={modal.onAction || (() => setModal(prev => ({ ...prev, isOpen: false })))}
                        onClose={() => setModal(prev => ({ ...prev, isOpen: false }))}
                    />
                )}
            </AnimatePresence>
        </div>
    );
};

export default ExploreRides;
