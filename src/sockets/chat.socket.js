import { verifyToken } from "../utils/jwt.js";
import { uuidSchema } from "../validators/schemas.js";
import { prisma } from "../config/prisma.js";
import { createMessage, conversationRecipients } from "../services/message.service.js";

export function configureChatSocket(io) {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (typeof token !== "string") throw new Error("Token requerido");
      const payload = verifyToken(token);
      const userId = uuidSchema.parse(payload.sub);
      const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true } });
      if (!user) throw new Error("Usuario inexistente");
      socket.data.userId = userId;
      socket.data.tokenExpiresAt = payload.exp * 1000;
      next();
    } catch {
      next(new Error("No autorizado"));
    }
  });

  io.on("connection", (socket) => {
    const timer = setTimeout(() => socket.disconnect(true), Math.max(0, socket.data.tokenExpiresAt - Date.now()));
    socket.join(`user:${socket.data.userId}`);
    socket.on("disconnect", () => clearTimeout(timer));
    socket.on("message:send", async (data, callback) => {
      const reply = typeof callback === "function" ? callback : () => {};
      if (Date.now() >= socket.data.tokenExpiresAt) {
        socket.disconnect(true);
        return reply({ ok: false, error: "Token expirado" });
      }
      try {
        const message = await createMessage(socket.data.userId, data);
        try { io.to(await conversationRecipients(message.conversationId)).emit("message:new", message); }
        catch (error) { console.error("Falló la emisión", error); }
        reply({ ok: true, message });
      } catch {
        reply({ ok: false, error: "No se pudo enviar el mensaje" });
      }
    });
  });
}

export async function broadcastMessage(io, message) {
  io.to(await conversationRecipients(message.conversationId)).emit("message:new", message);
}
