import { useCallback, useEffect, useState } from "react";
import { apiFetch, requireLogin } from "../api/client";
import Nav from "../components/Nav";
import "./pages.css";

function currentYearMonth() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function shiftYearMonth(yearMonth, delta) {
  const [y, m] = yearMonth.split("-").map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function formatYearMonthLabel(yearMonth) {
  const [y, m] = yearMonth.split("-");
  return `${y}년 ${Number(m)}월`;
}

function Statistics() {
  const [yearMonth, setYearMonth] = useState(currentYearMonth());
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    requireLogin();
  }, []);

  const loadStats = useCallback(async () => {
    const body = await apiFetch(`/api/statistics/monthly?yearMonth=${yearMonth}`);
    if (!body) return;
    setStats(body.data);
  }, [yearMonth]);

  useEffect(() => {
    loadStats().catch((err) => setError(err.message));
  }, [loadStats]);

  return (
    <div className="page-wrap">
      <Nav />
      <h1>월별 통계</h1>

      <div className="field" style={{ textAlign: "center" }}>
        <button type="button" className="btn inline" onClick={() => setYearMonth((ym) => shiftYearMonth(ym, -1))}>
          ◀
        </button>
        {formatYearMonthLabel(yearMonth)}
        <button type="button" className="btn inline" onClick={() => setYearMonth((ym) => shiftYearMonth(ym, 1))}>
          ▶
        </button>
      </div>

      {error && <p className="error-text">{error}</p>}

      {stats && (
        <>
          <div className="row">
            <div className="stat-box">
              총수입
              <span className="num">{stats.income.toLocaleString()}</span>
            </div>
            <div className="stat-box">
              총지출
              <span className="num">{stats.expense.toLocaleString()}</span>
            </div>
            <div className="stat-box">
              잔액
              <span className="num">{stats.balance.toLocaleString()}</span>
            </div>
          </div>

          <span className="label" style={{ textAlign: "center", display: "block", marginTop: 10 }}>
            카테고리별 지출 비중
          </span>
          <div className="chart-placeholder">차트 (다음 단계)</div>

          {stats.byCategory.length === 0 ? (
            <p className="note">이번 달 지출 내역이 없습니다.</p>
          ) : (
            <div className="box">
              {stats.byCategory.map((c) => (
                <span key={c.categoryName} className="tag" style={{ marginBottom: 4, display: "inline-block" }}>
                  {c.categoryName} {c.total.toLocaleString()}
                </span>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default Statistics;
