import { useEffect } from "react";

export default function Toast({ message, type = "success", onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div style={{ ...toastStyle, ...types[type] }}>
      {message}
    </div>
  );
}

const toastStyle = {
  position: "fixed",
  bottom: 20,
  right: 20,
  padding: "12px 18px",
  borderRadius: 6,
  color: "#fff",
  fontWeight: 500,
  zIndex: 9999
};

const types = {
  success: { background: "#4CAF50" },
  error: { background: "#F44336" },
  warning: { background: "#FF9800" }
};