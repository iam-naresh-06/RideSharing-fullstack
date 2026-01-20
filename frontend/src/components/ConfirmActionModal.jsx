import React, { useState, useEffect } from "react";
import { FiAlertTriangle } from "react-icons/fi";

export default function ConfirmActionModal({
    isOpen,
    onClose,
    onConfirm,
    title = "Confirm Action",
    message = "Are you sure you want to proceed?",
    confirmText = "Confirm",
    cancelText = "Cancel",
    confirmColor = "bg-red-500", // Generic color class
    icon = <FiAlertTriangle className="ml-1" />,
}) {
    const [isLoading, setIsLoading] = useState(false);
    const [showModal, setShowModal] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setShowModal(true);
        } else {
            setTimeout(() => setShowModal(false), 300); // UI wait for slide-out
        }
    }, [isOpen]);

    const handleConfirm = async () => {
        setIsLoading(true);
        // Add artificial delay for better UX
        await new Promise((resolve) => setTimeout(resolve, 800));
        try {
            await onConfirm();
        } finally {
            setIsLoading(false);
        }
    };

    if (!showModal && !isOpen) return null;

    return (
        <div
            className={`fixed inset-0 z-[2000] flex items-center justify-center transition-all duration-300 ${isOpen
                ? "bg-black/60 backdrop-blur-sm opacity-100"
                : "bg-transparent opacity-0 pointer-events-none"
                }`}
        >
            <div
                className={`bg-white rounded-3xl p-8 max-w-sm w-[90%] shadow-2xl transform transition-all duration-300 ${isOpen
                    ? "scale-100 translate-y-0 opacity-100"
                    : "scale-90 translate-y-4 opacity-0"
                    }`}
            >
                {isLoading ? (
                    <div className="flex flex-col items-center justify-center py-6">
                        <div className="relative w-16 h-16 mb-4">
                            <div className="absolute inset-0 border-4 border-slate-100 rounded-full"></div>
                            <div className="absolute inset-0 border-4 border-slate-500 rounded-full border-t-transparent animate-spin"></div>
                        </div>
                        <h3 className="text-xl font-bold text-slate-800 mb-2">Processing...</h3>
                        <p className="text-slate-500 text-sm">Please wait a moment.</p>
                    </div>
                ) : (
                    <div className="flex flex-col items-center text-center">
                        <div className={`w-16 h-16 rounded-full flex items-center justify-center text-3xl mb-4 shadow-sm bg-slate-50 text-slate-600`}>
                            {icon}
                        </div>

                        <h3 className="text-xl font-bold text-slate-800 mb-2">{title}</h3>
                        <p className="text-slate-500 text-sm mb-8 leading-relaxed">
                            {message}
                        </p>

                        <div className="flex w-full gap-3">
                            <button
                                onClick={onClose}
                                className="flex-1 py-3 px-4 rounded-xl border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 active:scale-95 transition-all text-sm"
                            >
                                {cancelText}
                            </button>
                            <button
                                onClick={handleConfirm}
                                className={`flex-1 py-3 px-4 rounded-xl text-white font-semibold shadow-lg hover:shadow-xl active:scale-95 transition-all text-sm flex items-center justify-center gap-2 ${confirmColor}`}
                            >
                                <span>{confirmText}</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
