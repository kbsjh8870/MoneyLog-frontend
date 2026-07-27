import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch, requireLogin } from "../api/client";
import Nav from "../components/Nav";
import "./pages.css";

function formatDate(dateString) {
  if (!dateString) return "-";
  return dateString.slice(0, 10);
}

function Profile() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState("");

  const [pwForm, setPwForm] = useState({ currentPassword: "", newPassword: "", newPasswordConfirm: "" });
  const [pwError, setPwError] = useState("");
  const [pwSuccess, setPwSuccess] = useState("");

  const [showDelete, setShowDelete] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    requireLogin();
  }, []);

  const loadProfile = useCallback(async () => {
    const body = await apiFetch("/api/users/me");
    if (!body) return;
    setProfile(body.data);
  }, []);

  useEffect(() => {
    loadProfile().catch((err) => setError(err.message));
  }, [loadProfile]);

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPwError("");
    setPwSuccess("");

    if (pwForm.newPassword !== pwForm.newPasswordConfirm) {
      setPwError("새 비밀번호가 일치하지 않습니다.");
      return;
    }

    try {
      await apiFetch("/api/users/me/password", {
        method: "PATCH",
        body: JSON.stringify({
          currentPassword: pwForm.currentPassword,
          newPassword: pwForm.newPassword,
        }),
      });
      setPwSuccess("비밀번호가 변경되었습니다.");
      setPwForm({ currentPassword: "", newPassword: "", newPasswordConfirm: "" });
    } catch (err) {
      setPwError(err.message);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleteError("");
    try {
      await apiFetch("/api/users/me", {
        method: "DELETE",
        body: JSON.stringify({ currentPassword: deletePassword }),
      });
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      navigate("/login");
    } catch (err) {
      setDeleteError(err.message);
    }
  };

  return (
    <div className="page-wrap">
      <Nav />
      <h1>내 정보</h1>

      {error && <p className="error-text">{error}</p>}

      {profile && (
        <>
          <div className="box profile-card">
            <div className="profile-avatar">👤</div>
            <b>{profile.nickname}</b>
          </div>

          <div className="info-row">
            <span className="info-label">이메일</span>
            <span className="info-value">{profile.email}</span>
          </div>
          <div className="info-row">
            <span className="info-label">닉네임</span>
            <span className="info-value">{profile.nickname}</span>
          </div>

          <div className="row profile-stats">
            <div className="stat-box">
              가입일
              <span className="num small">{formatDate(profile.createdAt)}</span>
            </div>
            <div className="stat-box">
              총 거래수
              <span className="num">{profile.transactionCount}건</span>
            </div>
          </div>

          <div className="section">
            <span className="label">비밀번호 변경</span>
            <form onSubmit={handlePasswordSubmit}>
              <input
                className="field"
                type="password"
                placeholder="현재 비밀번호"
                value={pwForm.currentPassword}
                onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                required
              />
              <input
                className="field"
                type="password"
                placeholder="새 비밀번호 (8자 이상)"
                minLength={8}
                value={pwForm.newPassword}
                onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                required
              />
              <input
                className="field"
                type="password"
                placeholder="새 비밀번호 확인"
                minLength={8}
                value={pwForm.newPasswordConfirm}
                onChange={(e) => setPwForm({ ...pwForm, newPasswordConfirm: e.target.value })}
                required
              />
              {pwError && <p className="error-text">{pwError}</p>}
              {pwSuccess && <p className="note">{pwSuccess}</p>}
              <button type="submit" className="btn primary">
                비밀번호 변경
              </button>
            </form>
          </div>

          <div className="section">
            <span className="label">계정 관리</span>
            {!showDelete ? (
              <button
                type="button"
                className="btn danger"
                onClick={() => setShowDelete(true)}
              >
                회원탈퇴
              </button>
            ) : (
              <div className="box">
                <p className="note compact">
                  탈퇴하면 거래 내역, 카테고리 등 모든 데이터가 삭제되며 복구할 수 없습니다.
                </p>
                <input
                  className="field"
                  type="password"
                  placeholder="비밀번호 확인"
                  value={deletePassword}
                  onChange={(e) => setDeletePassword(e.target.value)}
                />
                {deleteError && <p className="error-text">{deleteError}</p>}
                <div className="row">
                  <button type="button" className="btn danger" onClick={handleDeleteAccount}>
                    탈퇴 확인
                  </button>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => {
                      setShowDelete(false);
                      setDeletePassword("");
                      setDeleteError("");
                    }}
                  >
                    취소
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default Profile;
