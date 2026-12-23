import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Clock, AlertCircle, CheckCircle, ArrowRight } from "lucide-react";
import { API_BASE_URL } from "../../config";

export default function DriverStatus() {
    const navigate = useNavigate();
    const [status, setStatus] = useState("LOADING");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStatus();
    }, []);

    const fetchStatus = async () => {
        try {
            const token = localStorage.getItem("token");
            if (!token) {
                navigate("/driver/login");
                return;
            }

            const res = await axios.get(`${API_BASE_URL}/api/drivers/me`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            const driver = res.data;
            if (driver.verificationStatus === "APPROVED") {
                navigate("/driver"); // Auto redirect if approved
            } else if (driver.verificationStatus === "INCOMPLETE") {
                navigate("/driver/register");
            } else {
                setStatus(driver.verificationStatus || "PENDING"); // Default to pending if null
            }
        } catch (error) {
            console.error("Failed to fetch status", error);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        navigate("/driver/login");
    };

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center p-6">
            <div className="w-full max-w-md bg-white dark:bg-slate-800 rounded-3xl shadow-xl p-8 text-center animate-fadeIn">

                {status === "PENDING" && (
                    <div className="space-y-6">
                        <div className="w-24 h-24 bg-yellow-100 dark:bg-yellow-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
                            <Clock className="text-yellow-600 dark:text-yellow-400" size={48} />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Application Under Review</h2>
                        <p className="text-slate-500 dark:text-slate-400">
                            Your documents have been submitted successfully. Our team is currently reviewing your application.
                            This usually takes 24-48 hours.
                        </p>
                        <div className="pt-4">
                            <button onClick={() => window.location.reload()} className="text-blue-600 font-semibold hover:underline">
                                Check Status Again
                            </button>
                        </div>
                    </div>
                )}

                {status === "REJECTED" && (
                    <div className="space-y-6">
                        <div className="w-24 h-24 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
                            <AlertCircle className="text-red-600 dark:text-red-400" size={48} />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Application Rejected</h2>
                        <p className="text-slate-500 dark:text-slate-400">
                            Unfortunately, your application could not be verified. This might be due to unclear documents or missing information.
                        </p>
                        <div className="bg-slate-100 dark:bg-slate-700/50 p-4 rounded-xl text-sm text-left">
                            <span className="font-bold block mb-1">Next Steps:</span>
                            Email support@rideshare.com with your Case ID: <span className="font-mono bg-white dark:bg-slate-800 px-1 rounded">DR-{Math.floor(Math.random() * 10000)}</span>
                        </div>
                    </div>
                )}

                {status === "APPROVED" && (
                    <div className="space-y-6">
                        <div className="w-24 h-24 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
                            <CheckCircle className="text-green-600 dark:text-green-400" size={48} />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-800 dark:text-white">You are Approved!</h2>
                        <button
                            onClick={() => navigate("/driver")}
                            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition-all flex items-center justify-center gap-2"
                        >
                            Go to Dashboard <ArrowRight size={18} />
                        </button>
                    </div>
                )}

                <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-700">
                    <button onClick={handleLogout} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-sm font-medium transition-colors">
                        Sign Out
                    </button>
                </div>
            </div>
        </div>
    );
}
