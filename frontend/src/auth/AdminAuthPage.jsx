import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login as loginApi } from "../api/authApi";
import { useAuth } from "./AuthContext";
import { ShieldCheck, Mail, Lock, Eye, EyeOff } from "lucide-react";

export default function AdminAuthPage() {
    const navigate = useNavigate();
    const { login } = useAuth();

    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const [form, setForm] = useState({
        email: "",
        password: ""
    });

    const [error, setError] = useState("");

    const onChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
        setError("");
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        if (!form.email || !form.password) {
            setError("Please fill in all fields");
            return;
        }

        setLoading(true);
        try {
            const res = await loginApi({
                email: form.email,
                password: form.password
            }); // Uses /api/auth/login (Email+Pass)

            const authData = await login(res.token);

            if (authData.role === "ADMIN") {
                navigate("/admin");
            } else {
                setError("Access Denied. Admins only.");
                // Optionally logout if they aren't admin but somehow logged in
            }

        } catch (err) {
            console.error(err);
            setError("Invalid credentials or server error");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full max-w-[400px] bg-slate-900 text-white rounded-[2rem] shadow-2xl shadow-black/50 p-8 sm:p-10 relative overflow-hidden ring-1 ring-slate-800 animate-fadeIn">

            {/* BACKGROUND DECORATION */}
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-red-500 to-orange-500" />

            {/* HEADER */}
            <div className="text-center mb-8">
                <div className="mx-auto w-16 h-16 bg-slate-800 rounded-2xl flex items-center justify-center mb-4 shadow-lg">
                    <ShieldCheck size={32} className="text-red-500" />
                </div>
                <h2 className="text-2xl font-bold tracking-tight">Admin Portal</h2>
                <p className="text-slate-400 text-sm mt-2">Secure Access Control</p>
            </div>

            {/* ERROR MESSAGE */}
            {error && (
                <div className="mb-6 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-center text-sm text-red-400 font-medium">
                    {error}
                </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">

                {/* EMAIL INPUT */}
                <div className="group">
                    <label className="text-xs font-bold text-slate-500 uppercase ml-4 mb-1 block">Email</label>
                    <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-white transition-colors" size={20} />
                        <input
                            name="email"
                            placeholder="admin@company.com"
                            onChange={onChange}
                            className="w-full pl-12 pr-5 py-3.5 rounded-xl bg-slate-800 border border-slate-700 focus:border-red-500 focus:ring-1 focus:ring-red-500 outline-none transition-all font-medium text-white placeholder:text-slate-600"
                        />
                    </div>
                </div>

                {/* PASSWORD INPUT */}
                <div className="group">
                    <label className="text-xs font-bold text-slate-500 uppercase ml-4 mb-1 block">Password</label>
                    <div className="relative">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-white transition-colors" size={20} />
                        <input
                            name="password"
                            type={showPassword ? "text" : "password"}
                            placeholder="••••••••"
                            onChange={onChange}
                            className="w-full pl-12 pr-12 py-3.5 rounded-xl bg-slate-800 border border-slate-700 focus:border-red-500 focus:ring-1 focus:ring-red-500 outline-none transition-all font-medium text-white placeholder:text-slate-600"
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors"
                        >
                            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                        </button>
                    </div>
                </div>

                {/* SUBMIT BUTTON */}
                <button
                    disabled={loading}
                    className="w-full py-4 mt-4 bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white rounded-xl font-bold shadow-lg shadow-red-900/20 transition-all transform active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed tracking-wide"
                >
                    {loading ? "Authenticating..." : "Login"}
                </button>

            </form>

            <div className="mt-8 text-center">
                <button onClick={() => navigate("/")} className="text-xs text-slate-500 hover:text-slate-300 font-medium transition-colors">
                    ← Return to Home
                </button>
            </div>

        </div>
    );
}
