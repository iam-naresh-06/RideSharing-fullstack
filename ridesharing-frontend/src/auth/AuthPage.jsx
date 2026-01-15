import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login as loginApi } from "../api/authApi";
import { registerUser } from "../api/userApi";
import { registerDriver } from "../api/driverApi";
import { useAuth } from "./AuthContext";
import { FcGoogle } from "react-icons/fc";

export default function AuthPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [mode, setMode] = useState("login"); // login | signup
  const [role, setRole] = useState("USER");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    vehicleNumber: "",
  });

  const onChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  // ---------------- LOGIN ----------------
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

      if (authData.role === "ADMIN") navigate("/admin");
      else if (authData.role === "DRIVER") navigate("/driver");
      else navigate("/user");
    } catch {
      setError("Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  // ---------------- REGISTER ----------------
  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (role === "USER") {
        await registerUser(form);
      } else {
        await registerDriver(form);
      }
      setMode("login");
      setError("Registration successful. Please login.");
    } catch {
      setError("Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 to-slate-800">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-8">
        
        {/* HEADER */}
        <h2 className="text-2xl font-bold text-center text-slate-800">
          {mode === "login" ? "Sign In" : "Create Account"}
        </h2>

        <p className="text-center text-slate-500 text-sm mt-1">
          Ride Sharing Platform
        </p>

        {/* ERROR */}
        {error && (
          <p className="mt-3 text-sm text-center text-red-600">{error}</p>
        )}

        {/* TOGGLE */}
        <div className="mt-6 grid grid-cols-2 bg-slate-100 rounded-lg p-1">
          <button
            onClick={() => setMode("login")}
            className={`py-2 rounded-md text-sm font-medium ${
              mode === "login"
                ? "bg-white shadow text-blue-600"
                : "text-slate-500"
            }`}
          >
            Login
          </button>
          <button
            onClick={() => setMode("signup")}
            className={`py-2 rounded-md text-sm font-medium ${
              mode === "signup"
                ? "bg-white shadow text-blue-600"
                : "text-slate-500"
            }`}
          >
            Sign Up
          </button>
        </div>

        {/* FORM */}
        <form
          onSubmit={mode === "login" ? handleLogin : handleRegister}
          className="mt-6 space-y-4"
        >
          {/* ROLE */}
          {mode === "signup" && (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setRole("USER")}
                className={`flex-1 py-2 rounded-lg border ${
                  role === "USER"
                    ? "bg-blue-600 text-white"
                    : "border-slate-300 text-slate-600"
                }`}
              >
                User
              </button>
              <button
                type="button"
                onClick={() => setRole("DRIVER")}
                className={`flex-1 py-2 rounded-lg border ${
                  role === "DRIVER"
                    ? "bg-blue-600 text-white"
                    : "border-slate-300 text-slate-600"
                }`}
              >
                Driver
              </button>
            </div>
          )}

          {mode === "signup" && (
            <input
              name="name"
              placeholder="Full Name"
              onChange={onChange}
              required
              className="input"
            />
          )}

          <input
            name="email"
            type="email"
            placeholder="Email"
            onChange={onChange}
            required
            className="input"
          />

          <input
            name="password"
            type="password"
            placeholder="Password"
            onChange={onChange}
            required
            className="input"
          />

          {mode === "signup" && (
            <input
              name="phone"
              placeholder="Phone Number"
              onChange={onChange}
              required
              className="input"
            />
          )}

          {mode === "signup" && role === "DRIVER" && (
            <input
              name="vehicleNumber"
              placeholder="Vehicle Number"
              onChange={onChange}
              required
              className="input"
            />
          )}

          <button
            disabled={loading}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold"
          >
            {loading ? "Please wait..." : mode === "login" ? "Login" : "Register"}
          </button>
        </form>

        {/* GOOGLE DUMMY */}
        <button
          type="button"
          className="mt-4 w-full flex items-center justify-center gap-2 border rounded-lg py-2 text-slate-700 hover:bg-slate-50"
        >
          <FcGoogle size={20} />
          Continue with Google
        </button>
      </div>

      {/* INPUT STYLE */}
      <style>
        {`
          .input {
            width: 100%;
            padding: 0.75rem;
            border-radius: 0.5rem;
            border: 1px solid #cbd5e1;
            outline: none;
          }
          .input:focus {
            border-color: #2563eb;
          }
        `}
      </style>
    </div>
  );
}