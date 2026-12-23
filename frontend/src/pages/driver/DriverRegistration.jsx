import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import { Upload, FileText, CheckCircle, User, Car, Phone, CreditCard, Shield } from "lucide-react";
import axios from "axios";
import { API_BASE_URL } from "../../config";

export default function DriverRegistration() {
    const navigate = useNavigate();
    const { auth } = useAuth();

    // States
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: "", // As per Aadhar
        phone: "", // Readonly
        email: "", // Added email
        aadharNumber: "",
        vehicleNumber: "",
        vehicleType: "",
        vehicleModel: "",
        licenseNumber: "",
        rcNumber: "",
        license: null,
        rc: null,
        aadharCard: null
    });

    useEffect(() => {
        if (auth?.email) {
            // Check if auth.email is actually an email or phone (Firebase sometimes puts phone in email field depending on provider)
            // But usually auth.phone exists.

            const isEmail = auth.email.includes("@");
            setFormData(prev => ({
                ...prev,
                phone: auth.phone || (isEmail ? prev.phone : auth.email) || "",
                email: isEmail ? auth.email : "",
            }));
        }
    }, [auth]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        let formattedValue = value;

        // Auto-uppercase for identifiers
        if (["vehicleNumber", "rcNumber", "licenseNumber"].includes(name)) {
            formattedValue = value.toUpperCase();
        }

        // Aadhar Spacing (1234 5678 9012)
        if (name === "aadharNumber") {
            const digits = value.replace(/\D/g, '').slice(0, 12); // Max 12 digits
            formattedValue = digits.replace(/(\d{4})(?=\d)/g, '$1 '); // Add space after 4 digits
        }

        setFormData({ ...formData, [name]: formattedValue });
    };

    const handleFileChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.files[0] });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const data = new FormData();
        data.append("name", formData.name);
        data.append("email", formData.email); // Added Email
        data.append("vehicleNumber", formData.vehicleNumber);
        data.append("aadharNumber", formData.aadharNumber.replace(/\s+/g, ''));
        data.append("licenseNumber", formData.licenseNumber);
        data.append("rcNumber", formData.rcNumber);

        if (formData.license) data.append("license", formData.license);
        if (formData.rc) data.append("rc", formData.rc);
        if (formData.aadharCard) data.append("aadharCard", formData.aadharCard);

        try {
            const token = localStorage.getItem("token");
            await axios.post(`${API_BASE_URL}/api/drivers/submit-registration`, data, {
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
            <div className="w-full max-w-2xl bg-white dark:bg-slate-800 rounded-3xl shadow-xl p-8 transition-all duration-300">

                <div className="mb-8 text-center">
                    <h1 className="text-3xl font-bold text-slate-800 dark:text-white">Complete Registration</h1>
                    <p className="text-slate-500 mt-2 font-medium">Step {step}: {step === 1 ? "Personal Details" : step === 2 ? "Vehicle Details" : "Upload Documents"}</p>
                </div>

                {/* STEPS INDICATOR */}
                <div className="flex justify-center gap-4 mb-8">
                    {[1, 2, 3].map(i => (
                        <div key={i} className={`h-2 flex-1 rounded-full transition-all duration-500 ${step >= i ? 'bg-blue-600' : 'bg-slate-200 dark:bg-slate-700'}`} />
                    ))}
                </div>

                <form onSubmit={handleSubmit}>

                    {/* STEP 1: PERSONAL */}
                    {step === 1 && (
                        <div className="space-y-6 animate-fadeIn">
                            {/* Name */}
                            <div>
                                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Name (As per Aadhar)</label>
                                <div className="relative group">
                                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={20} />
                                    <input
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-medium"
                                        placeholder="Full Name"
                                        required
                                    />
                                </div>
                            </div>

                            {/* Email */}
                            <div>
                                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Email Address</label>
                                <div className="relative group">
                                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={20} />
                                    <input
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-medium"
                                        placeholder="Email Address"
                                    />
                                </div>
                            </div>

                            {/* Phone */}
                            <div>
                                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Phone Number</label>
                                <div className="relative">
                                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                                    <input
                                        name="phone"
                                        value={formData.phone}
                                        readOnly
                                        className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-900/50 text-slate-500 cursor-not-allowed font-medium"
                                    />
                                </div>
                            </div>

                            {/* Aadhar Number */}
                            <div>
                                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Aadhar Number</label>
                                <div className="relative group">
                                    <Shield className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={20} />
                                    <input
                                        name="aadharNumber"
                                        value={formData.aadharNumber}
                                        onChange={handleChange}
                                        className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-medium"
                                        placeholder="1234 5678 9012"
                                        required
                                        maxLength={14}
                                    />
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={() => setStep(2)}
                                disabled={!formData.name || !formData.aadharNumber}
                                className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition-all disabled:opacity-50 shadow-lg shadow-blue-500/20"
                            >
                                Next: Vehicle Details
                            </button>
                        </div>
                    )}

                    {/* STEP 2: VEHICLE & LICENSE NUMBERS */}
                    {step === 2 && (
                        <div className="space-y-6 animate-fadeIn">

                            {/* Vehicle Type & Model Row */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Vehicle Type</label>
                                    <div className="relative group">
                                        <select
                                            name="vehicleType"
                                            value={formData.vehicleType}
                                            onChange={handleChange}
                                            className="w-full pl-4 pr-8 py-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-medium appearance-none"
                                            required
                                        >
                                            <option value="">Select Type</option>
                                            <option value="Car">Car</option>
                                            <option value="Bike">Bike</option>
                                            <option value="Auto">Auto</option>
                                            <option value="SUV">SUV</option>
                                            <option value="Luxury">Luxury</option>
                                        </select>
                                        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
                                            ▼
                                        </div>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Vehicle Model</label>
                                    <div className="relative group">
                                        <input
                                            name="vehicleModel"
                                            value={formData.vehicleModel}
                                            onChange={handleChange}
                                            className="w-full px-4 py-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-medium"
                                            placeholder="e.g. Swift Dzire"
                                            required
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Vehicle Number */}
                            <div>
                                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Vehicle Number</label>
                                <div className="relative group">
                                    <Car className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={20} />
                                    <input
                                        name="vehicleNumber"
                                        value={formData.vehicleNumber}
                                        onChange={handleChange}
                                        className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-medium"
                                        placeholder="e.g. TN-01-AB-1234"
                                        required
                                    />
                                </div>
                            </div>

                            {/* License Number */}
                            <div>
                                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Driving License Number</label>
                                <div className="relative group">
                                    <CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={20} />
                                    <input
                                        name="licenseNumber"
                                        value={formData.licenseNumber}
                                        onChange={handleChange}
                                        className={`w-full pl-12 pr-4 py-3.5 rounded-xl border ${formData.licenseNumber && (formData.licenseNumber.length < 15 || formData.licenseNumber.length > 20)
                                            ? 'border-red-500 focus:border-red-500'
                                            : 'border-slate-200 dark:border-slate-700 focus:border-blue-500'
                                            } bg-slate-50 dark:bg-slate-900 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all font-medium`}
                                        placeholder="e.g. TN01 20200012345 (15+ chars)"
                                        required
                                        maxLength={20}
                                    />
                                </div>
                                {formData.licenseNumber && (formData.licenseNumber.length < 15) && (
                                    <p className="text-red-500 text-xs mt-1 ml-1">License Number must be at least 15 characters.</p>
                                )}
                            </div>

                            {/* RC Number */}
                            <div>
                                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">RC Number</label>
                                <div className="relative group">
                                    <FileText className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={20} />
                                    <input
                                        name="rcNumber"
                                        value={formData.rcNumber}
                                        onChange={handleChange}
                                        className={`w-full pl-12 pr-4 py-3.5 rounded-xl border ${formData.rcNumber && (formData.rcNumber.length < 13 || formData.rcNumber.length > 15)
                                            ? 'border-red-500 focus:border-red-500'
                                            : 'border-slate-200 dark:border-slate-700 focus:border-blue-500'
                                            } bg-slate-50 dark:bg-slate-900 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all font-medium`}
                                        placeholder="e.g. TN01AB1234567 (13-15 chars)"
                                        required
                                    />
                                </div>
                                {formData.rcNumber && (formData.rcNumber.length < 13 || formData.rcNumber.length > 15) && (
                                    <p className="text-red-500 text-xs mt-1 ml-1">RC Number must be between 13 and 15 characters.</p>
                                )}
                            </div>

                            <div className="flex gap-4">
                                <button
                                    type="button"
                                    onClick={() => setStep(1)}
                                    className="flex-1 py-4 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-white rounded-xl font-bold transition-all"
                                >
                                    Back
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        const isRcValid = formData.rcNumber.length >= 13 && formData.rcNumber.length <= 15;
                                        const isLicenseValid = formData.licenseNumber.length >= 15;

                                        if (isRcValid && isLicenseValid) {
                                            setStep(3)
                                        } else {
                                            alert("Please fix License or RC Number errors before proceeding");
                                        }
                                    }}
                                    disabled={!formData.vehicleNumber || !formData.licenseNumber || !formData.rcNumber || !formData.vehicleType || !formData.vehicleModel}
                                    className="flex-1 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition-all disabled:opacity-50 shadow-lg shadow-blue-500/20"
                                >
                                    Next: Documents
                                </button>
                            </div>
                        </div>
                    )}

                    {/* STEP 3: DOCUMENTS */}
                    {step === 3 && (
                        <div className="space-y-6 animate-fadeIn">

                            {/* Aadhar Upload */}
                            <div className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl p-6 text-center hover:border-blue-500 transition-colors cursor-pointer relative bg-slate-50 dark:bg-slate-800/50">
                                <input
                                    type="file"
                                    name="aadharCard"
                                    onChange={handleFileChange}
                                    className="absolute inset-0 opacity-0 cursor-pointer"
                                    required
                                />
                                <div className="flex flex-col items-center">
                                    {formData.aadharCard ? (
                                        <CheckCircle className="text-green-500 mb-2 animate-bounce" size={32} />
                                    ) : (
                                        <Shield className="text-slate-400 mb-2" size={32} />
                                    )}
                                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                                        {formData.aadharCard ? formData.aadharCard.name : "Upload Aadhar Card"}
                                    </span>
                                    <span className="text-xs text-slate-400 mt-1">PDF or Image (Max 5MB)</span>
                                </div>
                            </div>

                            {/* License Upload */}
                            <div className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl p-6 text-center hover:border-blue-500 transition-colors cursor-pointer relative bg-slate-50 dark:bg-slate-800/50">
                                <input
                                    type="file"
                                    name="license"
                                    onChange={handleFileChange}
                                    className="absolute inset-0 opacity-0 cursor-pointer"
                                    required
                                />
                                <div className="flex flex-col items-center">
                                    {formData.license ? (
                                        <CheckCircle className="text-green-500 mb-2 animate-bounce" size={32} />
                                    ) : (
                                        <CreditCard className="text-slate-400 mb-2" size={32} />
                                    )}
                                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                                        {formData.license ? formData.license.name : "Upload Driving License"}
                                    </span>
                                    <span className="text-xs text-slate-400 mt-1">PDF or Image (Max 5MB)</span>
                                </div>
                            </div>

                            {/* RC Upload */}
                            <div className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl p-6 text-center hover:border-blue-500 transition-colors cursor-pointer relative bg-slate-50 dark:bg-slate-800/50">
                                <input
                                    type="file"
                                    name="rc"
                                    onChange={handleFileChange}
                                    className="absolute inset-0 opacity-0 cursor-pointer"
                                    required
                                />
                                <div className="flex flex-col items-center">
                                    {formData.rc ? (
                                        <CheckCircle className="text-green-500 mb-2 animate-bounce" size={32} />
                                    ) : (
                                        <FileText className="text-slate-400 mb-2" size={32} />
                                    )}
                                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                                        {formData.rc ? formData.rc.name : "Upload Vehicle RC"}
                                    </span>
                                    <span className="text-xs text-slate-400 mt-1">PDF or Image (Max 5MB)</span>
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <button
                                    type="button"
                                    onClick={() => setStep(2)}
                                    className="flex-1 py-4 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-white rounded-xl font-bold transition-all"
                                >
                                    Back
                                </button>
                                <button
                                    type="submit"
                                    disabled={loading || !formData.license || !formData.rc || !formData.aadharCard}
                                    className="flex-1 py-4 bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold transition-all disabled:opacity-50 shadow-lg shadow-green-500/20"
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
