import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { sendOtp, verifyOtp } from "../api/authApi";
// import { updateDriverProfile } from "../api/driverApi"; // Unused
import { useAuth } from "./AuthContext";
import { Phone, KeyRound, ArrowRight } from "lucide-react"; // Removed User, Car

export default function DriverAuthPage() {
    const navigate = useNavigate();
    const { login } = useAuth();

    const [loading, setLoading] = useState(false);

    // 1: Phone, 2: OTP
    const [step, setStep] = useState(1);

    const [form, setForm] = useState({
        phone: "",
        otp: "",
    });

    const [errors, setErrors] = useState({});
    const [devOtp, setDevOtp] = useState("");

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
            const res = await sendOtp(form.phone);
            setDevOtp(res?.devCode || "");
            setForm((prev) => ({ ...prev, otp: "" }));
            setErrors({});
            setStep(2);
        } catch (err) {
            setErrors({ global: err.response?.data?.message || "Failed to send OTP" });
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        if (!/^\d{6}$/.test(form.otp)) {
            setErrors({ otp: "Enter the 6-digit OTP" });
            return;
        }

        setLoading(true);
        try {
            // Pass "DRIVER" role
            const res = await verifyOtp(form.phone, form.otp, "DRIVER");

            const authData = await login(res.token);

            // Validate Role Access
            if (authData.role !== "DRIVER" && authData.role !== "ADMIN") {
                setErrors({ global: "Acccount exists but is not a Driver." });
                return;
            }

            if (res.isNewUser) {
                // New Driver -> Go to Registration Page
                navigate("/driver/register");
            } else {
                // Check Status
                if (res.verificationStatus === "INCOMPLETE") {
                    navigate("/driver/register");
                } else if (res.verificationStatus === "PENDING" || res.verificationStatus === "REJECTED") {
                    navigate("/driver/status");
                } else {
                    // Approved
                    if (authData.role === "ADMIN") navigate("/admin");
                    else navigate("/driver");
                }
            }
        } catch (err) {
            console.error(err);
            setErrors({ global: err.response?.data?.message || "Invalid OTP" });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full max-w-[420px] bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl dark:shadow-blue-900/20 p-8 sm:p-10 relative overflow-hidden transition-all duration-300 animate-fadeIn border border-slate-100 dark:border-slate-800">

            {/* HEADER */}
            <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-slate-800 dark:text-white tracking-tight">
                    Driver Portal
                </h2>
                <p className="text-slate-500 dark:text-slate-400 text-sm mt-2 font-medium">
                    {step === 1 && "Enter your phone to earn"}
                    {step === 2 && `Enter OTP sent to ${form.phone}`}
                </p>
            </div>

            {/* GLOBAL ERROR */}
            {errors.global && (
                <div className="mb-6 p-3 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800/50 text-center text-sm text-red-600 dark:text-red-400 font-medium">
                    {errors.global}
                </div>
            )}

            {/* FORMS */}
            <form onSubmit={step === 1 ? handleSendOtp : handleVerifyOtp} className="space-y-4">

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
                                placeholder="Enter 6-digit OTP"
                                value={form.otp}
                                onChange={onChange}
                                inputMode="numeric"
                                autoComplete="one-time-code"
                                maxLength={6}
                                className="w-full pl-12 pr-5 py-3.5 rounded-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all font-medium text-slate-700 dark:text-white placeholder:text-slate-400 tracking-widest text-lg"
                            />
                        </div>
                        {errors.otp && <p className="text-xs text-red-500 font-semibold ml-4 mt-1">{errors.otp}</p>}
                        {devOtp && (
                            <div className="mt-3 p-2.5 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/50 text-xs text-amber-700 dark:text-amber-300 text-center font-medium">
                                Dev mode OTP: <span className="font-bold tracking-widest">{devOtp}</span>
                            </div>
                        )}
                        <button
                            type="button"
                            onClick={() => { setStep(1); setDevOtp(""); setErrors({}); }}
                            className="text-xs text-blue-500 font-bold mt-2 ml-2 hover:underline"
                        >
                            Change Phone Number
                        </button>
                    </div>
                )}

                <button
                    disabled={loading}
                    className="w-full py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-full font-bold shadow-lg shadow-blue-500/25 transition-all transform active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed mt-2 flex items-center justify-center gap-2"
                >
                    {loading ? "Processing..." : (step === 2 ? "Verify & Login" : "Get OTP")}
                    {!loading && <ArrowRight size={18} />}
                </button>

            </form>
        </div>
    );
}
