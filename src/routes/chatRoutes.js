import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  startConversation,
  getMyConversations,
  getMessages,
  sendMessage,
} from "../controllers/chatController.js";
import { uploadPostImages } from "../utils/uploadPostImages.js";

const router = express.Router();

// كل مسارات الشات تحتاج تسجيل دخول
router.use(protect);

// بدء محادثة جديدة
router.post("/start/:userId", startConversation);

// جلب كل محادثاتي
router.get("/conversations", getMyConversations);

// جلب رسائل محادثة
router.get("/messages/:conversationId", getMessages);

// إرسال رسالة (HTTP - للصور)
router.post("/messages/:conversationId", uploadPostImages, sendMessage);

export default router;