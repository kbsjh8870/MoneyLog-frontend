import { Link, useNavigate } from "react-router-dom";
import { apiFetch } from "../api/client";

function Nav() {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await apiFetch("/api/auth/logout", { method: "POST" });
    } catch {
      // 이미 만료된 토큰이어도 로컬 정리 후 로그인 화면으로 이동
    } finally {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      navigate("/login");
    }
  };

  return (
    <nav className="row" style={{ marginBottom: 16 }}>
      <Link className="btn" to="/transactions">
        거래 목록
      </Link>
      <Link className="btn" to="/statistics">
        통계
      </Link>
      <button type="button" className="btn" onClick={handleLogout}>
        로그아웃
      </button>
    </nav>
  );
}

export default Nav;
