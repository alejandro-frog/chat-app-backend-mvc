import { createConversation, listConversations } from "../services/conversation.service.js";
import { createMessage, listMessages } from "../services/message.service.js";
import { conversationSchema } from "../validators/schemas.js";
import { broadcastMessage } from "../sockets/chat.socket.js";

export async function postConversation(req, res) {
  const data = conversationSchema.parse(req.body);
  const conversation = await createConversation(req.userId, data);
  return res.status(201).json({ conversation });
}
export async function getConversations(req, res) {
  return res.json({ conversations: await listConversations(req.userId) });
}
export async function getMessages(req, res) {
  return res.json(await listMessages(req.userId, req.params.id, req.query));
}
export async function postMessage(req, res) {
  const message = await createMessage(req.userId, { ...req.body, conversationId: req.params.id });
  const io = req.app.get("io");
  if (io) await broadcastMessage(io, message);
  return res.status(201).json({ message });
}
