import { useState } from "react";
import { login as loginApi } from "../api/authApi";
import { useAuth } from "./AuthContext";
import { useNavigate } from "react-router-dom";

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

      const res = await loginApi({ email, password });
      const authData = login(res.token);
      
      if(authData.role === "ADMIN"){
        navigate("/admin", { replace: true }); // ✅ forces routing
      } else if (authData.role === "DRIVER"){
        navigate("/driver", {replace: true}); // ✅ forces routing
      } else {
        navigate("/user", {replace: true}); // ✅ forces routing
      }

    } catch {
      setError("Invalid credentials");
    }
  };

  return (
    <div style={{ padding: "2rem" }}>
      <h2>Login</h2>

      {error && <p style={{ color: "red" }}>{error}</p>}

      <form onSubmit={handleSubmit}>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <br /><br />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <br /><br />

        <button type="submit">Login</button>
      </form>
    </div>
  );
}