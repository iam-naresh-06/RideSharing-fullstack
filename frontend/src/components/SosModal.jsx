import React from "react";
import "./css/sosModal.css";

export default function SosModal({ isOpen, onClose, onConfirm }) {
    if (!isOpen) return null;

    return (
        <div className="sos-modal-overlay">
            <div className="sos-modal-content animate-pop-in">
                <div className="sos-icon-wrapper">
                    <span className="sos-alert-icon">⚠️</span>
                </div>
                <h2>Emergency Alert</h2>
                <p>
                    Are you sure you want to trigger an SOS alert? This will verify your
                    safety status.
                </p>
                <div className="sos-actions">
                    <button className="cancel-btn" onClick={onClose}>
                        Cancel
                    </button>
                    <button className="confirm-sos-btn" onClick={onConfirm}>
                        YES, I NEED HELP
                    </button>
                </div>
            </div>
        </div>
    );
}
