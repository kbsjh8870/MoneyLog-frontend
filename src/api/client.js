export const API_BASE =
  import.meta.env.VITE_API_BASE || "http://localhost:8080";

function clearTokensAndRedirect() {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
  location.href = "/login";
}

// 동시에 여러 요청이 401을 받아도 재발급 호출은 한 번만 나가도록 진행 중인 Promise를 공유
let refreshingPromise = null;

async function reissueAccessToken() {
  if (!refreshingPromise) {
    refreshingPromise = (async () => {
      const refreshToken = localStorage.getItem("refreshToken");
      if (!refreshToken) {
        throw new Error("리프레시 토큰 없음");
      }

      const res = await fetch(`${API_BASE}/api/auth/reissue`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken }),
      });
      const body = await res.json().catch(() => ({}));

      if (!res.ok || body.success === false) {
        throw new Error(body.message || "토큰 재발급 실패");
      }

      localStorage.setItem("accessToken", body.data.accessToken);
      localStorage.setItem("refreshToken", body.data.refreshToken);
    })().finally(() => {
      refreshingPromise = null;
    });
  }

  return refreshingPromise;
}

export async function apiFetch(path, options = {}, _retried = false) {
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
    if (res.status === 401) {
      // 액세스 토큰 만료로 보고 리프레시 토큰으로 재발급 후 한 번만 재시도
      if (!_retried) {
        try {
          await reissueAccessToken();
          return apiFetch(path, options, true);
        } catch {
          clearTokensAndRedirect();
          return;
        }
      }
      // 재시도에도 401이면(리프레시 토큰도 만료/무효) 로그인 화면으로
      clearTokensAndRedirect();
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
  if (!localStorage.getItem("refreshToken")) {
    location.href = "/login";
  }
}
