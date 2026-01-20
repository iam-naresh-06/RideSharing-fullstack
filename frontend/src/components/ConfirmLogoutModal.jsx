import React, { useState, useEffect } from "react";
import { FiLogOut } from "react-icons/fi";

export default function ConfirmLogoutModal({ isOpen, onClose, onConfirm }) {
    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const [showModal, setShowModal] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setShowModal(true);
        } else {
            setTimeout(() => setShowModal(false), 300); // Wait for exit animation
        }
    }, [isOpen]);

    const handleConfirm = async () => {
        setIsLoggingOut(true);
        // Simulate a small delay for the animation to be seen if the logout is instant
        await new Promise(resolve => setTimeout(resolve, 800));
        await onConfirm();
        setIsLoggingOut(false);
    };

    if (!showModal && !isOpen) return null;

    return (
        <div
            className={`fixed inset-0 z-[2000] flex items-center justify-center transition-all duration-300 ${isOpen ? "bg-black/60 backdrop-blur-sm opacity-100" : "bg-transparent opacity-0 pointer-events-none"
                }`}
        >
            <div
                className={`bg-white rounded-3xl p-8 max-w-sm w-[90%] shadow-2xl transform transition-all duration-300 ${isOpen ? "scale-100 translate-y-0 opacity-100" : "scale-90 translate-y-4 opacity-0"
                    }`}
            >
                {isLoggingOut ? (
                    <div className="flex flex-col items-center justify-center py-6">
                        <div className="relative w-16 h-16 mb-4">
                            <div className="absolute inset-0 border-4 border-slate-100 rounded-full"></div>
                            <div className="absolute inset-0 border-4 border-red-500 rounded-full border-t-transparent animate-spin"></div>
                        </div>
                        <h3 className="text-xl font-bold text-slate-800 mb-2">Logging Out...</h3>
                        <p className="text-slate-500 text-sm">See you soon!</p>
                    </div>
                ) : (
                    <div className="flex flex-col items-center text-center">
                        <div className="w-16 h-16 rounded-full bg-red-50 text-red-500 flex items-center justify-center text-3xl mb-4 shadow-sm">
                            <FiLogOut className="ml-1" />
                        </div>

                        <h3 className="text-xl font-bold text-slate-800 mb-2">Sign Out?</h3>
                        <p className="text-slate-500 text-sm mb-8 leading-relaxed">
                            Are you sure you want to end your session? You will need to sign in again to access your account.
                        </p>

                        <div className="flex w-full gap-3">
                            <button
                                onClick={onClose}
                                className="flex-1 py-3 px-4 rounded-xl border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 active:scale-95 transition-all text-sm"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleConfirm}
                                className="flex-1 py-3 px-4 rounded-xl bg-red-500 text-white font-semibold shadow-lg shadow-red-500/30 hover:bg-red-600 hover:shadow-red-500/40 active:scale-95 transition-all text-sm flex items-center justify-center gap-2"
                            >
                                <span>Logout</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
