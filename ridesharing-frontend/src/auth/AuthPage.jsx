import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login as loginApi } from "../api/authApi";
import { registerUser } from "../api/userApi";
import { registerDriver } from "../api/driverApi";
import { useAuth } from "./AuthContext";

export default function AuthPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [mode, setMode] = useState("login"); // login | signup
  const [role, setRole] = useState("USER"); // USER | DRIVER
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    vehicleNumber: "",
  });

  const onChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  // ================= LOGIN =================
  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await loginApi({
        email: form.email,
        password: form.password,
      });

      const authData = login(res.token);

      if (authData.role === "ADMIN") navigate("/admin", { replace: true });
      else if (authData.role === "DRIVER") navigate("/driver", { replace: true });
      else navigate("/user", { replace: true });
    } catch {
      setError("Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  // ================= REGISTER =================
  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (role === "USER") {
        await registerUser({
          name: form.name,
          email: form.email,
          password: form.password,
          phone: form.phone,
        });
      } else {
        await registerDriver({
          name: form.name,
          email: form.email,
          password: form.password,
          phone: form.phone,
          vehicleNumber: form.vehicleNumber,
        });
      }

      setMode("login");
      setError("Registration successful. Please login.");
    } catch {
      setError("Registration failed. Check details.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2>{mode === "login" ? "Sign In" : "Create Account"}</h2>

        {error && <p style={styles.error}>{error}</p>}

        {/* MODE SWITCH */}
        <div style={styles.toggle}>
          <button
            onClick={() => setMode("login")}
            style={mode === "login" ? styles.active : styles.inactive}
          >
            Login
          </button>
          <button
            onClick={() => setMode("signup")}
            style={mode === "signup" ? styles.active : styles.inactive}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={mode === "login" ? handleLogin : handleRegister}>
          {/* ROLE SELECT (SIGNUP ONLY) */}
          {mode === "signup" && (
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              style={styles.input}
            >
              <option value="USER">User</option>
              <option value="DRIVER">Driver</option>
            </select>
          )}

          {mode === "signup" && (
            <input
              name="name"
              placeholder="Full Name"
              onChange={onChange}
              required
              style={styles.input}
            />
          )}

          <input
            name="email"
            type="email"
            placeholder="Email"
            onChange={onChange}
            required
            style={styles.input}
          />

          <input
            name="password"
            type="password"
            placeholder="Password"
            onChange={onChange}
            required
            style={styles.input}
          />

          {mode === "signup" && (
            <input
              name="phone"
              placeholder="Phone Number"
              onChange={onChange}
              required
              style={styles.input}
            />
          )}

          {mode === "signup" && role === "DRIVER" && (
            <input
              name="vehicleNumber"
              placeholder="Vehicle Number"
              onChange={onChange}
              required
              style={styles.input}
            />
          )}

          <button type="submit" disabled={loading} style={styles.submit}>
            {loading
              ? "Please wait..."
              : mode === "login"
              ? "Login"
              : "Register"}
          </button>
        </form>
      </div>
    </div>
  );
}

/* ================= STYLES ================= */

const styles = {
  container: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "#f1f5f9",
  },
  card: {
    background: "#fff",
    padding: "30px",
    width: "360px",
    borderRadius: "10px",
    boxShadow: "0 10px 30px rgba(0,0,0,0.1)",
  },
  toggle: {
    display: "flex",
    marginBottom: "20px",
  },
  active: {
    flex: 1,
    padding: "10px",
    background: "#2563eb",
    color: "white",
    border: "none",
    cursor: "pointer",
  },
  inactive: {
    flex: 1,
    padding: "10px",
    background: "#e5e7eb",
    border: "none",
    cursor: "pointer",
  },
  input: {
    width: "100%",
    padding: "10px",
    marginBottom: "12px",
    borderRadius: "6px",
    border: "1px solid #cbd5e1",
  },
  submit: {
    width: "100%",
    padding: "12px",
    background: "#16a34a",
    color: "white",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
  },
  error: {
    color: "#dc2626",
    marginBottom: "10px",
    fontSize: "14px",
  },
};