import React, { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { FaArrowRight, FaCheck } from 'react-icons/fa';
import { rideService, vehicleService, driverService } from '../../services/api';
import { RideStep1, RideStep2, RideStep3 } from '../../components/driver/RideSteps';
import { useNavigate } from 'react-router-dom';
import StatusModal from '../../components/common/StatusModal';
import MapComponent from '../../components/common/MapComponent';
import AddVehicleModal from '../../components/driver/AddVehicleModal';

// Helper for Haversine distance calculation (fallback)
const calculateHaversineDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Earth radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;
    // Apply road circuitry factor (standard 1.35x heuristic for real-world road distance)
    return Math.round(distance * 1.35 * 100) / 100;
};

const PostRide = () => {
    const navigate = useNavigate();
    const [rideStep, setRideStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [modal, setModal] = useState({ isOpen: false, type: 'success', title: '', message: '' });
    const [vehicles, setVehicles] = useState([]);
    const [driverProfile, setDriverProfile] = useState(null);
    const [isAddVehicleModalOpen, setIsAddVehicleModalOpen] = useState(false);
    const [isFetching, setIsFetching] = useState(false);

    const [errors, setErrors] = useState({});

    const [rideData, setRideData] = useState({
        source: '',
        sourceCity: '',
        destination: '',
        destinationCity: '',
        sourceLat: null,
        sourceLng: null,
        destLat: null,
        destLng: null,
        departureTime: '',
        price: '',
        pricePerKm: null,
        totalFare: null,
        seats: '',
        pickupLocations: ['', '', '', ''],
        dropLocations: ['', '', '', ''],
        pickupCoords: [null, null, null, null],
        dropCoords: [null, null, null, null],
        distanceKm: null,
        rideDate: '',
        rideTime: '',
        basePrice: '',
        farePricePerSeat: '',
        vehicleId: ''
    });

    const fetchVehicles = async () => {
        setIsFetching(true);
        try {
            console.log("Fetching driver profile & vehicles...");
            // Single efficient call to get everything
            const response = await driverService.getProfile();
            if (response.data && response.data.success) {
                const profileData = response.data.data;
                setDriverProfile(profileData);
                const vehicleList = profileData.vehicles || [];
                setVehicles(vehicleList);
                console.log("Profile & vehicles loaded:", vehicleList.length);

                // Auto-select if only one vehicle exists and none selected
                if (vehicleList.length === 1 && !rideData.vehicleId) {
                    setRideData(prev => ({ ...prev, vehicleId: vehicleList[0].id }));
                }
            }
        } catch (err) {
            console.error("Failed to fetch vehicles from profile", err);
        } finally {
            setIsFetching(false);
        }
    };

    React.useEffect(() => {
        fetchVehicles();
    }, []);

    // Re-fetch when entering Step 3 to ensure data is fresh
    React.useEffect(() => {
        if (rideStep === 3) {
            fetchVehicles();
        }
    }, [rideStep]);

    const totalEarnings = (rideData.price && rideData.seats) ? (rideData.price * rideData.seats) : 0;

    const handleRideChange = (e) => {
        const { name, value } = e.target;
        setRideData({ ...rideData, [name]: value });
        // Clear error when user types
        if (errors[name]) {
            setErrors(prev => {
                const newErrors = { ...prev };
                delete newErrors[name];
                return newErrors;
            });
        }
    };

    const validateStep1 = () => {
        const newErrors = {};
        if (!rideData.sourceCity.trim()) newErrors.sourceCity = "Source city is required";
        if (!rideData.destinationCity.trim()) newErrors.destinationCity = "Destination city is required";
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const isStep1Valid = () => {
        return rideData.sourceCity.trim() !== '' && rideData.destinationCity.trim() !== '';
    };

    const validateStep3 = () => {
        const newErrors = {};
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (!rideData.rideDate) {
            newErrors.rideDate = "Ride date is required";
        } else {
            const selectedDate = new Date(rideData.rideDate);
            if (isNaN(selectedDate.getTime())) {
                newErrors.rideDate = "Please enter a valid date";
            } else if (selectedDate < today) {
                newErrors.rideDate = "Date cannot be in the past";
            }
        }
        if (!rideData.rideTime) newErrors.rideTime = "Ride time is required";
        if (!rideData.vehicleId) newErrors.vehicleId = "Please select a vehicle";
        if (!rideData.farePricePerSeat || rideData.farePricePerSeat <= 0) newErrors.farePricePerSeat = "Fare per seat is required";

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const isStep3Valid = () => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const selectedDate = rideData.rideDate ? new Date(rideData.rideDate) : null;

        return (
            rideData.sourceCity.trim() !== '' &&
            rideData.destinationCity.trim() !== '' &&
            rideData.rideDate !== '' &&
            selectedDate && !isNaN(selectedDate.getTime()) && selectedDate >= today &&
            rideData.rideTime !== '' &&
            rideData.vehicleId !== '' &&
            rideData.farePricePerSeat > 0 &&
            rideData.seats > 0
        );
    };

    const submitRide = async () => {
        if (!validateStep3()) return;
        setLoading(true);
        try {
            // Combine date and time
            const departureTime = `${rideData.rideDate}T${rideData.rideTime}`;

            // Filter empty locations and set first pickup/drop as source/destination
            const activePickups = rideData.pickupLocations.filter(l => l.trim() !== '');
            const activeDrops = rideData.dropLocations.filter(l => l.trim() !== '');

            const payload = {
                ...rideData,
                departureTime,
                source: activePickups[0] || rideData.sourceCity,
                destination: activeDrops[0] || rideData.destinationCity,
                pickupLocations: activePickups,
                dropLocations: activeDrops,
                // price is still needed for backwards compatibility or legacy displays
                price: parseFloat(rideData.basePrice || 0) + (parseFloat(rideData.farePricePerSeat || 0) * parseInt(rideData.seats || 0))
            };

            await rideService.createRide(payload);

            setModal({
                isOpen: true,
                type: 'success',
                title: 'Ride Posted!',
                message: `Your ride has been published. Total Distance: ${rideData.distanceKm} km, Base Price: ₹${rideData.basePrice}, Fare per Seat: ₹${rideData.farePricePerSeat}.`,
                onAction: () => navigate('/driver/rides'),
                actionLabel: 'View My Rides'
            });
        } catch (error) {
            console.error("Failed to post ride", error);
            setModal({
                isOpen: true,
                type: 'error',
                title: 'Post Failed',
                message: 'Detailed error: ' + (error.response?.data?.message || error.message || 'Unknown error'),
                actionLabel: 'Try Again',
                onAction: () => setModal(prev => ({ ...prev, isOpen: false }))
            });
        } finally {
            setLoading(false);
        }
    };

    // Calculate distance and suggested fare when coordinates change
    React.useEffect(() => {
        const calculateDistanceAndFare = async () => {
            const start = rideData.sourceLat && rideData.sourceLng ? { lat: rideData.sourceLat, lon: rideData.sourceLng } : null;
            const end = rideData.destLat && rideData.destLng ? { lat: rideData.destLat, lon: rideData.destLng } : null;

            if (start && end) {
                // 1. Calculate fallback distance (immediate)
                const fallbackDist = calculateHaversineDistance(
                    start.lat, start.lon,
                    end.lat, end.lon
                );

                setRideData(prev => ({ ...prev, distanceKm: fallbackDist }));

                // 2. Fetch official calculation from backend
                try {
                    const response = await rideService.calculateFare(start.lat, start.lon, end.lat, end.lon);
                    if (response.data) {
                        const { distanceKm, price, pricePerKm } = response.data;
                        setRideData(prev => ({
                            ...prev,
                            distanceKm: distanceKm || fallbackDist,
                            pricePerKm: pricePerKm,
                            // If user hasn't manually set a fare yet, provide the recommendation
                            farePricePerSeat: prev.farePricePerSeat ? prev.farePricePerSeat : Math.round(price / (prev.seats || 1)),
                            basePrice: prev.basePrice || 0
                        }));
                    }
                } catch (err) {
                    console.error("Fare calculation failed", err);
                }
            }
        };
        calculateDistanceAndFare();
    }, [rideData.sourceLat, rideData.sourceLng, rideData.destLat, rideData.destLng]);

    return (
        <div className="max-w-3xl mx-auto space-y-6 pb-20"> {/* pb-20 ensures space for footer on mobile if we make it sticky */}
            <h1 className="text-2xl font-bold text-slate-800">Post a New Ride</h1>

            {/* Map Preview (Visible if locations selected) */}
            {(rideData.sourceLat || rideData.destLat) && (
                <div className="bg-white p-2 rounded-2xl shadow-sm border border-slate-100 h-64 overflow-hidden relative z-0">
                    <MapComponent
                        sourceLat={rideData.sourceLat}
                        sourceLng={rideData.sourceLng}
                        destLat={rideData.destLat}
                        destLng={rideData.destLng}
                    />
                </div>
            )}

            <div className="bg-white rounded-2xl shadow-lg border border-slate-100 flex flex-col">
                {/* Header */}
                <div className="bg-slate-50 px-6 sm:px-8 py-6 border-b border-slate-100 flex justify-between items-center rounded-t-2xl">
                    <h2 className="text-lg sm:text-xl font-bold text-slate-800 flex items-center gap-2">
                        <span className="bg-primary text-white w-8 h-8 rounded-lg flex items-center justify-center text-sm">{rideStep}</span>
                        Ride Details
                    </h2>
                    <div className="flex gap-2">
                        {[1, 2, 3].map(s => (
                            <div key={s} className={`w-3 h-3 rounded-full ${rideStep >= s ? 'bg-primary' : 'bg-slate-200'}`} />
                        ))}
                    </div>
                </div>

                <div className="p-6 sm:p-8">
                    {rideStep === 1 && (
                        <RideStep1
                            formData={rideData}
                            handleChange={handleRideChange}
                            setFormData={setRideData}
                            errors={errors}
                        />
                    )}
                    {rideStep === 2 && (
                        <RideStep2
                            formData={rideData}
                            setFormData={setRideData}
                        />
                    )}
                    {rideStep === 3 && (
                        <div className="space-y-6">
                            <RideStep3
                                formData={rideData}
                                handleChange={handleRideChange}
                                setFormData={setRideData}
                                vehicles={vehicles}
                                errors={errors}
                            />

                            {/* Enhanced Fallback Actions */}
                            {vehicles.length === 0 && !isFetching && (
                                <div className="space-y-4 animate-fadeIn">
                                    {driverProfile?.vehicleDetails && driverProfile.vehicleDetails !== 'Pending' && (
                                        <div className="p-8 bg-blue-50 border-2 border-dashed border-blue-200 rounded-[2.5rem] flex flex-col items-center gap-4 text-center transform hover:scale-[1.01] transition-all">
                                            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-2xl">
                                                <FaCheck className="opacity-50" />
                                            </div>
                                            <div>
                                                <p className="text-lg font-black text-blue-900 leading-tight">Fast Link Your Vehicle</p>
                                                <p className="text-sm text-blue-700 mt-2 font-medium">
                                                    We found "{driverProfile.vehicleDetails}" in your account. <br />
                                                    Click below to activate it for this ride instantly.
                                                </p>
                                            </div>
                                            <button
                                                onClick={async () => {
                                                    setLoading(true);
                                                    try {
                                                        await vehicleService.addVehicle({
                                                            type: 'Car',
                                                            model: driverProfile.vehicleDetails,
                                                            number: 'REG-LINK'
                                                        });
                                                        await fetchVehicles();
                                                    } catch (err) {
                                                        console.error("Quick link failed", err);
                                                    } finally {
                                                        setLoading(false);
                                                    }
                                                }}
                                                className="px-8 py-3 bg-blue-600 text-white text-xs font-black uppercase tracking-widest rounded-2xl hover:bg-blue-700 transition shadow-xl shadow-blue-200 active:scale-95"
                                            >
                                                Activate & Use "{driverProfile.vehicleDetails}"
                                            </button>
                                        </div>
                                    )}

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <button
                                            onClick={() => setIsAddVehicleModalOpen(true)}
                                            className="p-6 bg-slate-50 border-2 border-dashed border-slate-200 rounded-[2rem] flex flex-col items-center gap-2 hover:bg-slate-100 hover:border-slate-300 transition group"
                                        >
                                            <span className="text-2xl text-slate-400 group-hover:scale-110 transition">+</span>
                                            <span className="text-xs font-black text-slate-600 uppercase tracking-widest">Add New Vehicle</span>
                                        </button>
                                        <button
                                            onClick={fetchVehicles}
                                            className="p-6 bg-slate-50 border-2 border-dashed border-slate-200 rounded-[2rem] flex flex-col items-center gap-2 hover:bg-slate-100 hover:border-slate-300 transition group"
                                        >
                                            <span className={`text-2xl text-slate-400 group-hover:rotate-180 transition-all duration-500 ${isFetching ? 'animate-spin' : ''}`}>↺</span>
                                            <span className="text-xs font-black text-slate-600 uppercase tracking-widest">Refresh List</span>
                                        </button>
                                    </div>
                                </div>
                            )}

                            {isFetching && (
                                <div className="py-12 flex flex-col items-center gap-4 text-slate-400">
                                    <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent"></div>
                                    <p className="text-xs font-bold uppercase tracking-widest">Syncing your garage...</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Footer buttons */}
                <div className="px-6 sm:px-8 py-6 bg-slate-50 border-t border-slate-100 flex justify-between rounded-b-2xl sticky bottom-0 z-10">
                    <button
                        onClick={() => rideStep > 1 ? setRideStep(rideStep - 1) : navigate('/driver/dashboard')}
                        className="px-6 py-2 rounded-xl font-bold text-slate-500 hover:bg-slate-200 hover:text-slate-700 transition"
                    >
                        {rideStep === 1 ? 'Cancel' : 'Back'}
                    </button>

                    {rideStep < 3 ? (
                        <button
                            onClick={() => {
                                if (rideStep === 1) {
                                    if (validateStep1()) setRideStep(2);
                                } else {
                                    setRideStep(rideStep + 1);
                                }
                            }}
                            className="px-8 py-3 rounded-xl font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-600/30 transition flex items-center gap-2"
                        >
                            Next <FaArrowRight />
                        </button>
                    ) : (
                        <button
                            onClick={submitRide}
                            disabled={loading || !isStep3Valid()}
                            className={`px-8 py-3 rounded-xl font-bold shadow-lg transition flex items-center gap-2 
                                ${loading || !isStep3Valid()
                                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
                                    : 'bg-green-600 text-white hover:bg-green-700 shadow-green-600/30'}`}
                        >
                            {loading ? 'Posting...' : <>Post Ride <FaCheck /></>}
                        </button>
                    )}
                </div>
            </div>

            {/* Add Vehicle Modal */}
            <AddVehicleModal
                isOpen={isAddVehicleModalOpen}
                onClose={() => setIsAddVehicleModalOpen(false)}
                onSuccess={() => {
                    fetchVehicles();
                    setIsAddVehicleModalOpen(false);
                }}
            />

            <AnimatePresence>
                {modal.isOpen && (
                    <StatusModal
                        type={modal.type}
                        title={modal.title}
                        message={modal.message}
                        actionLabel={modal.actionLabel}
                        onAction={modal.onAction || (() => setModal(prev => ({ ...prev, isOpen: false })))}
                        onClose={() => setModal(prev => ({ ...prev, isOpen: false }))}
                    />
                )}
            </AnimatePresence>
        </div>
    );
};

export default PostRide;
