import { prisma } from "../../core/prisma";

const DEFAULT_BOARD_TITLE = "Yönetim Kanban Panosu";

export async function getKanbanBoard() {
  const board = await ensureBoard();
  return board;
}

export async function createColumn(title: string) {
  const board = await ensureBoard();
  const position = await prisma.kanbanColumn.count({ where: { boardId: board.id } });
  await prisma.kanbanColumn.create({
    data: {
      boardId: board.id,
      title: title.trim() || "Yeni Kolon",
      position,
    },
  });
  return ensureBoard();
}

export async function updateColumn(id: string, title: string) {
  await prisma.kanbanColumn.update({
    where: { id },
    data: {
      title: title.trim() || "Kolon",
    },
  });
  return ensureBoard();
}

export async function moveColumn(id: string, targetIndex: number) {
  const column = await prisma.kanbanColumn.findUnique({
    where: { id },
    select: { boardId: true },
  });
  if (!column) {
    throw new Error("Column not found");
  }
  const columns = await prisma.kanbanColumn.findMany({
    where: { boardId: column.boardId },
    orderBy: { position: "asc" },
    select: { id: true },
  });
  const currentIndex = columns.findIndex((item) => item.id === id);
  if (currentIndex === -1) {
    throw new Error("Column not in board");
  }

  const clampedTarget = Math.max(0, Math.min(targetIndex, columns.length - 1));
  if (currentIndex === clampedTarget) {
    return ensureBoard();
  }

  const updatedOrder = [...columns];
  const [moved] = updatedOrder.splice(currentIndex, 1);
  updatedOrder.splice(clampedTarget, 0, moved);

  await prisma.$transaction(
    updatedOrder.map((item, index) =>
      prisma.kanbanColumn.update({
        where: { id: item.id },
        data: { position: index },
      }),
    ),
  );
  return ensureBoard();
}

export async function deleteColumn(id: string) {
  const column = await prisma.kanbanColumn.findUnique({
    where: { id },
    select: { boardId: true },
  });
  if (!column) {
    return ensureBoard();
  }

  await prisma.kanbanColumn.delete({ where: { id } });

  const remaining = await prisma.kanbanColumn.findMany({
    where: { boardId: column.boardId },
    orderBy: { position: "asc" },
    select: { id: true },
  });

  await prisma.$transaction(
    remaining.map((item, index) =>
      prisma.kanbanColumn.update({
        where: { id: item.id },
        data: { position: index },
      }),
    ),
  );

  return ensureBoard();
}

export async function createCard(columnId: string, title: string, description?: string | null) {
  const column = await prisma.kanbanColumn.findUnique({
    where: { id: columnId },
    select: { boardId: true },
  });
  if (!column) {
    throw new Error("Column not found");
  }

  const position = await prisma.kanbanCard.count({ where: { columnId } });
  await prisma.kanbanCard.create({
    data: {
      columnId,
      title: title.trim() || "Yeni Kart",
      description: description?.trim() || null,
      position,
    },
  });
  return ensureBoard();
}

export async function updateCard(id: string, updates: { title?: string; description?: string | null }) {
  const data: Record<string, unknown> = {};
  if (updates.title !== undefined) {
    data.title = updates.title.trim() || "Kart";
  }
  if (updates.description !== undefined) {
    const trimmed = updates.description?.toString().trim();
    data.description = trimmed && trimmed.length ? trimmed : null;
  }
  await prisma.kanbanCard.update({
    where: { id },
    data,
  });
  return ensureBoard();
}

export async function moveCard(id: string, targetColumnId: string, targetIndex: number) {
  const card = await prisma.kanbanCard.findUnique({
    where: { id },
    select: { columnId: true },
  });
  if (!card) {
    throw new Error("Card not found");
  }

  const targetColumn = await prisma.kanbanColumn.findUnique({
    where: { id: targetColumnId },
    select: { boardId: true },
  });
  if (!targetColumn) {
    throw new Error("Target column not found");
  }

  await prisma.$transaction(async (tx) => {
    // reindex source column if changing column
    if (card.columnId !== targetColumnId) {
      const sourceCards = await tx.kanbanCard.findMany({
        where: { columnId: card.columnId },
        orderBy: { position: "asc" },
        select: { id: true },
      });
      const filtered = sourceCards.filter((item) => item.id !== id);
      await Promise.all(
        filtered.map((item, index) =>
          tx.kanbanCard.update({
            where: { id: item.id },
            data: { position: index },
          }),
        ),
      );
    }

    const targetCards = await tx.kanbanCard.findMany({
      where: { columnId: targetColumnId },
      orderBy: { position: "asc" },
      select: { id: true },
    });
    const filteredTarget = targetCards.filter((item) => item.id !== id);
    const clampedTarget = Math.max(0, Math.min(targetIndex, filteredTarget.length));
    filteredTarget.splice(clampedTarget, 0, { id });

    await tx.kanbanCard.update({
      where: { id },
      data: {
        columnId: targetColumnId,
        position: clampedTarget,
      },
    });

    await Promise.all(
      filteredTarget.map((item, index) =>
        tx.kanbanCard.update({
          where: { id: item.id },
          data: { position: index },
        }),
      ),
    );
  });

  return ensureBoard();
}

export async function deleteCard(id: string) {
  const card = await prisma.kanbanCard.findUnique({
    where: { id },
    select: { columnId: true },
  });
  if (!card) {
    return ensureBoard();
  }

  await prisma.kanbanCard.delete({ where: { id } });

  const remaining = await prisma.kanbanCard.findMany({
    where: { columnId: card.columnId },
    orderBy: { position: "asc" },
    select: { id: true },
  });

  await prisma.$transaction(
    remaining.map((item, index) =>
      prisma.kanbanCard.update({
        where: { id: item.id },
        data: { position: index },
      }),
    ),
  );

  return ensureBoard();
}

async function ensureBoard() {
  let board = await prisma.kanbanBoard.findFirst({
    orderBy: { createdAt: "asc" },
    include: {
      columns: {
        orderBy: { position: "asc" },
        include: {
          cards: {
            orderBy: { position: "asc" },
          },
        },
      },
    },
  });

  if (!board) {
    board = await prisma.kanbanBoard.create({
      data: {
        title: DEFAULT_BOARD_TITLE,
      },
      include: {
        columns: {
          orderBy: { position: "asc" },
          include: { cards: { orderBy: { position: "asc" } } },
        },
      },
    });
  }

  return board;
}

