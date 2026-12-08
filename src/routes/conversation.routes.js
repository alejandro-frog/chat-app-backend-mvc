import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { postConversation, getConversations, getMessages, postMessage } from "../controllers/conversation.controller.js";

const router = Router();

router.use(authMiddleware);
router.get("/", getConversations);
router.post("/", postConversation);
router.get("/:id/messages", getMessages);
router.post("/:id/messages", postMessage);

export default router;
