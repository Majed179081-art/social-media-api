import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  getMyNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
} from "../controllers/notificationController.js";

const router = express.Router();

// كل مسارات الإشعارات تحتاج تسجيل دخول
router.use(protect);

// جلب إشعاراتي
router.get("/", getMyNotifications);

// تحديد إشعار كمقروء
router.put("/:id/read", markAsRead);

// تحديد كل الإشعارات كمقروءة
router.put("/read-all", markAllAsRead);

// حذف إشعار
router.delete("/:id", deleteNotification);

export default router;