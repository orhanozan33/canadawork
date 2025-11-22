import { Prisma, Role } from "@prisma/client";
import { prisma } from "../../core/prisma";

export const SUPPORT_DEPARTMENTS = ["REKLAM", "YONETIM", "KATEGORI_TALEBI", "SIKAYET"] as const;
export type SupportDepartment = (typeof SUPPORT_DEPARTMENTS)[number];

const SUPPORT_TEMPLATE_PREFIX = "support";
const SUPPORT_USER_TEMPLATE_PREFIX = "support:user";

const DEPARTMENT_ALIASES: Record<string, SupportDepartment> = {
  reklam: "REKLAM",
  yönetim: "YONETIM",
  yonetim: "YONETIM",
  "kategori talebi": "KATEGORI_TALEBI",
  kategoritalebi: "KATEGORI_TALEBI",
  kategori: "KATEGORI_TALEBI",
  talep: "KATEGORI_TALEBI",
  şikayet: "SIKAYET",
  sikayet: "SIKAYET",
};

const EMPTY_COUNTS = SUPPORT_DEPARTMENTS.reduce(
  (acc, department) => {
    acc[department] = 0;
    return acc;
  },
  {} as Record<SupportDepartment, number>,
);

type SubmitSupportMessageInput = {
  department: string;
  message: string;
  attachment?: string | null;
  attachmentName?: string | null;
  attachmentType?: string | null;
};

type SupportMessagePayload = {
  department: SupportDepartment;
  message: string;
  attachment: string | null;
  attachmentName: string | null;
  attachmentType: string | null;
  from: {
    id: string;
    name: string;
    email: string;
  };
  createdAt: string;
};

type SupportMessageReplyRecord = {
  id: string;
  message: string;
  attachment: string | null;
  attachmentName: string | null;
  attachmentType: string | null;
  createdAt: Date;
  from: {
    id: string;
    name: string;
    email: string;
  };
};

export type SupportMessageRecord = {
  id: string;
  department: SupportDepartment;
  message: string;
  attachment: string | null;
  attachmentName: string | null;
  attachmentType: string | null;
  status: string;
  createdAt: Date;
  from: {
    id: string;
    name: string;
    email: string;
  };
  replies: SupportMessageReplyRecord[];
};

function normalizeDepartment(value: string): SupportDepartment {
  const normalized = value.trim().toLowerCase("tr-TR");
  const mapped = DEPARTMENT_ALIASES[normalized];
  if (mapped) {
    return mapped;
  }
  const upper = value
    .trim()
    .replace(/\s+/g, "_")
    .replace(/ş/g, "S")
    .replace(/ç/g, "C")
    .replace(/ğ/g, "G")
    .replace(/ı/g, "I")
    .replace(/ö/g, "O")
    .replace(/ü/g, "U")
    .toUpperCase();
  if ((SUPPORT_DEPARTMENTS as readonly string[]).includes(upper)) {
    return upper as SupportDepartment;
  }
  throw new Error("Geçersiz departman seçimi");
}

function parseDepartmentFromTemplate(template: string): SupportDepartment | null {
  if (!template.startsWith(`${SUPPORT_TEMPLATE_PREFIX}:`)) {
    return null;
  }
  const [, raw] = template.split(":");
  if (!raw) {
    return null;
  }
  try {
    return normalizeDepartment(raw);
  } catch {
    return null;
  }
}

function sanitizeMessage(value: string): string {
  const trimmed = value?.toString().trim();
  if (!trimmed) {
    throw new Error("Mesaj içeriği boş olamaz");
  }
  if (trimmed.length > 2000) {
    throw new Error("Mesaj içeriği 2000 karakterden uzun olamaz");
  }
  return trimmed;
}

function sanitizeAttachment(data: string | null | undefined) {
  if (!data) {
    return null;
  }
  const trimmed = data.trim();
  if (!trimmed) {
    return null;
  }
  if (trimmed.length > 6_000_000) {
    throw new Error("Eklenen dosya 5 MB sınırını aşıyor");
  }
  return trimmed;
}

function sanitizeAttachmentName(value: string | null | undefined) {
  if (!value) {
    return null;
  }
  return value.slice(0, 140);
}

function sanitizeAttachmentType(value: string | null | undefined) {
  if (!value) {
    return null;
  }
  return value.slice(0, 80);
}

type ReplySupportMessageInput = {
  message: string;
  attachment?: string | null;
  attachmentName?: string | null;
  attachmentType?: string | null;
};

export async function submitSupportMessage(userId: string, input: SubmitSupportMessageInput) {
  const department = normalizeDepartment(input.department);
  const message = sanitizeMessage(input.message);
  const attachment = sanitizeAttachment(input.attachment);
  const attachmentName = sanitizeAttachmentName(input.attachmentName);
  const attachmentType = sanitizeAttachmentType(input.attachmentType);

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      email: true,
      profile: {
        select: {
          firstName: true,
          lastName: true,
        },
      },
    },
  });

  const fullName = [user?.profile?.firstName, user?.profile?.lastName]
    .filter(Boolean)
    .join(" ")
    .trim();
  const fromName = fullName || user?.email || "Bilinmeyen Kullanıcı";
  const fromEmail = user?.email ?? "";

  const payload: SupportMessagePayload = {
    department,
    message,
    attachment,
    attachmentName,
    attachmentType,
    from: {
      id: userId,
      name: fromName,
      email: fromEmail,
    },
    createdAt: new Date().toISOString(),
  };

  await prisma.notification.create({
    data: {
      userId,
      channel: "IN_APP",
      template: `${SUPPORT_USER_TEMPLATE_PREFIX}:${department}`,
      payload,
      status: "SENT",
      sentAt: new Date(),
    },
  });

  const adminRecipients = await prisma.user.findMany({
    where: { role: { in: [Role.ADMIN, Role.SUPER_ADMIN] } },
    select: { id: true },
  });

  await Promise.all(
    adminRecipients.map((admin) =>
      prisma.notification.create({
        data: {
          userId: admin.id,
          channel: "IN_APP",
          template: `${SUPPORT_TEMPLATE_PREFIX}:${department}`,
          payload,
          status: "NEW",
        },
      }),
    ),
  );

  return payload;
}

export async function listSupportMessages(department?: string) {
  const normalizedDepartment = department ? normalizeDepartment(department) : null;

  const baseWhere: Prisma.NotificationWhereInput = {
    template: { startsWith: `${SUPPORT_TEMPLATE_PREFIX}:` },
    NOT: { template: { startsWith: `${SUPPORT_USER_TEMPLATE_PREFIX}:` } },
  };

  const allNotifications = await prisma.notification.findMany({
    where: baseWhere,
    orderBy: { createdAt: "desc" },
  });

  const filteredNotifications = normalizedDepartment
    ? await prisma.notification.findMany({
        where: {
          ...baseWhere,
          template: `${SUPPORT_TEMPLATE_PREFIX}:${normalizedDepartment}`,
        },
        orderBy: { createdAt: "desc" },
      })
    : allNotifications;

  const totalCounts = { ...EMPTY_COUNTS };
  const unreadCounts = { ...EMPTY_COUNTS };

  allNotifications.forEach((notification) => {
    const departmentFromTemplate = parseDepartmentFromTemplate(notification.template);
    if (!departmentFromTemplate) {
      return;
    }
    totalCounts[departmentFromTemplate] += 1;
    if (notification.status?.toUpperCase() !== "READ") {
      unreadCounts[departmentFromTemplate] += 1;
    }
  });

  const messages: SupportMessageRecord[] = filteredNotifications
    .map((notification) => {
      const departmentFromTemplate = parseDepartmentFromTemplate(notification.template);
      if (!departmentFromTemplate) {
        return null;
      }
      const payload = notification.payload as Record<string, unknown>;
      const from = payload.from as Record<string, unknown> | undefined;

      return {
        id: notification.id,
        department: departmentFromTemplate,
        message: typeof payload.message === "string" ? payload.message : "",
        attachment: typeof payload.attachment === "string" ? payload.attachment : null,
        attachmentName: typeof payload.attachmentName === "string" ? payload.attachmentName : null,
        attachmentType: typeof payload.attachmentType === "string" ? payload.attachmentType : null,
        status: notification.status,
        createdAt: notification.createdAt,
        from: {
          id: typeof from?.id === "string" ? from.id : "",
          name: typeof from?.name === "string" ? from.name : "Bilinmeyen Kullanıcı",
          email: typeof from?.email === "string" ? from.email : "",
        },
        replies: [],
      } satisfies SupportMessageRecord;
    })
    .filter((item): item is SupportMessageRecord => item !== null);

  if (messages.length) {
    const messageIds = messages.map((item) => item.id);
    const replyNotifications = await prisma.notification.findMany({
      where: {
        template: { startsWith: `${SUPPORT_USER_TEMPLATE_PREFIX}:` },
        OR: messageIds.map((messageId) => ({
          payload: {
            path: ["replyTo", "id"],
            equals: messageId,
          },
        })),
      },
      orderBy: { createdAt: "asc" },
    });

    const replyMap = new Map<string, SupportMessageReplyRecord[]>();
    replyNotifications.forEach((notification) => {
      const payload = notification.payload as Record<string, unknown>;
      const replyTo = payload.replyTo as Record<string, unknown> | undefined;
      const targetId = typeof replyTo?.id === "string" ? replyTo.id : null;
      if (!targetId) {
        return;
      }

      const author = payload.from as Record<string, unknown> | undefined;
      const record: SupportMessageReplyRecord = {
        id: notification.id,
        message: typeof payload.message === "string" ? payload.message : "",
        attachment: typeof payload.attachment === "string" ? payload.attachment : null,
        attachmentName: typeof payload.attachmentName === "string" ? payload.attachmentName : null,
        attachmentType: typeof payload.attachmentType === "string" ? payload.attachmentType : null,
        createdAt: notification.createdAt,
        from: {
          id: typeof author?.id === "string" ? author.id : "",
          name: typeof author?.name === "string" ? author.name : "Destek Ekibi",
          email: typeof author?.email === "string" ? author.email : "",
        },
      };

      if (!replyMap.has(targetId)) {
        replyMap.set(targetId, []);
      }
      replyMap.get(targetId)!.push(record);
    });

    messages.forEach((message) => {
      if (replyMap.has(message.id)) {
        message.replies = replyMap.get(message.id)!;
      }
    });
  }

  return {
    messages,
    counts: {
      total: totalCounts,
      unread: unreadCounts,
    },
  };
}

export async function markSupportMessageRead(id: string) {
  await prisma.notification.update({
    where: { id },
    data: { status: "READ" },
  });
}

export async function sendSupportMessageToUser(adminId: string, targetUserId: string, input: SubmitSupportMessageInput) {
  const department = normalizeDepartment(input.department);
  const message = sanitizeMessage(input.message);
  const attachment = sanitizeAttachment(input.attachment);
  const attachmentName = sanitizeAttachmentName(input.attachmentName);
  const attachmentType = sanitizeAttachmentType(input.attachmentType);

  // Admin bilgilerini al
  const admin = await prisma.user.findUnique({
    where: { id: adminId },
    select: {
      email: true,
      profile: {
        select: {
          firstName: true,
          lastName: true,
        },
      },
    },
  });

  const adminFullName = [admin?.profile?.firstName, admin?.profile?.lastName]
    .filter(Boolean)
    .join(" ")
    .trim();
  const fromName = adminFullName || admin?.email || "Sistem Yöneticisi";
  const fromEmail = admin?.email ?? "";

  // Kullanıcı bilgilerini al
  const targetUser = await prisma.user.findUnique({
    where: { id: targetUserId },
    select: {
      id: true,
      email: true,
    },
  });

  if (!targetUser) {
    throw new Error("Kullanıcı bulunamadı");
  }

  const payload: SupportMessagePayload = {
    department,
    message,
    attachment,
    attachmentName,
    attachmentType,
    from: {
      id: adminId,
      name: fromName,
      email: fromEmail,
    },
    createdAt: new Date().toISOString(),
  };

  // Kullanıcıya bildirim oluştur
  await prisma.notification.create({
    data: {
      userId: targetUserId,
      channel: "IN_APP",
      template: `${SUPPORT_USER_TEMPLATE_PREFIX}:${department}`,
      payload,
      status: "NEW",
    },
  });

  return payload;
}

export async function replySupportMessage(adminId: string, notificationId: string, input: ReplySupportMessageInput) {
  const notification = await prisma.notification.findUnique({
    where: { id: notificationId },
  });

  if (!notification) {
    throw new Error("Mesaj bulunamadı");
  }

  const payload = (notification.payload ?? {}) as Record<string, unknown>;
  const from = payload.from as Record<string, unknown> | undefined;
  const originalUserId = typeof from?.id === "string" ? from.id : null;

  if (!originalUserId) {
    throw new Error("Mesaj sahibi bulunamadı");
  }

  let department: SupportDepartment | null = null;
  if (typeof payload.department === "string") {
    try {
      department = normalizeDepartment(payload.department);
    } catch {
      department = null;
    }
  }
  if (!department) {
    const derived = parseDepartmentFromTemplate(notification.template);
    if (!derived) {
      throw new Error("Departman bilgisi bulunamadı");
    }
    department = derived;
  }

  const message = sanitizeMessage(input.message);
  const attachment = sanitizeAttachment(input.attachment ?? null);
  const attachmentName = sanitizeAttachmentName(input.attachmentName ?? null);
  const attachmentType = sanitizeAttachmentType(input.attachmentType ?? null);

  const admin = await prisma.user.findUnique({
    where: { id: adminId },
    select: {
      email: true,
      profile: {
        select: {
          firstName: true,
          lastName: true,
        },
      },
    },
  });

  const adminFullName = [admin?.profile?.firstName, admin?.profile?.lastName]
    .filter(Boolean)
    .join(" ")
    .trim();
  const replyAuthorName = adminFullName || admin?.email || "Destek Ekibi";
  const replyAuthorEmail = admin?.email ?? "";

  const replyPayload = {
    department,
    message,
    attachment,
    attachmentName,
    attachmentType,
    from: {
      id: adminId,
      name: replyAuthorName,
      email: replyAuthorEmail,
    },
    replyTo: {
      id: notification.id,
      createdAt: notification.createdAt.toISOString(),
      message: typeof payload.message === "string" ? payload.message : "",
    },
    createdAt: new Date().toISOString(),
  };

  const replyNotification = await prisma.notification.create({
    data: {
      userId: originalUserId,
      channel: "IN_APP",
      template: `${SUPPORT_USER_TEMPLATE_PREFIX}:${department}:REPLY`,
      payload: replyPayload,
      status: "NEW",
      sentAt: new Date(),
    },
  });

  await prisma.notification.update({
    where: { id: notification.id },
    data: { status: "RESPONDED" },
  });

  return {
    id: replyNotification.id,
    ...replyPayload,
  };
}
