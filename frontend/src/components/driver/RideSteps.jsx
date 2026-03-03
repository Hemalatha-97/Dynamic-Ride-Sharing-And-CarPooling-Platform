import { FaMapMarkerAlt, FaCity, FaCalendarAlt, FaRupeeSign, FaChair, FaCar, FaExclamationTriangle, FaCheckCircle, FaMotorcycle, FaClock, FaRoute, FaMagic } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import AddressAutocomplete from '../common/AddressAutocomplete';

import RouteMap from '../common/RouteMap';

// --- Step 1: Source & Destination Selection (Nominatim) ---
export const RideStep1 = ({ formData, handleChange, setFormData, errors = {} }) => {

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
        const coordPrefix = field === 'destination' ? 'dest' : field;
        setFormData(prev => ({
            ...prev,
            [`${field}City`]: (place.city || place.displayName.split(',')[0]).trim(),
            [`${coordPrefix}Lat`]: place.lat,
            [`${coordPrefix}Lng`]: place.lon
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
                {(formData.distanceKm || formData.farePricePerSeat) && (
                    <div className="absolute top-4 right-4 flex flex-col gap-2 items-end z-10">
                        {formData.distanceKm && (
                            <div className="bg-white/90 backdrop-blur px-3 py-1.5 rounded-lg shadow-sm border border-slate-200 flex items-center gap-2">
                                <span className="text-blue-600 font-bold text-sm">{formData.distanceKm} km</span>
                                <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Distance</span>
                            </div>
                        )}
                        {formData.farePricePerSeat && (
                            <div className="bg-emerald-600 px-3 py-1.5 rounded-lg shadow-lg border border-emerald-500 flex items-center gap-2 animate-in slide-in-from-right duration-500">
                                <span className="text-white font-black text-sm">₹{formData.farePricePerSeat}</span>
                                <span className="text-emerald-100 text-[10px] font-bold uppercase tracking-wider">Est. Fare</span>
                            </div>
                        )}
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
                        className={`text-sm ${errors.sourceCity ? 'ring-2 ring-red-500 rounded-2xl' : ''}`}
                    />
                    {errors.sourceCity && <p className="text-red-500 text-[10px] font-bold mt-1 ml-1">{errors.sourceCity}</p>}
                </div>

                {/* Destination City */}
                <div className="relative">
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Destination City</label>
                    <AddressAutocomplete
                        initialValue={formData.destinationCity}
                        placeholder="e.g. Bangalore"
                        onSelect={(place) => place && handleCitySelect('destination', place)}
                        className={`text-sm ${errors.destinationCity ? 'ring-2 ring-red-500 rounded-2xl' : ''}`}
                    />
                    {errors.destinationCity && <p className="text-red-500 text-[10px] font-bold mt-1 ml-1">{errors.destinationCity}</p>}
                </div>
            </div>

        </div>
    );
};

// --- Step 2: Stops (4 Pickups + 4 Drops) ---
export const RideStep2 = ({ formData, setFormData }) => {

    const updateLocation = (type, index, place) => {
        const list = type === 'pickup' ? [...formData.pickupLocations] : [...formData.dropLocations];
        const coordList = type === 'pickup' ? [...formData.pickupCoords] : [...formData.dropCoords];

        list[index] = place.displayName;
        coordList[index] = { lat: place.lat, lon: place.lon };

        setFormData(prev => ({
            ...prev,
            [type === 'pickup' ? 'pickupLocations' : 'dropLocations']: list,
            [type === 'pickup' ? 'pickupCoords' : 'dropCoords']: coordList
        }));
    };

    const handleStopSelect = (type, index, place) => {
        updateLocation(type, index, place);
    };

    return (
        <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Pickup Section */}
                <div>
                    <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2 bg-green-50 p-2 rounded-lg border border-green-100">
                        <span className="bg-green-500 text-white v-5 h-5 rounded-full flex items-center justify-center text-[10px]">P</span>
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
export const RideStep3 = ({ formData, handleChange, setFormData, vehicles = [], errors = {} }) => {
    const handleVehicleSelect = (id) => {
        setFormData(prev => ({ ...prev, vehicleId: id }));
    };

    return (
        <div className="space-y-10">
            {/* 1. Vehicle selection (Most Prominent) */}
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <label className="block text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Select Vehicle for this Ride</label>
                    {vehicles.length > 0 && (
                        <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-lg uppercase tracking-wider">
                            {vehicles.length} Available
                        </span>
                    )}
                </div>
                {vehicles.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {vehicles.map(v => {
                            const isSelected = formData.vehicleId === v.id;
                            return (
                                <div
                                    key={v.id}
                                    onClick={() => handleVehicleSelect(v.id)}
                                    className={`relative p-5 rounded-[1.5rem] border-2 transition-all cursor-pointer flex items-center gap-4 ${isSelected
                                        ? 'border-blue-600 bg-blue-50/50 ring-4 ring-blue-50 shadow-blue-100 shadow-xl'
                                        : 'border-slate-100 bg-slate-50/50 hover:border-slate-300 hover:bg-white'
                                        }`}
                                >
                                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl ${isSelected ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'bg-white text-slate-400 border border-slate-200'
                                        }`}>
                                        {v.vehicleType === 'Bike' ? <FaMotorcycle /> : <FaCar />}
                                    </div>
                                    <div className="flex-1">
                                        <h4 className={`font-black text-sm uppercase tracking-tight ${isSelected ? 'text-blue-900' : 'text-slate-700'}`}>
                                            {v.vehicleModel}
                                        </h4>
                                        <p className={`text-[11px] font-mono font-bold mt-0.5 ${isSelected ? 'text-blue-600' : 'text-slate-400'}`}>
                                            {v.vehicleNumber}
                                        </p>
                                    </div>
                                    {isSelected && (
                                        <FaCheckCircle className="text-blue-600 text-xl absolute -top-2 -right-2 bg-white rounded-full p-0.5 shadow-sm" />
                                    )}
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="bg-amber-50 border border-amber-200 p-8 rounded-[2rem] flex items-start gap-4">
                        <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center text-amber-600 shrink-0 text-xl">
                            <FaExclamationTriangle />
                        </div>
                        <div>
                            <p className="text-base font-black text-amber-900 leading-none">No Vehicles Found</p>
                            <p className="text-sm text-amber-700 mt-2 leading-relaxed font-medium">
                                Setup your wheels in your profile before you can hit the road!
                            </p>
                            <Link to="/driver/profile" className="inline-block mt-4 text-xs font-black text-white bg-amber-600 px-5 py-2.5 rounded-xl hover:bg-amber-700 transition uppercase tracking-widest shadow-lg shadow-amber-200">
                                Register Vehicle
                            </Link>
                        </div>
                    </div>
                )}
            </div>

            {/* 2. Date & Time Selection (Enhanced) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-slate-50/50 p-8 rounded-[2.5rem] border border-slate-100 shadow-inner">
                <div className="space-y-3">
                    <label className="block text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Ride Departure Date</label>
                    <div className="relative group">
                        <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none text-blue-500 group-focus-within:scale-110 transition-all">
                            <FaCalendarAlt className="text-lg" />
                        </div>
                        <input
                            type="date"
                            name="rideDate"
                            value={formData.rideDate}
                            onChange={handleChange}
                            className={`w-full pl-14 pr-6 py-5 bg-white border-2 ${errors.rideDate ? 'border-red-500 bg-red-50/30' : 'border-slate-100'} rounded-[1.5rem] focus:ring-8 focus:ring-blue-100 focus:border-blue-500 outline-none font-black text-slate-700 transition-all text-base shadow-sm hover:border-slate-200`}
                        />
                    </div>
                    {errors.rideDate && <p className="text-red-500 text-[10px] font-bold mt-1 ml-3 flex items-center gap-1">
                        <FaExclamationTriangle className="text-[9px]" /> {errors.rideDate}
                    </p>}
                </div>

                <div className="space-y-3">
                    <label className="block text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Departure Time</label>
                    <div className="relative group">
                        <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none text-indigo-500 group-focus-within:scale-110 transition-all">
                            <FaClock className="text-lg" />
                        </div>
                        <input
                            type="time"
                            name="rideTime"
                            value={formData.rideTime}
                            onChange={handleChange}
                            className={`w-full pl-14 pr-6 py-5 bg-white border-2 ${errors.rideTime ? 'border-red-500 bg-red-50/30' : 'border-slate-100'} rounded-[1.5rem] focus:ring-8 focus:ring-indigo-100 focus:border-indigo-500 outline-none font-black text-slate-700 transition-all text-base shadow-sm hover:border-slate-200`}
                        />
                    </div>
                    {errors.rideTime && <p className="text-red-500 text-[10px] font-bold mt-1 ml-3 flex items-center gap-1">
                        <FaExclamationTriangle className="text-[9px]" /> {errors.rideTime}
                    </p>}
                </div>
            </div>

            {/* 3. Pricing & Seats (Simplified) */}
            <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="space-y-2">
                        <label className="block text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Price per KM</label>
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-blue-500 group-focus-within:scale-110 transition-transform">
                                <FaRoute />
                            </div>
                            <input
                                type="number"
                                name="pricePerKm"
                                value={formData.pricePerKm || ''}
                                onChange={(e) => {
                                    const val = e.target.value;
                                    setFormData(prev => ({
                                        ...prev,
                                        pricePerKm: val,
                                        // Auto-calculate suggested fare per seat
                                        farePricePerSeat: val && prev.distanceKm ? Math.round((parseFloat(val) * prev.distanceKm) / (prev.seats || 1)) : prev.farePricePerSeat
                                    }));
                                }}
                                placeholder="0"
                                className="w-full pl-10 pr-4 py-4 bg-white border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none font-bold text-slate-800 transition-all text-sm"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="block text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Base Price</label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 font-bold">₹</div>
                            <input
                                type="number"
                                name="basePrice"
                                value={formData.basePrice}
                                onChange={handleChange}
                                placeholder="0"
                                className="w-full pl-10 pr-4 py-4 bg-white border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none font-bold text-slate-800 transition-all text-sm"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="block text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Fare per Seat</label>
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-emerald-500 font-bold group-focus-within:scale-110 transition-transform">₹</div>
                            <input
                                type="number"
                                name="farePricePerSeat"
                                value={formData.farePricePerSeat}
                                onChange={handleChange}
                                placeholder="0"
                                className={`w-full pl-10 pr-4 py-4 bg-white border ${errors.farePricePerSeat ? 'border-red-500' : 'border-slate-200'} rounded-2xl focus:ring-4 focus:ring-emerald-100 focus:border-emerald-500 outline-none font-bold text-slate-800 transition-all text-sm`}
                            />
                            {formData.pricePerKm && (
                                <div className="absolute right-3 top-1/2 -translate-y-1/2 text-[9px] font-black text-blue-500 bg-blue-50 px-2 py-1 rounded-md flex items-center gap-1 animate-pulse">
                                    <FaMagic className="text-[10px]" /> AUTO
                                </div>
                            )}
                        </div>
                        {errors.farePricePerSeat && <p className="text-red-500 text-[10px] font-bold mt-1 ml-1">{errors.farePricePerSeat}</p>}
                    </div>

                    <div className="space-y-2">
                        <label className="block text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Available Seats</label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-blue-500"><FaChair /></div>
                            <input
                                type="number"
                                name="seats"
                                value={formData.seats}
                                onChange={handleChange}
                                min="1"
                                max="10"
                                placeholder="1"
                                className="w-full pl-10 pr-4 py-4 bg-white border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none font-bold text-slate-800 transition-all text-sm"
                            />
                        </div>
                    </div>
                </div>

                {/* Simplified Earnings Summary */}
                <div className="bg-emerald-50 border-2 border-emerald-100 rounded-[2rem] p-8">
                    <div className="flex flex-col sm:flex-row justify-between items-center gap-6">
                        <div className="space-y-1 text-center sm:text-left">
                            <h4 className="text-emerald-900 font-black uppercase tracking-tight text-lg leading-none">Potential Earnings</h4>
                            <p className="text-emerald-600 text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                                <FaCheckCircle className="text-xs" /> Reliable Income Estimation
                            </p>
                        </div>
                        <div className="text-center sm:text-right">
                            <p className="text-3xl font-black text-emerald-700 flex items-center justify-center sm:justify-end">
                                ₹{parseFloat(formData.basePrice || 0) + (parseFloat(formData.farePricePerSeat || 0) * parseInt(formData.seats || 0))}
                            </p>
                            <p className="text-[10px] font-bold text-emerald-500/80 uppercase tracking-widest mt-1 italic">
                                * calculated as (₹{formData.basePrice || 0} base + ₹{formData.farePricePerSeat || 0} × {formData.seats || 0} seats)
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
