import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login as loginApi } from "../api/authApi";
import { registerUser } from "../api/userApi";
import { registerDriver } from "../api/driverApi";
import { useAuth } from "./AuthContext";
import { FcGoogle } from "react-icons/fc";
import { Eye, EyeOff } from "lucide-react";
import ThemeToggle from "../components/ThemeToggle";

export default function AuthPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [mode, setMode] = useState("login");
  const [role, setRole] = useState("USER"); // USER / DRIVER
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    vehicleNumber: "",
  });

  const [errors, setErrors] = useState({});

  const onChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  /* ================= VALIDATION ================= */

  const validateLogin = () => {
    const e = {};
    if (!form.email.includes("@")) e.email = "Invalid email address";
    if (form.password.length < 6)
      e.password = "Password must be at least 6 characters";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const validateSignup = () => {
    const e = {};
    if (!form.name) e.name = "Name is required";
    if (!form.email.includes("@")) e.email = "Invalid email address";
    if (form.password.length < 6)
      e.password = "Password must be at least 6 characters";
    if (!/^\d{10}$/.test(form.phone))
      e.phone = "Phone must be 10 digits";
    if (role === "DRIVER" && !form.vehicleNumber)
      e.vehicleNumber = "Vehicle number required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  /* ================= LOGIN ================= */

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!validateLogin()) return;

    setLoading(true);
    try {
      const res = await loginApi({
        email: form.email,
        password: form.password,
      });

      // ✅ SINGLE source of truth
      const authData = login(res.token);

      if (authData.role === "ADMIN") navigate("/admin");
      else if (authData.role === "DRIVER") navigate("/driver");
      else navigate("/user");

    } catch {
      setErrors({ global: "Invalid email or password" });
    } finally {
      setLoading(false);
    }
  };

  /* ================= REGISTER ================= */

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!validateSignup()) return;

    setLoading(true);
    try {
      role === "USER"
        ? await registerUser(form)
        : await registerDriver(form);

      setMode("login");
      setErrors({ global: "Registration successful. Please login." });
    } catch (err) {
      setErrors({
        global:
          err?.response?.data?.message ||
          "Registration failed",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 to-slate-800 px-4 relative">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-md bg-white dark:bg-slate-800 rounded-2xl shadow-2xl p-8">

        <h2 className="text-2xl font-bold text-center dark:text-white">
          {mode === "login" ? "Welcome Back" : "Create Account"}
        </h2>

        <p className="text-center text-slate-500 dark:text-slate-400 text-sm mt-1">
          Ride Sharing Platform
        </p>

        {errors.global && (
          <p className="mt-3 text-center text-sm text-red-600">
            {errors.global}
          </p>
        )}

        {/* LOGIN / SIGNUP TOGGLE */}
        <div className="mt-6 flex bg-slate-100 dark:bg-slate-700 rounded-lg p-1">
          {["login", "signup"].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`flex-1 py-2 rounded-md transition-all ${mode === m
                  ? "bg-white dark:bg-slate-600 shadow text-blue-600 dark:text-blue-400"
                  : "text-slate-500 dark:text-slate-400"
                }`}
            >
              {m === "login" ? "Login" : "Sign Up"}
            </button>
          ))}
        </div>

        {/* ROLE TOGGLE (SIGNUP ONLY) */}
        {mode === "signup" && (
          <div className="mt-4 flex gap-2">
            {["USER", "DRIVER"].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRole(r)}
                className={`flex-1 py-2 rounded-lg border ${role === r
                    ? "bg-blue-600 text-white"
                    : "bg-white text-slate-600"
                  }`}
              >
                {r}
              </button>
            ))}
          </div>
        )}

        <form
          onSubmit={mode === "login" ? handleLogin : handleRegister}
          className="mt-6 space-y-4"
        >
          {mode === "signup" && (
            <>
              <input
                name="name"
                placeholder="Full Name"
                onChange={onChange}
                className="input"
              />
              {errors.name && <p className="error">{errors.name}</p>}
            </>
          )}

          <input
            name="email"
            placeholder="Email"
            onChange={onChange}
            className="input"
          />
          {errors.email && <p className="error">{errors.email}</p>}

          <div className="relative">
            <input
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              onChange={onChange}
              className="input pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-3 text-slate-500"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {errors.password && <p className="error">{errors.password}</p>}

          {mode === "signup" && (
            <>
              <input
                name="phone"
                placeholder="Phone Number"
                onChange={onChange}
                className="input"
              />
              {errors.phone && <p className="error">{errors.phone}</p>}
            </>
          )}

          {mode === "signup" && role === "DRIVER" && (
            <>
              <input
                name="vehicleNumber"
                placeholder="Vehicle Number"
                onChange={onChange}
                className="input"
              />
              {errors.vehicleNumber && (
                <p className="error">{errors.vehicleNumber}</p>
              )}
            </>
          )}

          <button
            disabled={loading}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold"
          >
            {loading
              ? "Please wait..."
              : mode === "login"
                ? "Login"
                : "Register"}
          </button>
        </form>

        <div className="my-6 flex items-center gap-3">
          <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700" />
          <span className="text-xs text-slate-400">OR</span>
          <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700" />
        </div>

        <button className="w-full flex items-center justify-center gap-3 border dark:border-slate-600 rounded-lg py-3 hover:bg-slate-50 dark:hover:bg-slate-700 dark:text-white transition-colors">
          <FcGoogle size={20} />
          Continue with Google
        </button>

      </div>
    </div>
  );
}