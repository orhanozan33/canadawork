import { useCallback, useEffect, useMemo, useState } from "react";
import "./AdminKanbanBoard.css";

type KanbanCard = {
  id: string;
  title: string;
  description: string | null;
  position: number;
  columnId: string;
};

type KanbanColumn = {
  id: string;
  title: string;
  position: number;
  cards: KanbanCard[];
};

type KanbanBoard = {
  id: string;
  title: string;
  columns: KanbanColumn[];
};

type Props = {
  token: string;
};

export function AdminKanbanBoard({ token }: Props) {
  const [board, setBoard] = useState<KanbanBoard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const headers = useMemo(
    () => ({
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    }),
    [token],
  );

  const fetchBoard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/v1/admin/kanban", { headers });
      if (!response.ok) {
        throw new Error("Kanban panosu alınamadı");
      }
      const data = (await response.json()) as { board: KanbanBoard };
      setBoard(sortBoard(data.board));
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Beklenmeyen bir hata oluştu");
    } finally {
      setLoading(false);
    }
  }, [headers]);

  useEffect(() => {
    if (!token) {
      return;
    }
    fetchBoard();
  }, [fetchBoard, token]);

  const callApi = useCallback(
    async (path: string, options?: RequestInit) => {
      setIsSaving(true);
      setError(null);
      try {
        const response = await fetch(`/api/v1/admin/kanban${path}`, {
          ...options,
          headers,
        });
        if (!response.ok) {
          const text = await response.text();
          throw new Error(text || "İşlem gerçekleştirilemedi");
        }
        const data = (await response.json()) as { board: KanbanBoard };
        setBoard(sortBoard(data.board));
      } catch (err) {
        console.error(err);
        setError(err instanceof Error ? err.message : "Beklenmeyen bir hata oluştu");
      } finally {
        setIsSaving(false);
      }
    },
    [headers],
  );

  const handleAddColumn = useCallback(() => {
    const title = window.prompt("Kolon başlığı");
    if (!title) return;
    void callApi("/columns", {
      method: "POST",
      body: JSON.stringify({ title }),
    });
  }, [callApi]);

  const handleRenameColumn = useCallback(
    (column: KanbanColumn) => {
      const title = window.prompt("Kolon başlığını düzenleyin", column.title);
      if (!title || title === column.title) return;
      void callApi(`/columns/${column.id}`, {
        method: "PATCH",
        body: JSON.stringify({ title }),
      });
    },
    [callApi],
  );

  const handleDeleteColumn = useCallback(
    (column: KanbanColumn) => {
      if (!window.confirm(`"${column.title}" kolonunu silmek istediğinize emin misiniz?`)) {
        return;
      }
      void callApi(`/columns/${column.id}`, { method: "DELETE" });
    },
    [callApi],
  );

  const handleMoveColumn = useCallback(
    (column: KanbanColumn, direction: -1 | 1) => {
      if (!board) return;
      const columns = [...board.columns];
      const currentIndex = columns.findIndex((item) => item.id === column.id);
      const targetIndex = currentIndex + direction;
      if (targetIndex < 0 || targetIndex >= columns.length) return;
      void callApi(`/columns/${column.id}/move`, {
        method: "POST",
        body: JSON.stringify({ targetIndex }),
      });
    },
    [board, callApi],
  );

  const handleAddCard = useCallback(
    (column: KanbanColumn) => {
      const title = window.prompt("Kart başlığı");
      if (!title) return;
      void callApi("/cards", {
        method: "POST",
        body: JSON.stringify({ columnId: column.id, title }),
      });
    },
    [callApi],
  );

  const handleEditCard = useCallback(
    (card: KanbanCard) => {
      const title = window.prompt("Kart başlığını düzenleyin", card.title);
      if (!title) return;
      const description = window.prompt("Kart açıklaması", card.description ?? "") ?? undefined;
      void callApi(`/cards/${card.id}`, {
        method: "PATCH",
        body: JSON.stringify({ title, description }),
      });
    },
    [callApi],
  );

  const handleDeleteCard = useCallback(
    (card: KanbanCard) => {
      if (!window.confirm(`"${card.title}" kartını silmek istediğinize emin misiniz?`)) {
        return;
      }
      void callApi(`/cards/${card.id}`, { method: "DELETE" });
    },
    [callApi],
  );

  const handleMoveCardWithinColumn = useCallback(
    (column: KanbanColumn, card: KanbanCard, direction: -1 | 1) => {
      const cards = column.cards;
      const currentIndex = cards.findIndex((item) => item.id === card.id);
      const targetIndex = currentIndex + direction;
      if (targetIndex < 0 || targetIndex >= cards.length) return;
      void callApi(`/cards/${card.id}/move`, {
        method: "POST",
        body: JSON.stringify({ columnId: column.id, targetIndex }),
      });
    },
    [callApi],
  );

  const handleMoveCardToNeighborColumn = useCallback(
    (column: KanbanColumn, card: KanbanCard, direction: -1 | 1) => {
      if (!board) return;
      const columns = board.columns;
      const columnIndex = columns.findIndex((item) => item.id === column.id);
      const targetColumn = columns[columnIndex + direction];
      if (!targetColumn) return;
      const targetIndex = targetColumn.cards.length;
      void callApi(`/cards/${card.id}/move`, {
        method: "POST",
        body: JSON.stringify({ columnId: targetColumn.id, targetIndex }),
      });
    },
    [board, callApi],
  );

  if (!token) {
    return <p className="admin-kanban__hint">Bu bölümü görüntülemek için giriş yapın.</p>;
  }

  if (loading) {
    return <p className="admin-kanban__hint">Kanban panosu yükleniyor...</p>;
  }

  if (error) {
    return (
      <div className="admin-kanban__error">
        <p>{error}</p>
        <button type="button" className="admin-button secondary" onClick={fetchBoard}>
          Tekrar dene
        </button>
      </div>
    );
  }

  if (!board) {
    return <p className="admin-kanban__hint">Pano bulunamadı.</p>;
  }

  return (
    <div className="admin-kanban">
      <div className="admin-kanban__actions">
        <button type="button" className="admin-button" onClick={handleAddColumn} disabled={isSaving}>
          Yeni Kolon
        </button>
        <button type="button" className="admin-button secondary" onClick={fetchBoard} disabled={isSaving}>
          Yenile
        </button>
      </div>

      <div className="admin-kanban__board">
        {board.columns.map((column) => (
          <section key={column.id} className="admin-kanban__column">
            <div className="admin-kanban__column-top">
              <h2>{column.title}</h2>
              <div className="admin-kanban__column-actions">
                <button type="button" onClick={() => handleMoveColumn(column, -1)} aria-label="Sola taşı">
                  ←
                </button>
                <button type="button" onClick={() => handleMoveColumn(column, 1)} aria-label="Sağa taşı">
                  →
                </button>
                <button type="button" onClick={() => handleRenameColumn(column)} aria-label="Kolonu düzenle">
                  Düzenle
                </button>
                <button type="button" onClick={() => handleDeleteColumn(column)} aria-label="Kolonu sil">
                  Sil
                </button>
              </div>
            </div>
            <div className="admin-kanban__cards">
              {column.cards.map((card) => (
                <article key={card.id} className="admin-kanban__card">
                  <header>
                    <strong>{card.title}</strong>
                  </header>
                  {card.description ? <p>{card.description}</p> : null}
                  <footer>
                    <div className="admin-kanban__card-move">
                      <button type="button" onClick={() => handleMoveCardWithinColumn(column, card, -1)}>
                        ↑
                      </button>
                      <button type="button" onClick={() => handleMoveCardWithinColumn(column, card, 1)}>
                        ↓
                      </button>
                      <button type="button" onClick={() => handleMoveCardToNeighborColumn(column, card, -1)}>
                        ←
                      </button>
                      <button type="button" onClick={() => handleMoveCardToNeighborColumn(column, card, 1)}>
                        →
                      </button>
                    </div>
                    <div className="admin-kanban__card-actions">
                      <button type="button" onClick={() => handleEditCard(card)}>
                        Düzenle
                      </button>
                      <button type="button" onClick={() => handleDeleteCard(card)}>
                        Sil
                      </button>
                    </div>
                  </footer>
                </article>
              ))}
            </div>
            <button
              type="button"
              className="admin-kanban__add-card"
              onClick={() => handleAddCard(column)}
              disabled={isSaving}
            >
              + Kart Ekle
            </button>
          </section>
        ))}
        {!board.columns.length ? (
          <div className="admin-kanban__empty">
            <p>Henüz kolon yok. Hemen bir kolon ekleyerek başlayın.</p>
            <button type="button" className="admin-button" onClick={handleAddColumn}>
              İlk kolonu ekle
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function sortBoard(board: KanbanBoard): KanbanBoard {
  return {
    ...board,
    columns: [...board.columns]
      .sort((a, b) => a.position - b.position)
      .map((column) => ({
        ...column,
        cards: [...column.cards].sort((a, b) => a.position - b.position),
      })),
  };
}

