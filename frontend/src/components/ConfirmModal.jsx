import { useEffect } from "react";
import { FiLoader } from "react-icons/fi";
import "./css/confirmModal.css";

export default function ConfirmModal({
  open,
  title = "Confirm Action",
  message,
  confirmText = "Confirm",
  loading = false,
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
  document.body.style.overflow = "hidden";
  return () => {
    document.body.style.overflow = "auto";
  };
}, []);

  if (!open) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-box animate-in">
        <h3>{title}</h3>
        <p>{message}</p>

        <div className="modal-actions">
          <button
            className="btn-cancel"
            onClick={onCancel}
            disabled={loading}
          >
            Cancel
          </button>

          <button
            className="btn-confirm"
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? (
              <span className="spinner">
                <FiLoader className="spin" />
                Processing…
              </span>
            ) : (
              confirmText
            )}
          </button>
        </div>
      </div>
    </div>
  );
}