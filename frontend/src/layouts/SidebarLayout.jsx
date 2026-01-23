// Imports cleaned up
import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { FiMenu, FiLogOut, FiMoon, FiSun, FiX } from "react-icons/fi";
import { useAuth } from "../auth/AuthContext";
import "../components/css/SidebarLayout.css";
import { useTheme } from "../context/ThemeContext";


export default function SidebarLayout({ menuItems, role, children }) {
    const { auth, logout } = useAuth();
    // Default open on desktop, closed on mobile? 
    // Actually, let's default to true and let CSS handle mobile initial state via media query if needed,
    // OR just default true and use CSS to hide it on mobile unless 'open' class is there.
    // Simpler: Default true.
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const navigate = useNavigate();
    const { theme, toggleTheme } = useTheme();

    // Toggle handler (used by Menu button)
    const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

    const handleLogout = () => {
        logout();
        navigate("/");
    };

    const handleOpenProfile = () => {
        if (role === 'DRIVER') {
            navigate("/driver/profile");
        } else {
            navigate("/user/profile");
        }
    };

    return (
        <div className="layout-container">
            {/* MOBILE OVERLAY */}
            {sidebarOpen && (
                <div className="overlay" onClick={() => setSidebarOpen(false)} />
            )}

            {/* SIDEBAR */}
            {/* SIDEBAR */}
            <aside className={`sidebar ${sidebarOpen ? "open" : "collapsed"}`}>
                <div className="sidebar-header">
                    <span className="brand-logo">RideShare</span>
                    <button
                        className="mobile-toggle ml-auto lg:hidden"
                        onClick={() => setSidebarOpen(false)}
                    >
                        <FiX />
                    </button>
                </div>

                <nav className="sidebar-nav">
                    {menuItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            end={item.end}
                            className={({ isActive }) =>
                                `sidebar-link ${isActive ? "active" : ""}`
                            }
                            onClick={() => setSidebarOpen(false)}
                        >
                            <span className="link-icon">{item.icon}</span>
                            <span>{item.label}</span>
                        </NavLink>
                    ))}
                </nav>

                {/* BOTTOM USER SECTION */}
                <div className="sidebar-footer">
                    <div className="user-snippet">
                        <div className="flex-1 flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity" onClick={handleOpenProfile}>
                            {auth?.profilePicture ? (
                                <img src={auth.profilePicture} alt="Avatar" className="user-avatar" />
                            ) : (
                                <div className="user-avatar flex items-center justify-center text-xs font-bold text-white bg-slate-700">
                                    {auth?.name?.[0]?.toUpperCase() || "U"}
                                </div>
                            )}
                            <div className="user-info">
                                <span className="user-name">{auth?.name || auth?.email?.split('@')[0]}</span>
                                <span className="user-role">{auth?.role}</span>
                            </div>
                        </div>

                        <button onClick={handleLogout} className="logout-icon-btn" title="Logout">
                            <FiLogOut size={18} />
                        </button>
                    </div>
                </div>
            </aside>

            {/* MAIN LAYOUT */}
            <div className="main-area">
                {/* HEADER */}
                <header className="top-header">
                    <div className="flex items-center gap-4">
                        <button
                            className="mobile-toggle text-slate-600 dark:text-slate-300"
                            onClick={toggleSidebar}
                        >
                            <FiMenu />
                        </button>
                        <h2 className="text-lg font-bold text-slate-800 dark:text-white">
                            RideShare
                        </h2>
                    </div>

                    <div className="flex items-center gap-4">
                        <button
                            onClick={toggleTheme}
                            className="p-2 rounded-full text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                            title="Toggle Theme"
                        >
                            {theme === 'dark' ? <FiMoon /> : <FiSun />}
                        </button>
                    </div>
                </header>

                {/* PAGE CONTENT */}
                <main className="page-content">
                    {children}
                </main>
            </div>

            {/* PROFILE MODAL (Still kept for Sidebar User Snippet click if desired, 
                or we can route that too. For now let's keep it as a quick view or redirect?
                The requirement was to make "profile" accessible as a page.
                The bottom snippet click could also go to page.
                Let's update handleOpenProfile to navigate instead of open modal.)
            */}

            {/* We will remove ProfileModal usage for simplicity as per requirement, 
                changing handleOpenProfile to navigate. */}
        </div>
    );
}
