import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import { FiX, FiCheckCircle, FiAlertCircle, FiInfo } from "react-icons/fi";
import "./css/toast.css";

const ToastContext = createContext();

export const useToast = () => useContext(ToastContext);

export const ToastProvider = ({ children }) => {
    const [toasts, setToasts] = useState([]);
    const nextId = useRef(0);

    const removeToast = useCallback((id) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    const addToast = useCallback((message, type = "info", duration = 3000) => {
        const id = ++nextId.current;
        setToasts((prev) => [...prev, { id, message, type }]);

        if (duration > 0) {
            setTimeout(() => {
                removeToast(id);
            }, duration);
        }
    }, [removeToast]);

    // Helpers
    const toast = useMemo(() => ({
        success: (msg, duration) => addToast(msg, "success", duration),
        error: (msg, duration) => addToast(msg, "error", duration),
        info: (msg, duration) => addToast(msg, "info", duration),
        warning: (msg, duration) => addToast(msg, "warning", duration),
    }), [addToast]);

    return (
        <ToastContext.Provider value={toast}>
            {children}
            <div className="toast-container" role="status" aria-live="polite">
                {toasts.map((t) => (
                    <div key={t.id} className={`toast-item ${t.type} animate-toast-in`}>
                        {t.type === "success" && <FiCheckCircle />}
                        {t.type === "error" && <FiAlertCircle />}
                        {(t.type === "info" || t.type === "warning") && <FiInfo />}
                        <span>{t.message}</span>
                        <button
                            type="button"
                            aria-label="Dismiss notification"
                            onClick={() => removeToast(t.id)}
                        >
                            <FiX />
                        </button>
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
};
