import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext"; // Assuming AuthContext provides user info
import { Upload, FileText, CheckCircle, User, Car } from "lucide-react";
import axios from "axios";

export default function DriverRegistration() {
    const navigate = useNavigate();
    const { user } = useAuth(); // We need the token mainly, usually in axios interceptors

    // States
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: "",
        vehicleNumber: "",
        license: null,
        rc: null
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleFileChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.files[0] });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const data = new FormData();
        data.append("name", formData.name);
        data.append("vehicleNumber", formData.vehicleNumber);
        if (formData.license) data.append("license", formData.license);
        if (formData.rc) data.append("rc", formData.rc);

        try {
            // Using direct axios or API helper. Since we use axios in api/authApi.js, better to use it directly with auth header
            // Assuming we have a configured axios instance or we use fetch with token.
            // Let's assume standard axios import works and we need to attach token if not global.
            // Actually, best to use the API helper structure, but for multipart it's often custom.

            const token = localStorage.getItem("token"); // Fallback
            await axios.post("http://localhost:8080/api/drivers/submit-registration", data, {
                headers: {
                    "Content-Type": "multipart/form-data",
                    "Authorization": `Bearer ${token}`
                }
            });

            navigate("/driver/status");
        } catch (error) {
            console.error("Registration failed", error);
            alert("Failed to submit registration. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center p-6">
            <div className="w-full max-w-2xl bg-white dark:bg-slate-800 rounded-3xl shadow-xl p-8">

                <div className="mb-8 text-center">
                    <h1 className="text-3xl font-bold text-slate-800 dark:text-white">Complete Registration</h1>
                    <p className="text-slate-500 mt-2">Submit your details for verification</p>
                </div>

                {/* STEPS INDICATOR */}
                <div className="flex justify-center gap-4 mb-8">
                    <div className={`h-2 flex-1 rounded-full ${step >= 1 ? 'bg-blue-500' : 'bg-slate-200'}`} />
                    <div className={`h-2 flex-1 rounded-full ${step >= 2 ? 'bg-blue-500' : 'bg-slate-200'}`} />
                </div>

                <form onSubmit={handleSubmit}>

                    {/* STEP 1: PERSONAL & VEHICLE */}
                    {step === 1 && (
                        <div className="space-y-6 animate-fadeIn">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Full Name</label>
                                <div className="relative">
                                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                                    <input
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        className="w-full pl-12 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                                        placeholder="Enter your full name"
                                        required
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Vehicle Number</label>
                                <div className="relative">
                                    <Car className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                                    <input
                                        name="vehicleNumber"
                                        value={formData.vehicleNumber}
                                        onChange={handleChange}
                                        className="w-full pl-12 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                                        placeholder="TN-01-AB-1234"
                                        required
                                    />
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={() => setStep(2)}
                                disabled={!formData.name || !formData.vehicleNumber}
                                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition-all disabled:opacity-50"
                            >
                                Next Step
                            </button>
                        </div>
                    )}

                    {/* STEP 2: DOCUMENTS */}
                    {step === 2 && (
                        <div className="space-y-6 animate-fadeIn">

                            {/* License Upload */}
                            <div className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl p-6 text-center hover:border-blue-500 transition-colors cursor-pointer relative">
                                <input
                                    type="file"
                                    name="license"
                                    onChange={handleFileChange}
                                    className="absolute inset-0 opacity-0 cursor-pointer"
                                    required
                                />
                                <div className="flex flex-col items-center">
                                    {formData.license ? (
                                        <CheckCircle className="text-green-500 mb-2" size={32} />
                                    ) : (
                                        <FileText className="text-slate-400 mb-2" size={32} />
                                    )}
                                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                                        {formData.license ? formData.license.name : "Upload Driving License"}
                                    </span>
                                    <span className="text-xs text-slate-400 mt-1">PDF or Image (Max 5MB)</span>
                                </div>
                            </div>

                            {/* RC Upload */}
                            <div className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl p-6 text-center hover:border-blue-500 transition-colors cursor-pointer relative">
                                <input
                                    type="file"
                                    name="rc"
                                    onChange={handleFileChange}
                                    className="absolute inset-0 opacity-0 cursor-pointer"
                                    required
                                />
                                <div className="flex flex-col items-center">
                                    {formData.rc ? (
                                        <CheckCircle className="text-green-500 mb-2" size={32} />
                                    ) : (
                                        <FileText className="text-slate-400 mb-2" size={32} />
                                    )}
                                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                                        {formData.rc ? formData.rc.name : "Upload Vehicle Registration (RC)"}
                                    </span>
                                    <span className="text-xs text-slate-400 mt-1">PDF or Image (Max 5MB)</span>
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <button
                                    type="button"
                                    onClick={() => setStep(1)}
                                    className="flex-1 py-3 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-white rounded-xl font-bold transition-all"
                                >
                                    Back
                                </button>
                                <button
                                    type="submit"
                                    disabled={loading || !formData.license || !formData.rc}
                                    className="flex-1 py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold transition-all disabled:opacity-50"
                                >
                                    {loading ? "Submitting..." : "Submit Application"}
                                </button>
                            </div>
                        </div>
                    )}

                </form>
            </div>
        </div>
    );
}
