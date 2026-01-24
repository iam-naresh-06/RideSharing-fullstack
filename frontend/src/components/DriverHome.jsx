import React from 'react';
import { FiPower, FiClock, FiActivity, FiStar, FiTrendingUp } from 'react-icons/fi';
import "./css/driverHome.css";

export default function DriverHome({ onGoOnline, driverName = "Captain", earnings = 450 }) {

    // Greeting based on time
    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return "Good Morning";
        if (hour < 18) return "Good Afternoon";
        return "Good Evening";
    };

    return (
        <div className="driver-home-container">
            {/* Header */}
            <div className="home-header">
                <h1 className="greeting-text">
                    {getGreeting()}, <span className="highlight-name">{driverName}</span>
                </h1>
                <p className="subtitle-text">Ready to hit the road?</p>
            </div>

            {/* Earnings Card */}
            <div className="earnings-card">
                <div className="earnings-label">Today's Earnings</div>
                <div className="earnings-amount">₹{earnings}.00</div>
                <div className="earnings-trend">
                    <FiTrendingUp /> +15% vs yesterday
                </div>
            </div>

            {/* GO ONLINE BUTTON */}
            <div className="go-online-container">
                <button className="go-online-btn" onClick={onGoOnline}>
                    <div className="power-icon">
                        <FiPower size={32} />
                    </div>
                    <span>GO ONLINE</span>
                </button>
            </div>

            {/* Quick Stats */}
            <div className="stats-grid">
                <div className="stat-item">
                    <div className="stat-icon bg-blue-100 text-blue-600">
                        <FiClock size={20} />
                    </div>
                    <div className="stat-value">4.5h</div>
                    <div className="stat-label">Online</div>
                </div>
                <div className="stat-item">
                    <div className="stat-icon bg-green-100 text-green-600">
                        <FiActivity size={20} />
                    </div>
                    <div className="stat-value">12</div>
                    <div className="stat-label">Trips</div>
                </div>
                <div className="stat-item">
                    <div className="stat-icon bg-yellow-100 text-yellow-600">
                        <FiStar size={20} />
                    </div>
                    <div className="stat-value">4.9</div>
                    <div className="stat-label">Rating</div>
                </div>
            </div>

            {/* Recent Updates / Incentives */}
            <div className="incentive-section">
                <h3>Incentives</h3>
                <div className="incentive-card">
                    <div className="incentive-progress">
                        <div className="progress-bar" style={{ width: '60%' }} />
                    </div>
                    <div className="incentive-info">
                        <span>Complete 3 more rides</span>
                        <strong>Get ₹100</strong>
                    </div>
                </div>
            </div>
        </div>
    );
}
