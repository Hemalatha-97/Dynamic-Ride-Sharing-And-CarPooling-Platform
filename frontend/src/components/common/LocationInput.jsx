import React, { useEffect, useRef, useState } from 'react';
import { FaMapMarkerAlt, FaSearch } from 'react-icons/fa';
import { rideService } from '../../services/api';

/**
 * LocationInput Component
 * Uses Backend Proxy for Nominatim (OpenStreetMap)
 * 
 * @param {string} value - Current value of the input
 * @param {function} onChange - Handler for input changes (text)
 * @param {function} onPlaceSelect - Handler for place selection (place object)
 * @param {string} placeholder - Input placeholder
 * @param {boolean} disabled - Whether input is disabled
 * @param {string} className - Additional classes
 */
const LocationInput = ({
    value,
    onChange,
    onPlaceSelect,
    placeholder = "Enter a location",
    disabled = false,
    className = "",
    searchContext = "",
    icon: Icon = FaMapMarkerAlt
}) => {
    const [suggestions, setSuggestions] = useState([]);
    const [showDropdown, setShowDropdown] = useState(false);
    const [loading, setLoading] = useState(false);

    // Local value to handle immediate typing updates while parent state might be debounced or just for display
    // However, since parent controls value, we rely on props. But for search query we need immediate feedback.
    // Actually, following the pattern of controlled component:

    const wrapperRef = useRef(null);

    // Debounce logic
    useEffect(() => {
        const timer = setTimeout(() => {
            if (value && value.length > 2) {
                fetchSuggestions(value);
            } else {
                setSuggestions([]);
            }
        }, 1000); // 1 second debounce

        return () => clearTimeout(timer);
    }, [value]);

    const fetchSuggestions = async (query) => {
        setLoading(true);
        try {
            // Append context if available (e.g. "Kukatpally, Hyderabad")
            const effectiveQuery = searchContext ? `${query}, ${searchContext}` : query;

            // Call our backend proxy via central service
            const response = await rideService.searchLocations(effectiveQuery);
            setSuggestions(response.data || []);
            setShowDropdown(true);
        } catch (error) {
            console.error("Error fetching locations:", error);
            setSuggestions([]);
        } finally {
            setLoading(false);
        }
    };

    const handleSelect = (place) => {
        const address = place.display_name;
        if (onPlaceSelect) {
            // Adapt Nominatim structure to our expected standard
            onPlaceSelect({
                formatted_address: address,
                name: place.name || address.split(',')[0],
                geometry: {
                    location: {
                        lat: () => parseFloat(place.lat),
                        lng: () => parseFloat(place.lon)
                    }
                },
                original: place
            });
        }

        // Update input value
        if (onChange) {
            // We simulate an event to keep compatible with previous usage
            onChange({ target: { value: address, name: 'location-input' } });
        }

        setShowDropdown(false);
    };

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
                setShowDropdown(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [wrapperRef]);

    return (
        <div ref={wrapperRef} className={`relative ${className}`}>
            <Icon className="absolute top-3.5 left-3 text-slate-400 z-10" />
            <input
                type="text"
                value={value}
                onChange={onChange} // Directly allow typing
                onFocus={() => {
                    if (suggestions.length > 0) setShowDropdown(true);
                }}
                placeholder={placeholder}
                disabled={disabled}
                className="w-full pl-10 p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none font-medium text-slate-700"
                autoComplete="off"
            />
            {loading && (
                <div className="absolute right-3 top-3.5 text-slate-400">
                    <FaSearch className="animate-spin" />
                </div>
            )}

            {showDropdown && suggestions.length > 0 && (
                <div className="absolute z-50 w-full bg-white border border-slate-100 shadow-xl rounded-lg mt-1 max-h-60 overflow-y-auto">
                    {suggestions.map((place, i) => (
                        <div
                            key={place.place_id || i}
                            onClick={() => handleSelect(place)}
                            className="p-3 hover:bg-slate-50 cursor-pointer text-sm font-medium text-slate-700 border-b border-slate-50 last:border-0 flex items-start gap-2"
                        >
                            <FaMapMarkerAlt className="mt-1 text-slate-400 flex-shrink-0" />
                            <span>{place.display_name}</span>
                        </div>
                    ))}
                    <div className="p-2 text-xs text-right text-slate-400 bg-slate-50">
                        Map data © OpenStreetMap
                    </div>
                </div>
            )}
        </div>
    );
};

export default LocationInput;
