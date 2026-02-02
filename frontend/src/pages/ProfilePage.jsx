import React, { useState, useEffect } from "react";
import { getDriverProfile, updateDriverProfile } from "../api/driverApi";
import { getMyProfile, updateUserProfile } from "../api/userApi";
import { useToast } from "../context/ToastContext";
import RatingDisplay from "../components/RatingDisplay";
import { FiArrowLeft, FiCamera, FiSave } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function ProfilePage({ role = "USER" }) {
    const navigate = useNavigate();
    const toast = useToast();
    const { refreshUser } = useAuth();

    // Local state for profile data
    const [formData, setFormData] = useState({
        name: "",
        phone: "",
        email: "",
        profilePicture: "",
        vehicleNumber: "",
        vehicleType: "",
        vehicleModel: ""
    });
    const [profileData, setProfileData] = useState(null); // Full object from API
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const loadProfile = React.useCallback(async () => {
        try {
            setLoading(true);
            let data;
            if (role === 'DRIVER') {
                data = await getDriverProfile();
            } else {
                data = await getMyProfile();
            }
            setProfileData(data);
            setFormData({
                name: data.name || "",
                phone: data.phone || "",
                email: data.email || "",
                profilePicture: data.profilePicture || "",
                vehicleNumber: data.vehicleNumber || "",
                vehicleType: data.vehicleType || "",
                vehicleModel: data.vehicleModel || ""
            });
        } catch (error) {
            console.error(error);
            toast.error("Failed to load profile");
        } finally {
            setLoading(false);
        }
    }, [role, toast]);

    useEffect(() => {
        loadProfile();
    }, [loadProfile]);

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

        try {
            setSaving(true);
            const updatePayload = {
                name: formData.name,
                phone: formData.phone,
                email: formData.email,
                profilePicture: formData.profilePicture
            };

            if (role === 'DRIVER') {
                await updateDriverProfile(updatePayload);
            } else {
                await updateUserProfile(updatePayload);
            }

            toast.success("Profile updated!");
            // Reload to ensure sync
            loadProfile();
            refreshUser(); // Update global auth context (Sidebar)
        } catch (e) {
            console.error("Failed to update profile", e);
            toast.error("Failed to update profile");
        } finally {
            setSaving(false);
        }
    };

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50">
            <div className="animate-pulse flex flex-col items-center">
                <div className="w-12 h-12 bg-blue-200 rounded-full mb-4"></div>
                <div className="text-slate-400 font-medium">Loading profile...</div>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-50/50 p-4 md:p-8">
            <div className="max-w-2xl mx-auto">
                {/* Header */}
                <div className="flex items-center gap-4 mb-8">
                    <button
                        className="p-2.5 rounded-full bg-white hover:bg-slate-50 text-slate-600 shadow-sm border border-slate-200 transition-all hover:scale-105 active:scale-95"
                        onClick={() => navigate(-1)}
                    >
                        <FiArrowLeft size={20} />
                    </button>
                    <div>
                        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">My Profile</h2>
                        <p className="text-sm text-slate-500">Manage your personal information</p>
                    </div>
                </div>

                <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden">

                    {/* Cover Background (Optional visual flair) */}
                    <div className="h-32 bg-gradient-to-r from-blue-600 to-indigo-600 relative">
                        <div className="absolute inset-0 bg-black/10"></div>
                    </div>

                    <div className="px-8 pb-8">
                        {/* Profile Picture Section */}
                        <div className="relative -mt-16 mb-6 flex flex-col items-center">
                            <div className="relative group">
                                <div className="w-32 h-32 rounded-full border-4 border-white shadow-lg overflow-hidden bg-white">
                                    {formData.profilePicture ? (
                                        <img
                                            src={formData.profilePicture}
                                            alt="Profile"
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-500 to-indigo-600 text-white text-3xl font-bold">
                                            {getInitials(formData.name)}
                                        </div>
                                    )}
                                </div>
                                <label className="absolute bottom-0 right-0 p-2.5 bg-white text-blue-600 rounded-full shadow-lg border border-slate-100 cursor-pointer hover:bg-blue-50 transition-all hover:scale-110 active:scale-95">
                                    <FiCamera size={18} />
                                    <input
                                        type="file"
                                        className="hidden"
                                        accept="image/*"
                                        onChange={async (e) => {
                                            const file = e.target.files[0];
                                            if (!file) return;

                                            try {
                                                setSaving(true);
                                                // Import the upload function locally if not already imported
                                                const { uploadProfileImage } = await import("../api/userApi");
                                                const result = await uploadProfileImage(file);

                                                // AUTO-SAVE to backend
                                                const cleanData = {
                                                    name: formData.name,
                                                    phone: formData.phone,
                                                    email: formData.email,
                                                    profilePicture: result.imageUrl
                                                };

                                                if (role === 'DRIVER') {
                                                    await updateDriverProfile(cleanData);
                                                } else {
                                                    await updateUserProfile(cleanData);
                                                }

                                                setFormData(prev => ({ ...prev, profilePicture: result.imageUrl }));
                                                toast.success("Profile photo updated!");
                                                loadProfile();
                                                refreshUser(); // Update global auth context (Sidebar)
                                            } catch (error) {
                                                console.error("Upload failed", error);
                                                toast.error("Failed to upload image.");
                                            } finally {
                                                setSaving(false);
                                            }
                                        }}
                                    />
                                </label>
                            </div>

                            <div className="mt-4 text-center">
                                <h1 className="text-2xl font-bold text-slate-900">{formData.name}</h1>
                                <div className="flex items-center justify-center gap-2 mt-1">
                                    <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold uppercase tracking-wide border border-blue-100">
                                        {role}
                                    </span>
                                    {profileData?.averageRating && (
                                        <div className="flex items-center gap-1 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-100">
                                            <span className="text-amber-500 text-xs">★</span>
                                            <span className="text-amber-700 text-xs font-bold">{profileData.averageRating}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Form Section */}
                        <form onSubmit={handleSubmit} className="space-y-6 max-w-lg mx-auto">
                            <div className="grid grid-cols-1 gap-6">
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">Full Name</label>
                                    <input
                                        type="text"
                                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all font-medium text-slate-800 placeholder:text-slate-400"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        required
                                        placeholder="Enter your name"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">Phone Number</label>
                                    <input
                                        type="tel"
                                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all font-medium text-slate-800 placeholder:text-slate-400"
                                        value={formData.phone}
                                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                        required
                                        placeholder="Enter your phone"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">Email Address</label>
                                    <div className="relative">
                                        <input
                                            type="email"
                                            className={`w-full px-4 py-3 border rounded-xl outline-none transition-all font-medium ${(profileData?.email)
                                                    ? "bg-slate-50 text-slate-500 border-slate-200 cursor-not-allowed select-none"
                                                    : "bg-white border-slate-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-800"
                                                }`}
                                            value={formData.email}
                                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                            disabled={!!profileData?.email}
                                            placeholder={!profileData?.email ? "Enter your email" : ""}
                                        />
                                        {profileData?.email && (
                                            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-medium px-2 py-1 bg-slate-100 rounded">Verified</span>
                                        )}
                                    </div>
                                    {!profileData?.email && (
                                        <p className="mt-2 text-xs text-blue-600 font-medium">Please add your email address to secure your account.</p>
                                    )}
                                </div>

                                {/* Vehicle Details Section (Driver Only) */}
                                {role === 'DRIVER' && (
                                    <div className="pt-4 border-t border-slate-100">
                                        <h3 className="text-lg font-bold text-slate-800 mb-4">Vehicle Information</h3>
                                        <div className="grid grid-cols-1 gap-6 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                            <div>
                                                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Vehicle Details</label>
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600">
                                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                                                        </svg>
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-bold text-slate-900">{formData.vehicleModel || "N/A"}</p>
                                                        <p className="text-xs text-slate-500">{formData.vehicleType || "Vehicle Type"}</p>
                                                    </div>
                                                </div>
                                            </div>

                                            <div>
                                                <label className="block text-sm font-semibold text-slate-700 mb-2">Vehicle Number</label>
                                                <input
                                                    type="text"
                                                    className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-500 cursor-not-allowed font-medium"
                                                    value={formData.vehicleNumber}
                                                    readOnly
                                                    disabled
                                                />
                                            </div>

                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <label className="block text-sm font-semibold text-slate-700 mb-2">Type</label>
                                                    <input
                                                        type="text"
                                                        className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-500 cursor-not-allowed font-medium"
                                                        value={formData.vehicleType}
                                                        readOnly
                                                        disabled
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-semibold text-slate-700 mb-2">Model</label>
                                                    <input
                                                        type="text"
                                                        className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-500 cursor-not-allowed font-medium"
                                                        value={formData.vehicleModel}
                                                        readOnly
                                                        disabled
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="pt-6">
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="w-full flex items-center justify-center gap-2 px-6 py-3.5 bg-gradient-to-r from-slate-900 to-slate-800 hover:from-slate-800 hover:to-slate-700 text-white rounded-xl font-bold shadow-lg shadow-slate-900/20 active:scale-[0.98] transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                                >
                                    <FiSave className={saving ? "animate-spin" : ""} />
                                    {saving ? "Saving Changes..." : "Save Changes"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
