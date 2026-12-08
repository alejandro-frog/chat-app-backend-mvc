import { prisma } from "../config/prisma.js";
import { requireMembership } from "./conversation.service.js";
import { messageSchema, paginationSchema, uuidSchema } from "../validators/schemas.js";
import { HttpError } from "../utils/http-error.js";

const messageInclude = { sender: { select: { id: true, name: true, email: true } } };

export async function createMessage(userId, input) {
  const data = messageSchema.parse(input);
  await requireMembership(userId, data.conversationId);
  return prisma.message.create({ data: { ...data, senderId: userId }, include: messageInclude });
}

export async function listMessages(userId, conversationId, query = {}) {
  const id = uuidSchema.parse(conversationId);
  const { limit, before } = paginationSchema.parse(query);
  await requireMembership(userId, id);
  let cursor;
  if (before) {
    cursor = await prisma.message.findFirst({ where: { id: before, conversationId: id }, select: { id: true, createdAt: true } });
    if (!cursor) throw new HttpError(400, "El cursor no pertenece a esta conversación");
  }
  const rows = await prisma.message.findMany({
    where: { conversationId: id, ...(cursor ? { OR: [{ createdAt: { lt: cursor.createdAt } }, { createdAt: cursor.createdAt, id: { lt: cursor.id } }] } : {}) },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }], take: limit + 1, include: messageInclude,
  });
  const hasMore = rows.length > limit;
  const page = rows.slice(0, limit).reverse();
  return { messages: page, nextCursor: hasMore ? page[0]?.id ?? null : null };
}

export async function conversationRecipients(conversationId) {
  const rows = await prisma.conversationMember.findMany({ where: { conversationId }, select: { userId: true } });
  return rows.map(({ userId }) => `user:${userId}`);
}
