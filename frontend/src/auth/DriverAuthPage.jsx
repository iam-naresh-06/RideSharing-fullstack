import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login as loginApi, sendOtp, verifyOtp } from "../api/authApi";
import { updateDriverProfile } from "../api/driverApi";
import { useAuth } from "./AuthContext";
import { Eye, EyeOff, User as UserIcon, Phone, Car, ArrowRight, KeyRound } from "lucide-react";

export default function DriverAuthPage() {
    const navigate = useNavigate();
    const { login } = useAuth();

    const [loading, setLoading] = useState(false);

    // 1: Phone, 2: OTP, 3: Profile Completion (Name + Vehicle)
    const [step, setStep] = useState(1);

    const [form, setForm] = useState({
        name: "",
        phone: "",
        vehicleNumber: "",
        otp: "",
    });

    const [errors, setErrors] = useState({});

    const onChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
        setErrors({ ...errors, [e.target.name]: "" });
    };

    /* ================= HANDLERS ================= */

    const handleSendOtp = async (e) => {
        e.preventDefault();
        if (!/^\d{10}$/.test(form.phone)) {
            setErrors({ phone: "Enter a valid 10-digit phone number" });
            return;
        }

        setLoading(true);
        try {
            await sendOtp(form.phone);
            setStep(2);
        } catch (err) {
            setErrors({ global: err.response?.data || "Failed to send OTP" });
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        if (form.otp.length < 4) {
            setErrors({ otp: "Enter valid OTP" });
            return;
        }

        setLoading(true);
        try {
            // Pass "DRIVER" role
            const res = await verifyOtp(form.phone, form.otp, "DRIVER");

            const authData = login(res.token);

            // Validate Role Access
            if (authData.role !== "DRIVER" && authData.role !== "ADMIN") {
                setErrors({ global: "Acccount exists but is not a Driver." });
                return;
            }

            if (res.isNewUser) {
                // New Driver -> Complete Profile
                setStep(3);
            } else {
                // Existing Driver -> Go to Dashboard
                if (authData.role === "ADMIN") navigate("/admin");
                else navigate("/driver");
            }
        } catch (err) {
            console.error(err);
            setErrors({ global: err.response?.data?.message || "Invalid OTP" });
        } finally {
            setLoading(false);
        }
    };

    const handleCompleteProfile = async (e) => {
        e.preventDefault();
        const eMap = {};
        if (!form.name.trim()) eMap.name = "Name is required";
        if (!form.vehicleNumber.trim()) eMap.vehicleNumber = "Vehicle number required";

        if (Object.keys(eMap).length > 0) {
            setErrors(eMap);
            return;
        }

        setLoading(true);
        try {
            await updateDriverProfile({
                name: form.name,
                vehicleNumber: form.vehicleNumber
            });
            navigate("/driver");
        } catch (err) {
            setErrors({ global: "Failed to update profile" });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full max-w-[420px] bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl dark:shadow-blue-900/20 p-8 sm:p-10 relative overflow-hidden transition-all duration-300 animate-fadeIn border border-slate-100 dark:border-slate-800">

            {/* HEADER */}
            <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-slate-800 dark:text-white tracking-tight">
                    {step === 3 ? "Welcome Driver!" : "Driver Portal"}
                </h2>
                <p className="text-slate-500 dark:text-slate-400 text-sm mt-2 font-medium">
                    {step === 1 && "Enter your phone to earn"}
                    {step === 2 && `Enter OTP sent to ${form.phone}`}
                    {step === 3 && "Complete your details to start driving"}
                </p>
            </div>

            {/* GLOBAL ERROR */}
            {errors.global && (
                <div className="mb-6 p-3 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800/50 text-center text-sm text-red-600 dark:text-red-400 font-medium">
                    {errors.global}
                </div>
            )}

            {/* FORMS */}
            <form onSubmit={step === 1 ? handleSendOtp : step === 2 ? handleVerifyOtp : handleCompleteProfile} className="space-y-4">

                {/* STEP 1: PHONE */}
                {step === 1 && (
                    <div className="group">
                        <div className="relative">
                            <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={20} />
                            <input
                                name="phone"
                                placeholder="Phone Number (10 digits)"
                                value={form.phone}
                                onChange={onChange}
                                className="w-full pl-12 pr-5 py-3.5 rounded-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all font-medium text-slate-700 dark:text-white placeholder:text-slate-400"
                            />
                        </div>
                        {errors.phone && <p className="text-xs text-red-500 font-semibold ml-4 mt-1">{errors.phone}</p>}
                    </div>
                )}

                {/* STEP 2: OTP */}
                {step === 2 && (
                    <div className="group animate-fadeIn">
                        <div className="relative">
                            <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={20} />
                            <input
                                name="otp"
                                placeholder="Enter OTP (1234)"
                                value={form.otp}
                                onChange={onChange}
                                className="w-full pl-12 pr-5 py-3.5 rounded-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all font-medium text-slate-700 dark:text-white placeholder:text-slate-400 tracking-widest text-lg"
                            />
                        </div>
                        {errors.otp && <p className="text-xs text-red-500 font-semibold ml-4 mt-1">{errors.otp}</p>}
                        <button
                            type="button"
                            onClick={() => setStep(1)}
                            className="text-xs text-blue-500 font-bold mt-2 ml-2 hover:underline"
                        >
                            Change Phone Number
                        </button>
                    </div>
                )}

                {/* STEP 3: PROFILE (Name + Vehicle) */}
                {step === 3 && (
                    <div className="space-y-4 animate-fadeIn">
                        <div className="group">
                            <div className="relative">
                                <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={20} />
                                <input
                                    name="name"
                                    placeholder="Your Full Name"
                                    value={form.name}
                                    onChange={onChange}
                                    className="w-full pl-12 pr-5 py-3.5 rounded-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all font-medium text-slate-700 dark:text-white placeholder:text-slate-400"
                                />
                            </div>
                            {errors.name && <p className="text-xs text-red-500 font-semibold ml-4 mt-1">{errors.name}</p>}
                        </div>

                        <div className="group">
                            <div className="relative">
                                <Car className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={20} />
                                <input
                                    name="vehicleNumber"
                                    placeholder="Vehicle Number (e.g. TN-01-AB-1234)"
                                    value={form.vehicleNumber}
                                    onChange={onChange}
                                    className="w-full pl-12 pr-5 py-3.5 rounded-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all font-medium text-slate-700 dark:text-white placeholder:text-slate-400"
                                />
                            </div>
                            {errors.vehicleNumber && <p className="text-xs text-red-500 font-semibold ml-4 mt-1">{errors.vehicleNumber}</p>}
                        </div>
                    </div>
                )}

                <button
                    disabled={loading}
                    className="w-full py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-full font-bold shadow-lg shadow-blue-500/25 transition-all transform active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed mt-2 flex items-center justify-center gap-2"
                >
                    {loading ? "Processing..." : (step === 3 ? "Complete Setup" : (step === 2 ? "Verify & Login" : "Get OTP"))}
                    {!loading && <ArrowRight size={18} />}
                </button>

            </form>
        </div>
    );
}
