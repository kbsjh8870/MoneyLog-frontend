import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { API_BASE } from "../api/client";

function Signup() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nickname, setNickname] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const res = await fetch(`${API_BASE}/api/auth/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, nickname }),
      });

      const body = await res.json();

      if (!res.ok || body.success === false) {
        throw new Error(body.message || "회원가입 실패");
      }

      navigate("/login");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <h1>머니로그 회원가입</h1>
      <form onSubmit={handleSubmit}>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="이메일"
          required
        />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="비밀번호 (8자 이상)"
          minLength={8}
          required
        />
        <input
          type="text"
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
          placeholder="닉네임"
          required
        />
        <button type="submit">회원가입</button>
      </form>
      {error && <p style={{ color: "red" }}>{error}</p>}
      <p>
        이미 계정이 있으신가요? <Link to="/login">로그인</Link>
      </p>
    </>
  );
}

export default Signup;
