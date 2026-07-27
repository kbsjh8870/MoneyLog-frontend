import { useCallback, useEffect, useState } from "react";
import { apiFetch, requireLogin } from "../api/client";
import Nav from "../components/Nav";
import "./pages.css";

const emptyForm = { categoryName: "", emoji: "" };

function Category() {
  const [type, setType] = useState("EXPENSE");
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    requireLogin();
  }, []);

  const loadCategories = useCallback(async () => {
    const body = await apiFetch(`/api/categories?type=${type}&size=100`);
    if (!body) return;
    setCategories(body.data);
  }, [type]);

  useEffect(() => {
    loadCategories().catch((err) => setError(err.message));
  }, [loadCategories]);

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleTypeChange = (nextType) => {
    setType(nextType);
    resetForm();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const payload = {
      categoryName: form.categoryName,
      emoji: form.emoji,
      type,
    };

    try {
      if (editingId) {
        await apiFetch(`/api/categories/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      } else {
        await apiFetch("/api/categories", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }
      resetForm();
      await loadCategories();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEdit = (category) => {
    setEditingId(category.id);
    setForm({ categoryName: category.categoryName, emoji: category.emoji ?? "" });
  };

  const handleDelete = async (id) => {
    setError("");
    try {
      await apiFetch(`/api/categories/${id}`, { method: "DELETE" });
      if (editingId === id) resetForm();
      await loadCategories();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="page-wrap">
      <Nav />
      <h1>카테고리 관리</h1>

      <div className="segmented">
        <button
          type="button"
          className={type === "EXPENSE" ? "segmented-btn active" : "segmented-btn"}
          onClick={() => handleTypeChange("EXPENSE")}
        >
          지출 카테고리
        </button>
        <button
          type="button"
          className={type === "INCOME" ? "segmented-btn active" : "segmented-btn"}
          onClick={() => handleTypeChange("INCOME")}
        >
          수입 카테고리
        </button>
      </div>

      {error && <p className="error-text">{error}</p>}

      {categories.length === 0 ? (
        <p className="note">등록된 카테고리가 없습니다.</p>
      ) : (
        categories.map((c) => (
          <div className="list-item" key={c.id}>
            <span>
              <span className="tag">
                {c.emoji ?? "🏷️"} {c.categoryName}
              </span>
            </span>
            <span className="actions">
              <button type="button" className="btn small" onClick={() => handleEdit(c)}>
                수정
              </button>
              <button type="button" className="btn small" onClick={() => handleDelete(c.id)}>
                삭제
              </button>
            </span>
          </div>
        ))
      )}

      <span className="label">{editingId ? "카테고리 수정" : "카테고리 추가"}</span>
      <form onSubmit={handleSubmit}>
        <div className="row">
          <input
            className="field"
            type="text"
            placeholder="이름"
            value={form.categoryName}
            onChange={(e) => setForm({ ...form, categoryName: e.target.value })}
            required
          />
          <input
            className="field"
            type="text"
            placeholder="이모지 (선택)"
            value={form.emoji}
            onChange={(e) => setForm({ ...form, emoji: e.target.value })}
            maxLength={10}
          />
        </div>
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

export default Category;
