import { FaMapMarkerAlt, FaCity, FaCalendarAlt, FaRupeeSign, FaChair } from 'react-icons/fa';
import AddressAutocomplete from '../common/AddressAutocomplete';

import RouteMap from '../common/RouteMap';

// --- Step 1: Source & Destination Selection (Nominatim) ---
export const RideStep1 = ({ formData, handleChange, setFormData }) => {

    const handleLocationSelect = (field, place) => {
        const coordPrefix = field === 'destination' ? 'dest' : field;
        setFormData(prev => ({
            ...prev,
            [field]: place.displayName,
            [`${coordPrefix}Lat`]: place.lat,
            [`${coordPrefix}Lng`]: place.lon,
            // Only update city if it's currently empty
            [`${field}City`]: prev[`${field}City`] || (place.city || '').trim()
        }));
    };

    const handleCitySelect = (field, place) => {
        setFormData(prev => ({
            ...prev,
            [`${field}City`]: (place.city || place.displayName.split(',')[0]).trim()
        }));
    };

    return (
        <div className="space-y-6">
            <h3 className="text-xl font-bold text-slate-800 mb-4">Route Selection</h3>

            {/* Live Map Visualization */}
            <div className="mb-6 relative">
                <RouteMap
                    sourceLat={formData.sourceLat}
                    sourceLng={formData.sourceLng}
                    destLat={formData.destLat}
                    destLng={formData.destLng}
                    className="h-48 md:h-64 rounded-xl border border-slate-200 shadow-sm"
                />
                {formData.distanceKm && (
                    <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-3 py-1.5 rounded-lg shadow-sm border border-slate-200 z-10 flex items-center gap-2">
                        <span className="text-blue-600 font-bold text-sm">{formData.distanceKm} km</span>
                        <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Distance</span>
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Source City */}
                <div className="relative">
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Source City</label>
                    <AddressAutocomplete
                        initialValue={formData.sourceCity}
                        placeholder="e.g. Hyderabad"
                        onSelect={(place) => place && handleCitySelect('source', place)}
                        className="text-sm"
                    />
                </div>

                {/* Destination City */}
                <div className="relative">
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Destination City</label>
                    <AddressAutocomplete
                        initialValue={formData.destinationCity}
                        placeholder="e.g. Bangalore"
                        onSelect={(place) => place && handleCitySelect('destination', place)}
                        className="text-sm"
                    />
                </div>
            </div>

            <div className="space-y-6 relative">
                {/* Source Location */}
                <div className="relative">
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Main Pickup Point</label>
                    <AddressAutocomplete
                        initialValue={formData.source}
                        placeholder="Enter specific pickup location"
                        label="Pickup"
                        searchContext={formData.sourceCity}
                        onSelect={(place) => place && handleLocationSelect('source', place)}
                    />
                </div>

                {/* Destination Location */}
                <div className="relative">
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Main Drop Point</label>
                    <AddressAutocomplete
                        initialValue={formData.destination}
                        placeholder="Enter specific drop location"
                        label="Dropoff"
                        searchContext={formData.destinationCity}
                        onSelect={(place) => place && handleLocationSelect('destination', place)}
                    />
                </div>
            </div>
        </div>
    );
};

// --- Step 2: Stops (4 Pickups + 4 Drops) ---
export const RideStep2 = ({ formData, setFormData }) => {

    const updateLocation = (type, index, value) => {
        const list = type === 'pickup' ? [...formData.pickupLocations] : [...formData.dropLocations];
        list[index] = value;
        setFormData(prev => ({
            ...prev,
            [type === 'pickup' ? 'pickupLocations' : 'dropLocations']: list
        }));
    };

    const handleStopSelect = (type, index, place) => {
        updateLocation(type, index, place.displayName);
    };

    return (
        <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Pickup Section */}
                <div>
                    <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2 bg-green-50 p-2 rounded-lg border border-green-100">
                        <span className="bg-green-500 text-white w-5 h-5 rounded-full flex items-center justify-center text-[10px]">P</span>
                        Detailed Pickups
                    </h3>
                    <div className="space-y-3">
                        {[0, 1, 2, 3].map(i => (
                            <div key={`pickup-${i}`} className="relative">
                                <AddressAutocomplete
                                    initialValue={formData.pickupLocations[i] || ''}
                                    placeholder={`Specific Pickup Point ${i + 1}`}
                                    searchContext={formData.sourceCity} // Context from From City Name
                                    onSelect={(place) => place && handleStopSelect('pickup', i, place)}
                                    className="text-sm"
                                />
                            </div>
                        ))}
                    </div>
                </div>

                {/* Drop Section */}
                <div>
                    <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2 bg-red-50 p-2 rounded-lg border border-red-100 select-none">
                        <span className="bg-red-500 text-white w-5 h-5 rounded-full flex items-center justify-center text-[10px]">D</span>
                        Detailed Drops
                    </h3>
                    <div className="space-y-3">
                        {[0, 1, 2, 3].map(i => (
                            <div key={`drop-${i}`} className="relative">
                                <AddressAutocomplete
                                    initialValue={formData.dropLocations[i] || ''}
                                    placeholder={`Specific Drop Point ${i + 1}`}
                                    searchContext={formData.destinationCity} // Context from To City Name
                                    onSelect={(place) => place && handleStopSelect('drop', i, place)}
                                    className="text-sm"
                                />
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <p className="text-xs text-slate-400 italic text-center mt-4">
                * Search for specific landmarks, addresses, or areas for precise stops.
            </p>
        </div>
    );
};

// --- Step 3: Details ---
export const RideStep3 = ({ formData, handleChange }) => {
    return (
        <div className="space-y-8">
            <h3 className="text-xl font-bold text-slate-800 mb-4 select-none">Trip Schedule & Pricing</h3>

            <div className="space-y-6">
                <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1">Departure Date & Time</label>
                    <div className="relative group">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <FaCalendarAlt className="text-blue-500 group-focus-within:text-blue-600 transition-colors" />
                        </div>
                        <input
                            type="datetime-local"
                            name="departureTime"
                            value={formData.departureTime}
                            onChange={handleChange}
                            className="w-full pl-10 p-4 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none font-medium text-slate-700 transition-all cursor-pointer"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1">Price per Seat (Calculated)</label>
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <FaRupeeSign className="text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                            </div>
                            <input
                                type="number"
                                name="price"
                                value={formData.price}
                                onChange={handleChange}
                                placeholder="e.g. 150"
                                className="w-full pl-10 p-4 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none font-medium text-slate-700 transition-all placeholder-slate-400"
                            />
                        </div>
                        {formData.distanceKm && (
                            <p className="text-xs text-green-600 mt-1 ml-1 font-medium">
                                Distance: {formData.distanceKm} km
                            </p>
                        )}
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1">Available Seats</label>
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <FaChair className="text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                            </div>
                            <input
                                type="number"
                                name="seats"
                                value={formData.seats}
                                onChange={handleChange}
                                placeholder="e.g. 3"
                                min="1"
                                max="10"
                                className="w-full pl-10 p-4 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none font-medium text-slate-700 transition-all placeholder-slate-400"
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Ride Summary Section */}
            {formData.distanceKm && (
                <div className="bg-blue-50 border-2 border-blue-100 rounded-2xl p-6 space-y-4">
                    <h4 className="text-blue-800 font-bold flex items-center gap-2">
                        <FaRupeeSign className="text-blue-600" />
                        Ride Summary & Earnings
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                                <span className="text-slate-500">Total Distance</span>
                                <span className="font-bold text-slate-700">{formData.distanceKm} km</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-slate-500">Price per KM</span>
                                <span className="font-bold text-slate-700">₹{formData.pricePerKm}</span>
                            </div>
                            <div className="pt-2 border-t border-blue-200 flex justify-between">
                                <span className="text-slate-600 font-bold text-sm">Total Ride Fare</span>
                                <span className="font-extrabold text-blue-700">₹{formData.totalFare}</span>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                                <span className="text-slate-500">Available Seats</span>
                                <span className="font-bold text-slate-700">{formData.seats || 0}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-slate-500">Price per Seat</span>
                                <span className="font-bold text-green-600">₹{formData.price || 0}</span>
                            </div>
                            <div className="pt-2 border-t border-blue-200 flex justify-between">
                                <span className="text-slate-600 font-bold text-sm">Est. Total Earnings</span>
                                <span className="font-extrabold text-green-700">₹{(formData.price || 0) * (formData.seats || 0)}</span>
                            </div>
                        </div>
                    </div>

                    <p className="text-[10px] text-blue-400 italic">
                        * Calculations are based on road distance between pickup and drop points.
                    </p>
                </div>
            )}
        </div>
    );
};


