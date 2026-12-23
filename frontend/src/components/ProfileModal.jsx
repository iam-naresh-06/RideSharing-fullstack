import React, { useState, useEffect, useCallback } from "react";
import { getUserRides } from "../api/userApi";
import { getDriverRides } from "../api/driverApi";
import { getWalletBalance, addMoney } from "../api/walletApi";
import { useToast } from "../context/ToastContext";
import RatingDisplay from "./RatingDisplay";

export default function ProfileModal({ isOpen, onClose, user, onSave, role = "PASSENGER" }) {
    const toast = useToast();
    const [activeTab, setActiveTab] = useState("profile"); // profile, history, wallet
    const [formData, setFormData] = useState({ name: "", phone: "", email: "", profilePicture: "" });
    const [rides, setRides] = useState([]);
    const [wallet, setWallet] = useState({ balance: 0 });
    const [loading, setLoading] = useState(false);

    // Sync user data
    useEffect(() => {
        if (user) {
            setFormData({
                name: user.name || "",
                phone: user.phone || "",
                email: user.email || "",
                profilePicture: user.profilePicture || ""
            });
        }
    }, [user]);

    // Load Tab Data
    const loadHistory = useCallback(async () => {
        try {
            const data = role === "DRIVER" ? await getDriverRides() : await getUserRides();
            // Sort by latest
            setRides(data.reverse());
        } catch (error) {
            console.error("Failed to load history", error);
            toast.error("Failed to load ride history.");
        }
    }, [role, toast]);

    const loadWallet = useCallback(async () => {
        try {
            const data = await getWalletBalance();
            setWallet(data);
        } catch (error) {
            console.error("Failed to load wallet", error);
            toast.error("Failed to load wallet balance.");
        }
    }, [toast]);

    // Load Tab Data
    useEffect(() => {
        if (isOpen) {
            if (activeTab === "history") loadHistory();
            if (activeTab === "wallet") loadWallet();
        }
    }, [isOpen, activeTab, loadHistory, loadWallet]);

    const handleAddMoney = async (amount) => {
        try {
            await addMoney(amount);
            loadWallet();
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to add money");
        }
    };

    const getInitials = (name) => {
        if (!name) return "U";
        return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.phone || formData.phone.length < 10) {
            toast.warning("Please enter a valid phone number");
            return;
        }
        setLoading(true);
        try {
            await onSave({
                name: formData.name,
                phone: formData.phone,
                email: formData.email, // Passing email
                profilePicture: formData.profilePicture // Pass image URL
            });
            toast.success("Profile updated!");
            onClose();
        } catch (e) {
            console.error("Failed to update profile", e);
            toast.error("Failed to update profile");
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-[1000] backdrop-blur-sm">
            <div className="bg-white w-[90%] max-w-[450px] rounded-2xl p-6 shadow-xl max-h-[85vh] flex flex-col">
                <div className="flex flex-col items-center mb-5 relative shrink-0">
                    <button
                        className="absolute top-0 right-0 bg-transparent border-none text-2xl cursor-pointer text-slate-400 p-1 leading-none transition-colors hover:text-red-500"
                        onClick={onClose}
                    >
                        &times;
                    </button>

                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 text-white flex justify-center items-center text-3xl font-bold shadow-lg shadow-blue-500/20 overflow-hidden">
                        {formData.profilePicture ? (
                            <img
                                src={formData.profilePicture}
                                alt="Profile"
                                className="w-full h-full object-cover"
                                onError={(e) => { e.target.style.display = 'none'; }} // Fallback if broken link
                            />
                        ) : (
                            getInitials(formData.name)
                        )}
                    </div>
                    <h3 className="mt-3 mb-1 text-xl text-slate-800 font-bold">{formData.name}</h3>

                    {/* Rating Display */}
                    {user && (
                        <div className="mb-2">
                            <RatingDisplay
                                rating={user.averageRating || 0}
                                totalRatings={user.totalRatings || 0}
                                size="small"
                            />
                        </div>
                    )}

                    <span className={`text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wide mt-1 ${role === 'DRIVER'
                        ? 'bg-emerald-50 text-emerald-600'
                        : 'bg-slate-100 text-slate-500'
                        }`}>
                        {role}
                    </span>
                </div>

                <div className="flex mb-5 bg-slate-100 p-1 rounded-xl shrink-0">
                    <button
                        className={`flex-1 p-2 border-none rounded-lg text-sm font-semibold cursor-pointer transition-all ${activeTab === 'profile'
                            ? 'bg-white text-slate-900 shadow-sm'
                            : 'bg-transparent text-slate-500 hover:text-slate-700'
                            }`}
                        onClick={() => setActiveTab('profile')}
                    >
                        Profile
                    </button>
                    <button
                        className={`flex-1 p-2 border-none rounded-lg text-sm font-semibold cursor-pointer transition-all ${activeTab === 'history'
                            ? 'bg-white text-slate-900 shadow-sm'
                            : 'bg-transparent text-slate-500 hover:text-slate-700'
                            }`}
                        onClick={() => setActiveTab('history')}
                    >
                        Ride History
                    </button>
                    <button
                        className={`flex-1 p-2 border-none rounded-lg text-sm font-semibold cursor-pointer transition-all ${activeTab === 'wallet'
                            ? 'bg-white text-slate-900 shadow-sm'
                            : 'bg-transparent text-slate-500 hover:text-slate-700'
                            }`}
                        onClick={() => setActiveTab('wallet')}
                    >
                        Wallet
                    </button>
                </div>

                <div className="overflow-y-auto flex-1 pr-1">
                    {activeTab === 'profile' && (
                        <form onSubmit={handleSubmit}>
                            <div className="mb-5">
                                <label className="block mb-2 font-medium text-slate-600 text-sm">Profile Picture URL</label>
                                <input
                                    type="url"
                                    className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-base transition-all focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                                    value={formData.profilePicture}
                                    onChange={(e) => setFormData({ ...formData, profilePicture: e.target.value })}
                                    placeholder="https://example.com/avatar.jpg"
                                />
                                <p className="text-xs text-slate-400 mt-1">Paste a direct link to an image (e.g. from PostImage, Imgur)</p>
                            </div>

                            <div className="mb-5">
                                <label className="block mb-2 font-medium text-slate-600 text-sm">Full Name</label>
                                <input
                                    type="text"
                                    className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-base transition-all focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    required
                                />
                            </div>

                            <div className="mb-5">
                                <label className="block mb-2 font-medium text-slate-600 text-sm">Email Address</label>
                                <input
                                    type="email"
                                    className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-base transition-all focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                />
                            </div>

                            <div className="mb-5">
                                <label className="block mb-2 font-medium text-slate-600 text-sm">Phone Number</label>
                                <input
                                    type="tel"
                                    className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-base transition-all focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    required
                                />
                            </div>

                            <div className="flex justify-end gap-3 mt-8">
                                <button
                                    type="button"
                                    className="px-4 py-2.5 border border-slate-200 bg-white text-slate-500 rounded-lg font-medium cursor-pointer hover:bg-slate-50 transition-colors"
                                    onClick={onClose}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-5 py-2.5 border-none bg-slate-900 text-white rounded-lg font-semibold cursor-pointer hover:bg-slate-800 disabled:bg-slate-400 disabled:cursor-not-allowed transition-colors"
                                    disabled={loading}
                                >
                                    {loading ? "Saving..." : "Save Changes"}
                                </button>
                            </div>
                        </form>
                    )}

                    {activeTab === 'history' && (
                        <div className="flex flex-col gap-3 pb-2">
                            {rides.length === 0 ? (
                                <p className="text-center py-10 text-slate-400 text-sm">No rides yet.</p>
                            ) : (
                                rides.map(ride => (
                                    <div
                                        key={ride.id}
                                        className={`bg-slate-50 p-4 rounded-xl border-l-4 flex justify-between items-center ${ride.status === 'COMPLETED' ? 'border-l-emerald-500' :
                                            ride.status === 'CANCELLED' ? 'border-l-red-500' :
                                                ride.status === 'STARTED' ? 'border-l-blue-500' :
                                                    ride.status === 'ACCEPTED' ? 'border-l-amber-500' :
                                                        'border-l-slate-400'
                                            }`}
                                    >
                                        <div className="flex flex-col gap-1">
                                            <h4 className="m-0 text-sm text-slate-800 font-semibold">
                                                {new Date(ride.createdAt * 1000).toLocaleDateString()}
                                            </h4>
                                            <p className="m-0 text-xs text-slate-500 flex items-center gap-1.5">
                                                {ride.pickupAddress?.split(",")[0]} ⮕ {ride.dropAddress?.split(",")[0]}
                                            </p>
                                            <span className="text-xs text-slate-400 font-medium lowercase first-letter:uppercase">
                                                {ride.status}
                                            </span>
                                        </div>
                                        <div className="font-bold text-slate-800 text-lg">₹{ride.fare}</div>
                                    </div>
                                ))
                            )}
                        </div>
                    )}

                    {activeTab === 'wallet' && (
                        <div className="text-center py-3">
                            <p className="text-sm text-slate-500 font-medium">Current Balance</p>
                            <h1 className="text-4xl font-extrabold text-slate-900 my-4">₹{wallet.balance.toFixed(2)}</h1>

                            <p className="text-sm text-slate-500 font-medium mb-3">Add Money</p>
                            <div className="grid grid-cols-3 gap-3">
                                {[100, 500, 1000].map(amount => (
                                    <button
                                        key={amount}
                                        className="p-3 border border-slate-200 bg-white rounded-xl font-semibold cursor-pointer hover:bg-blue-50 hover:border-blue-500 hover:text-blue-500 flex flex-col items-center gap-1 text-slate-600 transition-all"
                                        onClick={() => handleAddMoney(amount)}
                                    >
                                        +{amount}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
