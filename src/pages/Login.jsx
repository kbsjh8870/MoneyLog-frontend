import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { API_BASE } from "../api/client";
import "./pages.css";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const body = await res.json();

      if (!res.ok || body.success === false) {
        throw new Error(body.message || "로그인 실패");
      }

      localStorage.setItem("accessToken", body.data.accessToken);
      localStorage.setItem("refreshToken", body.data.refreshToken);
      navigate("/transactions");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>머니로그</h1>
        <form onSubmit={handleSubmit} className="auth-form">
          <input
            className="field"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="이메일"
            required
          />
          <input
            className="field"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="비밀번호"
            required
          />
          <button type="submit" className="btn primary">
            로그인
          </button>
        </form>
        {error && <p className="error-text">{error}</p>}
        <p className="auth-switch">
          계정이 없으신가요? <Link to="/signup">회원가입</Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
