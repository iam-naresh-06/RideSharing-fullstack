import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiMapPin, FiShield, FiCreditCard, FiArrowRight } from "react-icons/fi";
import "../components/css/landingPage.css";

export default function LandingPage() {
    const navigate = useNavigate();

    return (
        <div className="landing-container relative">

            {/* BACKGROUND BLUR ELEMENTS */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-500/20 rounded-full blur-[100px] animate-pulse" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-500/20 rounded-full blur-[100px] animate-pulse delay-1000" />
            </div>

            {/* NAVBAR */}
            <nav className="landing-navbar">
                <div className="landing-logo">RideShare</div>
                <div className="nav-links flex gap-4">
                    <button className="text-slate-600 dark:text-slate-300 font-semibold text-sm hover:text-slate-900 dark:hover:text-white transition-colors" onClick={() => navigate("/driver/login")}>
                        Drive with us
                    </button>
                    <button className="btn-ghost" onClick={() => navigate("/login")}>
                        Log In
                    </button>
                    <Link to="/login" className="btn-primary">
                        Sign Up
                    </Link>
                </div>
            </nav>

            {/* HERO */}
            <header className="hero-section">
                <h1 className="hero-title">Ride into the <br /> Future.</h1>
                <p className="hero-subtitle">
                    Experience the safest, fastest, and most reliable ride-sharing platform.
                    Whether you're driving or riding, we've got you covered.
                </p>

                <div className="hero-cta flex gap-4">
                    <Link to="/login" className="btn-primary flex items-center gap-2">
                        Get Started <FiArrowRight />
                    </Link>
                    <button
                        onClick={() => navigate("/driver/login")}
                        className="btn-ghost border border-slate-300 rounded-full px-6 py-3 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800 transition-all font-semibold"
                    >
                        Become a Driver
                    </button>
                </div>

                <div className="hero-visual">
                    {/* Abstract Visual Representation */}
                    <div className="relative w-64 h-64">
                        <div className="absolute inset-0 bg-blue-500 rounded-full opacity-20 blur-xl animate-pulse"></div>
                        <div className="absolute inset-4 bg-purple-600 rounded-full opacity-20 blur-xl animate-pulse delay-75"></div>
                        <div className="absolute inset-0 flex items-center justify-center">
                            <FiMapPin size={80} className="text-blue-600 drop-shadow-lg animate-bounce" />
                        </div>
                    </div>
                </div>
            </header>

            {/* FEATURES */}
            <section className="features-section">
                <div className="feature-card">
                    <FiMapPin className="feature-icon" />
                    <h3>Smart Routing</h3>
                    <p>Optimized routes to get you to your destination faster than ever before.</p>
                </div>
                <div className="feature-card">
                    <FiShield className="feature-icon" color="#8b5cf6" />
                    <h3>Safety First</h3>
                    <p>Verified drivers and real-time tracking ensure your peace of mind.</p>
                </div>
                <div className="feature-card">
                    <FiCreditCard className="feature-icon" color="#10b981" />
                    <h3>Secure Wallet</h3>
                    <p>Cashless payments and easy wallet integration for seamless transactions.</p>
                </div>
            </section>

            {/* FOOTER */}
            <footer className="landing-footer">
                <p>© {new Date().getFullYear()} RideShare Inc. All rights reserved.</p>
            </footer>
        </div>
    );
}
