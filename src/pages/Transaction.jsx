import { useCallback, useEffect, useState } from "react";
import { API_BASE, apiFetch, requireLogin } from "../api/client";
import Nav from "../components/Nav";
import "./pages.css";

function currentYearMonth() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

const emptyForm = {
  amount: "",
  type: "EXPENSE",
  transactionDate: new Date().toISOString().slice(0, 10),
  categoryId: "",
  description: "",
};

function Transaction() {
  const [yearMonth, setYearMonth] = useState(currentYearMonth());
  const [typeFilter, setTypeFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [page, setPage] = useState(0);

  const [transactions, setTransactions] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [categories, setCategories] = useState([]);

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    requireLogin();
  }, []);

  const loadCategories = useCallback(async () => {
    const [income, expense] = await Promise.all([
      apiFetch("/api/categories?type=INCOME&size=100"),
      apiFetch("/api/categories?type=EXPENSE&size=100"),
    ]);
    if (!income || !expense) return;
    setCategories([...income.data, ...expense.data]);
  }, []);

  const loadTransactions = useCallback(async () => {
    const params = new URLSearchParams({ yearMonth, page: String(page) });
    if (typeFilter) params.set("type", typeFilter);
    if (categoryFilter) params.set("categoryName", categoryFilter);

    const body = await apiFetch(`/api/transactions?${params.toString()}`);
    if (!body) return;
    setTransactions(body.data);
    setPagination(body.meta?.pagination ?? null);
  }, [yearMonth, typeFilter, categoryFilter, page]);

  useEffect(() => {
    loadCategories().catch((err) => setError(err.message));
  }, [loadCategories]);

  useEffect(() => {
    loadTransactions().catch((err) => setError(err.message));
  }, [loadTransactions]);

  const categoryOptions = categories.filter((c) => c.type === form.type);
  const categoryNames = [...new Set(categories.map((c) => c.categoryName))];

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      if (editingId) {
        await apiFetch(`/api/transactions/${editingId}`, {
          method: "PUT",
          body: JSON.stringify({
            amount: Number(form.amount),
            transactionDate: form.transactionDate,
            categoryId: Number(form.categoryId),
            description: form.description,
          }),
        });
      } else {
        await apiFetch("/api/transactions", {
          method: "POST",
          body: JSON.stringify({
            amount: Number(form.amount),
            type: form.type,
            transactionDate: form.transactionDate,
            categoryId: Number(form.categoryId),
            description: form.description,
          }),
        });
      }
      resetForm();
      setPage(0);
      await loadTransactions();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEdit = (tx) => {
    setEditingId(tx.id);
    setForm({
      amount: String(tx.amount),
      type: tx.type,
      transactionDate: tx.transactionDate,
      categoryId: String(tx.categoryId),
      description: tx.description ?? "",
    });
  };

  const handleDelete = async (id) => {
    setError("");
    try {
      await apiFetch(`/api/transactions/${id}`, { method: "DELETE" });
      if (editingId === id) resetForm();
      await loadTransactions();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleExport = async () => {
    setError("");
    try {
      const params = new URLSearchParams({ yearMonth });
      if (typeFilter) params.set("type", typeFilter);
      if (categoryFilter) params.set("categoryName", categoryFilter);

      const token = localStorage.getItem("accessToken");
      const res = await fetch(`${API_BASE}/api/transactions/export?${params.toString()}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.message || "CSV 내보내기 실패");
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "transactions.csv";
      link.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="page-wrap">
      <Nav />
      <div className="page-header-row">
        <h1>거래 내역</h1>
        <button
          type="button"
          className="icon-btn"
          onClick={handleExport}
          title="CSV 내보내기"
          aria-label="CSV 내보내기"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M5 3h11l5 5v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"
              fill="#ffffff"
            />
            <rect x="7" y="4" width="8" height="5" fill="var(--color-primary)" />
            <rect x="7" y="14" width="10" height="6" fill="var(--color-primary)" />
          </svg>
        </button>
      </div>

      <div className="row">
        <input
          className="field"
          type="month"
          value={yearMonth}
          onChange={(e) => {
            setYearMonth(e.target.value);
            setPage(0);
          }}
        />
        <select
          className="field"
          value={typeFilter}
          onChange={(e) => {
            setTypeFilter(e.target.value);
            setPage(0);
          }}
        >
          <option value="">전체</option>
          <option value="INCOME">수입</option>
          <option value="EXPENSE">지출</option>
        </select>
        <select
          className="field"
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value);
            setPage(0);
          }}
        >
          <option value="">전체 카테고리</option>
          {categoryNames.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </div>

      {error && <p className="error-text">{error}</p>}

      {transactions.length === 0 ? (
        <p className="note">이번 달 거래 내역이 없습니다.</p>
      ) : (
        transactions.map((tx) => {
          const category = categories.find((c) => c.id === tx.categoryId);
          return (
            <div className="list-item" key={tx.id}>
              <span>
                <span className="tag">
                  {category?.emoji ?? "🏷️"} {tx.categoryName}
                </span>
                {tx.transactionDate}
                {tx.description ? ` · ${tx.description}` : ""}
              </span>
              <span className="actions">
                <span
                  className={
                    tx.type === "INCOME" ? "amount income" : "amount expense"
                  }
                >
                  {tx.type === "INCOME" ? "+" : "-"}
                  {tx.amount.toLocaleString()}
                </span>
                <button
                  type="button"
                  className="btn small"
                  onClick={() => handleEdit(tx)}
                >
                  수정
                </button>
                <button
                  type="button"
                  className="btn small"
                  onClick={() => handleDelete(tx.id)}
                >
                  삭제
                </button>
              </span>
            </div>
          );
        })
      )}

      {pagination && pagination.totalItems > 0 && (
        <div className="box">
          <button
            type="button"
            className="btn inline"
            disabled={!pagination.hasPrev}
            onClick={() => setPage((p) => p - 1)}
          >
            ◀
          </button>
          {pagination.page + 1} / {pagination.totalPages}
          <button
            type="button"
            className="btn inline"
            disabled={!pagination.hasNext}
            onClick={() => setPage((p) => p + 1)}
          >
            ▶
          </button>
        </div>
      )}

      <span className="label">{editingId ? "거래 수정" : "새 거래 등록"}</span>
      <form onSubmit={handleSubmit}>
        <div className="row">
          <input
            className="field"
            type="number"
            min="1"
            placeholder="금액"
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
            required
          />
          <select
            className="field"
            value={form.type}
            disabled={!!editingId}
            onChange={(e) =>
              setForm({ ...form, type: e.target.value, categoryId: "" })
            }
          >
            <option value="EXPENSE">지출</option>
            <option value="INCOME">수입</option>
          </select>
        </div>
        <div className="row">
          <input
            className="field"
            type="date"
            value={form.transactionDate}
            onChange={(e) =>
              setForm({ ...form, transactionDate: e.target.value })
            }
            required
          />
          <select
            className="field"
            value={form.categoryId}
            onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
            required
          >
            <option value="" disabled>
              카테고리 선택
            </option>
            {categoryOptions.map((c) => (
              <option key={c.id} value={c.id}>
                {c.emoji} {c.categoryName}
              </option>
            ))}
          </select>
        </div>
        <input
          className="field"
          type="text"
          placeholder="설명 (선택)"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />
        <div className="row">
          <button type="submit" className="btn primary">
            {editingId ? "수정 저장" : "저장"}
          </button>
          {editingId && (
            <button type="button" className="btn" onClick={resetForm}>
              취소
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

export default Transaction;
