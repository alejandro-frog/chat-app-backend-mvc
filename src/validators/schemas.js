import { z } from "zod";

export const uuidSchema = z.uuid();
const emailSchema = z.string().trim().toLowerCase().pipe(z.email());
export const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: emailSchema,
  password: z.string().min(8).refine((value) => Buffer.byteLength(value, "utf8") <= 72, "La contraseña no puede superar 72 bytes"),
});
export const loginSchema = z.object({ email: emailSchema, password: z.string().min(1) });
export const conversationSchema = z.object({
  title: z.string().trim().min(1).max(100).optional(),
  memberIds: z.array(uuidSchema).default([]),
});
export const messageSchema = z.object({
  conversationId: uuidSchema,
  content: z.string().trim().min(1).max(4000),
});
export const paginationSchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(30),
  before: uuidSchema.optional(),
});
export const userListSchema = z.object({ limit: z.coerce.number().int().min(1).max(100).default(20) });
