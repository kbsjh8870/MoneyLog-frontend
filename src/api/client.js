export const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8080";

export async function apiFetch(path, options = {}) {
  const token = localStorage.getItem("accessToken");

  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`; // 토큰 자동 첨부
  }

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });

  // 204(No Content)면 본문이 없으므로 그대로 null 반환
  if (res.status === 204) {
    return null;
  }

  // 응답 본문을 공통 응답 형식으로 파싱 (본문이 없을 수도 있으니 방어적으로 처리)
  const body = await res.json().catch(() => ({}));

  // 실패 판정: HTTP 상태가 실패거나, 응답의 success가 false인 경우
  if (!res.ok || body.success === false) {
    // 토큰 만료/미인증(401) 시 토큰 제거 후 로그인 화면으로 되돌리기
    if (res.status === 401) {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      location.href = "/login";
      return;
    }
    // 그 외 에러: 에러 응답 형식의 message/code를 활용
    throw new Error(body.message || `요청 실패 (${body.code || res.status})`);
  }

  // 성공: 응답 전체를 반환 → 호출부에서 body.data / body.meta 사용
  return body;
}

// 로그인 여부 간단 확인 — 각 보호 페이지 상단에서 호출
export function requireLogin() {
  if (!localStorage.getItem("accessToken")) {
    location.href = "/login";
  }
}
