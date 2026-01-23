import React, { useState, useEffect } from "react";
import { FiMapPin, FiHome, FiBriefcase } from "react-icons/fi";
import { searchLocation } from "../utils/locationSearch";
import { getSavedPlaces } from "../api/savedPlacesApi";

import "./css/LocationSearch.css";

// Simple debounce implementation if hook doesn't exist
const useDebounceEffect = (value, delay) => {
    const [debouncedValue, setDebouncedValue] = useState(value);

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);

        return () => {
            clearTimeout(handler);
        };
    }, [value, delay]);

    return debouncedValue;
};

export default function LocationSearch({
    onPickupSelect,
    onDropSelect,
    savedPickupAddress,
    savedDropAddress
}) {
    const [pickupQuery, setPickupQuery] = useState("");
    const [dropQuery, setDropQuery] = useState("");

    const [activeInput, setActiveInput] = useState(null); // 'pickup' | 'drop' | null
    const [suggestions, setSuggestions] = useState([]);
    const [loading, setLoading] = useState(false);

    // Saved Places
    const [savedPlaces, setSavedPlaces] = useState([]);

    useEffect(() => {
        const loadPlaces = async () => {
            try {
                // In a real app we would check auth status before calling
                // For now we assume token is there or request might fail silently
                const places = await getSavedPlaces();
                setSavedPlaces(places || []);
            } catch (e) { console.error("Failed to load saved places"); }
        };
        loadPlaces();
    }, []);

    // Sync with external state changes (e.g. map clicks)
    useEffect(() => {
        if (savedPickupAddress) setPickupQuery(savedPickupAddress);
    }, [savedPickupAddress]);

    useEffect(() => {
        if (savedDropAddress) setDropQuery(savedDropAddress);
    }, [savedDropAddress]);

    // Debounced Search
    const debouncedPickup = useDebounceEffect(pickupQuery, 500);
    const debouncedDrop = useDebounceEffect(dropQuery, 500);

    useEffect(() => {
        const query = activeInput === 'pickup' ? debouncedPickup : debouncedDrop;

        // Use Saved Places Logic if query is empty
        if ((!query || query.length === 0) && activeInput) {
            setSuggestions([]);
            return;
        }

        if (!query || query.length < 3 || !activeInput) {
            setSuggestions([]);
            return;
        }

        const fetchSuggestions = async () => {
            setLoading(true);
            const results = await searchLocation(query);
            setSuggestions(results);
            setLoading(false);
        };

        fetchSuggestions();
    }, [debouncedPickup, debouncedDrop, activeInput]);


    const handleSelect = (item) => {
        if (activeInput === 'pickup') {
            setPickupQuery(item.display_name.split(',')[0]); // Shorten for display
            onPickupSelect(item);
        } else {
            setDropQuery(item.display_name.split(',')[0]);
            onDropSelect(item);
        }
        setActiveInput(null);
        setSuggestions([]);
    };

    const renderIcon = (name) => {
        if (name?.toLowerCase() === 'home') return <FiHome />;
        if (name?.toLowerCase() === 'work') return <FiBriefcase />;
        return <FiMapPin />;
    };

    return (
        <div className="location-search-container">
            <div className="search-inputs">

                {/* Decorative Line */}
                <div className="connector-line">
                    <div className="dot-green" />
                    <div className="line-vertical" />
                    <div className="dot-red" />
                </div>

                <div className="inputs-wrapper">
                    {/* PICKUP INPUT */}
                    <div className="input-group">
                        <input
                            className="search-input"
                            placeholder="Current Location"
                            value={pickupQuery}
                            onChange={(e) => setPickupQuery(e.target.value)}
                            onFocus={() => { setActiveInput('pickup'); setSuggestions([]); }}
                        />
                        {pickupQuery && activeInput === 'pickup' && (
                            <button className="clear-btn" onClick={() => setPickupQuery("")}>×</button>
                        )}
                    </div>

                    <div className="divider" />

                    {/* DROP INPUT */}
                    <div className="input-group">
                        <input
                            className="search-input"
                            placeholder="Where to?"
                            value={dropQuery}
                            onChange={(e) => setDropQuery(e.target.value)}
                            onFocus={() => { setActiveInput('drop'); setSuggestions([]); }}
                        />
                        {dropQuery && activeInput === 'drop' && (
                            <button className="clear-btn" onClick={() => setDropQuery("")}>×</button>
                        )}
                    </div>
                </div>
            </div>

            {/* SUGGESTIONS LIST / SAVED PLACES */}
            {activeInput && (
                <div className="suggestions-list animate-slide-down">

                    {/* Show Loading */}
                    {loading && (
                        <div className="suggestion-item loading">
                            <span className="spinner-small" /> Searching...
                        </div>
                    )}

                    {/* Current Location Option (Only for Pickup) */}
                    {activeInput === 'pickup' && !loading && !pickupQuery && (
                        <div className="suggestion-item" onClick={() => {
                            if (navigator.geolocation) {
                                setLoading(true);
                                navigator.geolocation.getCurrentPosition(async (pos) => {
                                    const { latitude, longitude } = pos.coords;
                                    const res = await import("../utils/locationSearch").then(m => m.reverseGeocode(latitude, longitude));
                                    if (res) {
                                        onPickupSelect(res);
                                        setPickupQuery(res.display_name.split(',')[0]);
                                        setActiveInput(null);
                                    }
                                    setLoading(false);
                                }, (err) => {
                                    console.error(err);
                                    setLoading(false);
                                });
                            }
                        }}>
                            <div className="suggestion-icon" style={{ color: '#3b82f6' }}>
                                <FiMapPin />
                            </div>
                            <div className="suggestion-details">
                                <span className="suggestion-main" style={{ color: '#3b82f6' }}>Use Current Location</span>
                                <span className="suggestion-sub">Using GPS</span>
                            </div>
                        </div>
                    )}

                    {/* Show Suggestions */}
                    {!loading && suggestions.length > 0 && suggestions.map((item, idx) => (
                        <div
                            key={idx}
                            className="suggestion-item"
                            onClick={() => handleSelect(item)}
                        >
                            <div className="suggestion-icon">
                                <FiMapPin />
                            </div>
                            <div className="suggestion-details">
                                <span className="suggestion-main">{item.display_name.split(',')[0]}</span>
                                <span className="suggestion-sub">{item.display_name.split(',').slice(1).join(',')}</span>
                            </div>
                        </div>
                    ))}

                    {/* Show Saved Places (Only when no query) */}
                    {!loading && suggestions.length === 0 && (
                        <>
                            <div className="list-header">Saved Places</div>
                            {savedPlaces.map(place => (
                                <div key={place.id} className="suggestion-item" onClick={() => handleSelect({ lat: place.lat, lng: place.lng, display_name: place.address })}>
                                    <div className="suggestion-icon saved">
                                        {renderIcon(place.name)}
                                    </div>
                                    <div className="suggestion-details">
                                        <span className="suggestion-main">{place.name}</span>
                                        <span className="suggestion-sub">{place.address}</span>
                                    </div>
                                </div>
                            ))}
                            {savedPlaces.length === 0 && (
                                <div className="empty-state">No saved places yet.</div>
                            )}
                        </>
                    )}
                </div>
            )}
        </div>
    );
}
