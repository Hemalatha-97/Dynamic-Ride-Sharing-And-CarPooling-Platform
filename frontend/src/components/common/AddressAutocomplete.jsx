import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { FaMapMarkerAlt, FaSearch } from 'react-icons/fa';
import { rideService } from '../../services/api';

// In-memory cache for suggestions
const suggestionCache = new Map();

const AddressAutocomplete = ({ label, onSelect, placeholder, initialValue, searchContext, className }) => {
    const [query, setQuery] = useState(initialValue || '');
    const [suggestions, setSuggestions] = useState([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [isSearching, setIsSearching] = useState(false);
    const wrapperRef = useRef(null);
    const debounceTimer = useRef(null);

    useEffect(() => {
        setQuery(initialValue || '');
    }, [initialValue]);

    useEffect(() => {
        setSuggestions([]);
    }, [searchContext]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
                setShowSuggestions(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const fetchSuggestions = async (input) => {
        if (!input || input.length < 3) {
            setSuggestions([]);
            return;
        }

        let searchQuery = input;
        if (searchContext) {
            const cleanContext = searchContext.replace(/, India$/i, '').trim();
            searchQuery = `${input}, ${cleanContext}`;
        }

        // Check local cache first for immediate response
        if (suggestionCache.has(searchQuery)) {
            setSuggestions(suggestionCache.get(searchQuery));
            setShowSuggestions(true);
            return;
        }

        setIsSearching(true);
        console.log(`Autocomplete: Fetching suggestions for "${searchQuery}"`);
        try {
            // Call backend API which handles caching and provider selection (Photon/Nominatim)
            const response = await rideService.searchLocations(searchQuery);
            const data = response.data;
            console.log("Autocomplete: API Response Data:", data);

            let formatted = [];

            // Handle Photon format (GeoJSON)
            if (data && data.features) {
                formatted = data.features.map(f => {
                    const p = f.properties;
                    const nameParts = [p.name, p.street, p.district, p.city, p.state, p.country].filter(Boolean);
                    const displayName = Array.from(new Set(nameParts)).join(', ');

                    return {
                        id: f.properties.osm_id || Math.random(),
                        display_name: displayName,
                        lat: f.geometry.coordinates[1],
                        lon: f.geometry.coordinates[0],
                        city: p.city || p.district || p.state
                    };
                });
            }
            // Handle Nominatim format (Array)
            else if (Array.isArray(data)) {
                formatted = data.map(item => ({
                    id: item.place_id,
                    display_name: item.display_name,
                    lat: parseFloat(item.lat),
                    lon: parseFloat(item.lon)
                }));
            }

            if (formatted.length > 0) {
                suggestionCache.set(searchQuery, formatted);
                setSuggestions(formatted);
                setShowSuggestions(true);
            } else {
                setSuggestions([]);
            }
        } catch (error) {
            console.error("Autocomplete error:", error);
            setSuggestions([]);
        } finally {
            setIsSearching(false);
        }
    };

    const handleInputChange = (e) => {
        const value = e.target.value;
        setQuery(value);

        // Clear suggestions when typing starts to avoid showing stale results
        if (value.length < 2) {
            setSuggestions([]);
            setShowSuggestions(false);
        }

        // Only update parent city if it's long enough or empty (to allow clearing)
        if (onSelect && (value.length >= 2 || value === '')) {
            onSelect({
                displayName: value,
                city: value.split(',')[0].trim()
            });
        }

        if (debounceTimer.current) clearTimeout(debounceTimer.current);
        debounceTimer.current = setTimeout(() => {
            fetchSuggestions(value);
        }, 400); // 400ms debounce
    };

    const handleSelect = (suggestion) => {
        setQuery(suggestion.display_name);
        setSuggestions([]);
        setShowSuggestions(false);
        if (onSelect) {
            onSelect({
                displayName: suggestion.display_name,
                lat: suggestion.lat,
                lon: suggestion.lon,
                city: suggestion.city
            });
        }
    };

    return (
        <div className={`relative group/input ${className}`} ref={wrapperRef}>
            {label && (
                <div className={`absolute left-4 top-4 ${label === 'Pickup' ? 'text-blue-600' : 'text-red-500'} z-10`}>
                    <FaMapMarkerAlt />
                </div>
            )}
            <div className="relative">
                <input
                    type="text"
                    placeholder={placeholder}
                    className={`w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 ${label ? 'pl-12' : 'pl-4'} pr-4 text-slate-800 placeholder-slate-400 outline-none focus:ring-2 ${label === 'Pickup' ? 'focus:ring-blue-500' : 'focus:ring-red-500'} focus:border-transparent transition-all shadow-inner`}
                    value={query}
                    onChange={handleInputChange}
                    onFocus={() => query.length >= 3 && setShowSuggestions(true)}
                />
                {isSearching && (
                    <div className="absolute right-4 top-4 text-slate-400 text-xs animate-pulse font-bold">
                        Searching...
                    </div>
                )}
            </div>

            {showSuggestions && suggestions.length > 0 && (
                <ul className="absolute z-50 w-full bg-white border border-slate-200 rounded-xl mt-1 shadow-xl max-h-60 overflow-y-auto">
                    {suggestions.map((item) => (
                        <li
                            key={item.id}
                            className="px-4 py-3 hover:bg-slate-50 cursor-pointer flex items-start gap-2 border-b border-slate-50 last:border-0 transition-colors"
                            onClick={() => handleSelect(item)}
                        >
                            <FaSearch className="text-slate-300 mt-1 shrink-0" size={12} />
                            <span className="text-sm text-slate-700 line-clamp-2">{item.display_name}</span>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

export default AddressAutocomplete;
