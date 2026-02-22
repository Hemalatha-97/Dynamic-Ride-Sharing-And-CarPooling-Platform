import React, { useState } from 'react';
import { FaArrowRight, FaCheck } from 'react-icons/fa';
import { rideService } from '../../services/api';
import { RideStep1, RideStep2, RideStep3 } from '../../components/driver/RideSteps';
import { useNavigate } from 'react-router-dom';
import StatusModal from '../../components/common/StatusModal';
import MapComponent from '../../components/common/MapComponent';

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
    return Math.round(R * c * 100) / 100;
};

const PostRide = () => {
    const navigate = useNavigate();
    const [rideStep, setRideStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [modal, setModal] = useState({ isOpen: false, type: 'success', title: '', message: '' });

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
        distanceKm: null
    });

    const totalEarnings = (rideData.price && rideData.seats) ? (rideData.price * rideData.seats) : 0;

    const handleRideChange = (e) => {
        setRideData({ ...rideData, [e.target.name]: e.target.value });
    };

    const isStep1Valid = () =>
        rideData.source.trim() !== '' &&
        rideData.sourceCity.trim() !== '' &&
        rideData.destination.trim() !== '' &&
        rideData.destinationCity.trim() !== '' &&
        rideData.sourceLat !== null &&
        rideData.destLat !== null;

    const isStep3Valid = () => rideData.departureTime !== '' && rideData.price > 0 && rideData.seats > 0;

    const submitRide = async () => {
        setLoading(true);
        try {
            // Filter empty locations
            const payload = {
                ...rideData,
                pickupLocations: rideData.pickupLocations.filter(l => l.trim() !== ''),
                dropLocations: rideData.dropLocations.filter(l => l.trim() !== '')
            };

            await rideService.createRide(payload);

            setModal({
                isOpen: true,
                type: 'success',
                title: 'Ride Posted!',
                message: `Your ride has been published. Total Distance: ${rideData.distanceKm} km, Price per Seat: ₹${rideData.price}. Total Potential Earnings: ₹${totalEarnings}`,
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

    // Calculate fare when coordinates change
    React.useEffect(() => {
        const calculateFare = async () => {
            if (rideData.sourceLat && rideData.sourceLng && rideData.destLat && rideData.destLng) {
                // UI feedback: Immediate frontend distance calculation
                const fallbackDist = calculateHaversineDistance(
                    rideData.sourceLat, rideData.sourceLng,
                    rideData.destLat, rideData.destLng
                );

                setRideData(prev => ({ ...prev, distanceKm: fallbackDist }));

                try {
                    const response = await rideService.calculateFare(
                        rideData.sourceLat,
                        rideData.sourceLng,
                        rideData.destLat,
                        rideData.destLng
                    );

                    if (response.data) {
                        const totalFare = response.data.price;
                        const seats = parseInt(rideData.seats) || 1;
                        const recommendedPrice = Math.ceil(totalFare / seats);

                        setRideData(prev => ({
                            ...prev,
                            distanceKm: response.data.distanceKm || fallbackDist,
                            pricePerKm: response.data.pricePerKm,
                            totalFare: totalFare,
                            // Only set price if it's currently empty, 0, or matches the previously calculated recommended price
                            // This allows manual overrides to persist.
                            price: (!prev.price || prev.price === 0) ? recommendedPrice : prev.price
                        }));
                    }
                } catch (error) {
                    console.error("Error calculating fare", error);
                    const defaultRate = 12; // Matching backend default
                    const estimatedTotal = fallbackDist * defaultRate;
                    const recommendedPrice = Math.ceil(estimatedTotal / (parseInt(rideData.seats) || 1));

                    setRideData(prev => ({
                        ...prev,
                        totalFare: estimatedTotal,
                        pricePerKm: defaultRate,
                        price: (!prev.price || prev.price === 0) ? recommendedPrice : prev.price
                    }));
                }
            }
        };
        calculateFare();
    }, [rideData.sourceLat, rideData.sourceLng, rideData.destLat, rideData.destLng]);

    // Recalculate price recommendation when seats change
    React.useEffect(() => {
        if (rideData.totalFare && rideData.seats) {
            const seats = parseInt(rideData.seats) || 1;
            const recommendedPrice = Math.ceil(rideData.totalFare / seats);
            // Updating price when seats change for help, but user can edit it
            setRideData(prev => ({ ...prev, price: recommendedPrice }));
        }
    }, [rideData.seats]);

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
                        />
                    )}
                    {rideStep === 2 && (
                        <RideStep2
                            formData={rideData}
                            setFormData={setRideData}
                        />
                    )}
                    {rideStep === 3 && (
                        <RideStep3
                            formData={rideData}
                            handleChange={handleRideChange}
                        />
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
                            onClick={() => setRideStep(rideStep + 1)}
                            disabled={rideStep === 1 && !isStep1Valid()}
                            className={`px-8 py-3 rounded-xl font-bold shadow-lg transition flex items-center gap-2 
                                ${rideStep === 1 && !isStep1Valid()
                                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
                                    : 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-600/30'}`}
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

            {/* Status Modal */}
            <StatusModal
                isOpen={modal.isOpen}
                type={modal.type}
                title={modal.title}
                message={modal.message}
                actionLabel={modal.actionLabel}
                onAction={modal.onAction}
                onClose={() => setModal(prev => ({ ...prev, isOpen: false }))}
            />
        </div>
    );
};

export default PostRide;
