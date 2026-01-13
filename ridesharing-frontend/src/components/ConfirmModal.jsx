import "./css/confirmModal.css"
import { useEffect } from "react";


export default function ConfirmModal({ open, message, onConfirm, onCancel }) {
  
  useEffect(() => {
    document.body.style.overflow = open?"hidden":"auto";
    return () => (document.body.style.overflow = "auto");
  },[open]);


  if (!open) return null;


  return (
    <div className="modal-overlay">
      <div className="modal-box">
        <h3>Confirm Action</h3>
        <p>{message}</p>

        <div className="modal-actions">
          <button className="btn-cancel" onClick={onCancel}>
            Cancel
          </button>
          <button className="btn-confirm" onClick={onConfirm}>
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
}