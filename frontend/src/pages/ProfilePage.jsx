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
    const [formData, setFormData] = useState({ name: "", phone: "", email: "", profilePicture: "" });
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
                profilePicture: data.profilePicture || ""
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

    if (loading) return <div className="p-10 text-center">Loading profile...</div>;

    return (
        <div className="p-6 max-w-2xl mx-auto">
            <div className="flex items-center gap-4 mb-8">
                <button
                    className="p-2 rounded-full hover:bg-slate-100 transition-colors text-slate-600"
                    onClick={() => navigate(-1)}
                >
                    <FiArrowLeft size={24} />
                </button>
                <h2 className="text-2xl font-bold text-slate-800 dark:text-white m-0">My Profile</h2>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">

                {/* Header Section */}
                <div className="flex flex-col items-center mb-8">
                    <div className="w-24 h-24 rounded-full bg-slate-200 mb-4 relative overflow-hidden group">
                        {formData.profilePicture ? (
                            <img
                                src={formData.profilePicture}
                                alt="Profile"
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center bg-blue-600 text-white text-2xl font-bold">
                                {getInitials(formData.name)}
                            </div>
                        )}
                    </div>

                    <h1 className="text-2xl font-bold text-slate-900">{formData.name}</h1>
                    <span className="text-slate-500 text-sm font-medium uppercase tracking-wider mt-1">{role}</span>

                    {profileData && (
                        <div className="mt-3">
                            <RatingDisplay
                                rating={profileData.averageRating || 0}
                                totalRatings={profileData.totalRatings || 0}
                            />
                        </div>
                    )}
                </div>

                {/* Form Section */}
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Profile Picture</label>
                        <div className="flex items-center gap-4">
                            <div className="relative w-24 h-24 rounded-full overflow-hidden bg-slate-100 border border-slate-200 group">
                                {formData.profilePicture ? (
                                    <img
                                        src={formData.profilePicture}
                                        alt="Profile"
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-slate-400">
                                        <FiCamera size={24} />
                                    </div>
                                )}

                                <label className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-white font-medium text-xs text-center p-1">
                                    Change Photo
                                    <input
                                        type="file"
                                        className="hidden"
                                        accept="image/*"
                                        onChange={async (e) => {
                                            const file = e.target.files[0];
                                            if (!file) return;

                                            try {
                                                setSaving(true);
                                                // Import the upload function locally if not already imported or ensure checking imports.
                                                // Assuming uploadProfileImage is imported from ../api/userApi
                                                const { uploadProfileImage } = await import("../api/userApi");
                                                const result = await uploadProfileImage(file);

                                                // AUTO-SAVE to backend
                                                const cleanData = {
                                                    name: formData.name,
                                                    phone: formData.phone,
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
                            <div className="flex-1">
                                <p className="text-sm text-slate-600 mb-1">Upload a photo to verify your identity.</p>
                                <p className="text-xs text-slate-400">Supports JPG, PNG, GIF. Max 5MB.</p>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">Full Name</label>
                            <input
                                type="text"
                                className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">Phone Number</label>
                            <input
                                type="tel"
                                className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                                value={formData.phone}
                                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Email Address</label>
                        <input
                            type="email"
                            className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-slate-50 text-slate-500 cursor-not-allowed"
                            value={formData.email}
                            disabled
                        />
                    </div>

                    <div className="pt-4 flex justify-end">
                        <button
                            type="submit"
                            disabled={saving}
                            className="flex items-center gap-2 px-6 py-3 bg-slate-900 text-white rounded-xl font-semibold hover:bg-slate-800 active:scale-95 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            <FiSave />
                            {saving ? "Saving Changes..." : "Save Changes"}
                        </button>
                    </div>
                </form>

            </div>
        </div>
    );
}
