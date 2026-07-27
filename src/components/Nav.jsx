import { NavLink, useNavigate } from "react-router-dom";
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

  const navLinkClass = ({ isActive }) =>
    isActive ? "nav-link active" : "nav-link";

  return (
    <nav className="app-nav">
      <div className="app-nav-links">
        <NavLink className={navLinkClass} to="/transactions">
          거래 목록
        </NavLink>
        <NavLink className={navLinkClass} to="/statistics">
          통계
        </NavLink>
        <NavLink className={navLinkClass} to="/categories">
          카테고리
        </NavLink>
        <NavLink className={navLinkClass} to="/profile">
          내 정보
        </NavLink>
      </div>
      <button type="button" className="nav-logout" onClick={handleLogout}>
        로그아웃
      </button>
    </nav>
  );
}

export default Nav;
