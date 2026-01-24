import React from 'react';
import { FiSearch, FiMapPin, FiClock, FiBriefcase, FiHome, FiBox, FiCalendar } from 'react-icons/fi';
import "./css/userHome.css";

export default function UserHome({ onSearchClick, onLocationSelect, userName = "User" }) {

    // Greeting based on time
    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return "Good Morning";
        if (hour < 18) return "Good Afternoon";
        return "Good Evening";
    };

    // Mock recent locations (In real app, fetch from history API)
    const recentLocations = [
        { id: 1, name: "SKCET College", address: "Kuniamuthur, Coimbatore", icon: <FiBriefcase /> },
        { id: 2, name: "Brookefields Mall", address: "Dr Krishnasamy Mudaliyar Rd", icon: <FiClock /> },
        { id: 3, name: "Home", address: "Gandhipuram, 3rd Street", icon: <FiHome /> },
    ];

    return (
        <div className="user-home-container">
            {/* Header / Greeting */}
            <div className="home-header">
                <h1 className="greeting-text">
                    {getGreeting()}, <span className="highlight-name">{userName}</span>
                </h1>
                <p className="subtitle-text">Where are you going today?</p>
            </div>

            {/* "Where to?" Search Trigger */}
            <div className="search-trigger-box" onClick={onSearchClick}>
                <FiSearch size={22} className="search-icon" />
                <span className="placeholder-text">Where to?</span>
                <div className="time-badge">
                    <FiClock size={14} /> Now
                </div>
            </div>

            {/* Quick Actions (Grid) */}
            <div className="quick-actions-grid">
                <button className="action-card primary" onClick={onSearchClick}>
                    <div className="card-image-ride" />
                    <span className="card-label">Ride</span>
                </button>
                <button className="action-card" onClick={onSearchClick}>
                    <div className="card-icon"><FiBox size={28} /></div>
                    <span className="card-label">Package</span>
                </button>
                <button className="action-card" onClick={onSearchClick}>
                    <div className="card-icon"><FiCalendar size={28} /></div>
                    <span className="card-label">Reserve</span>
                </button>
            </div>

            {/* Recent Locations */}
            <div className="recent-section">
                <div className="section-header">
                    <h3>Recent</h3>
                    <button className="see-all-btn">See All</button>
                </div>

                <div className="recent-list">
                    {recentLocations.map((loc) => (
                        <div
                            key={loc.id}
                            className="recent-item"
                            onClick={() => onLocationSelect({ display_name: loc.address, lat: 0, lng: 0 })} // Mock selection
                        >
                            <div className="location-icon-box">
                                {loc.icon}
                            </div>
                            <div className="location-details">
                                <h4>{loc.name}</h4>
                                <p>{loc.address}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Promo Banner (Optional) */}
            <div className="promo-banner">
                <div className="promo-content">
                    <h4>Get 20% off rides</h4>
                    <p>Use code <b>SKCET20</b> today!</p>
                </div>
                <div className="promo-visual">🎁</div>
            </div>
        </div>
    );
}
