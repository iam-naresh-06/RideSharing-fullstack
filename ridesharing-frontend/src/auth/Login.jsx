import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { login as loginApi } from "../api/authApi";
import { useAuth } from "../auth/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const response = await loginApi({ email, password });
      login(response.token);

      // ✅ REDIRECT AFTER LOGIN
      const role = JSON.parse(atob(response.token.split(".")[1])).sub.split(":")[0];

      navigate(role === "USER" ? "/user" : "/driver", { replace: true });

    } catch {
      setError("Invalid credentials");
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input value={email} onChange={e => setEmail(e.target.value)} />
      <input type="password" value={password} onChange={e => setPassword(e.target.value)} />
      <button type="submit">Login</button>
    </form>
  );
}