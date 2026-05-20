import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { searchUsers, searchPosts, searchAll } from "../controllers/searchController.js";

const router = express.Router();

// كل مسارات البحث تحتاج تسجيل دخول
router.use(protect);

// بحث عن مستخدمين
router.get("/users", searchUsers);

// بحث عن منشورات
router.get("/posts", searchPosts);

// بحث شامل (مستخدمين + منشورات)
router.get("/all", searchAll);

export default router;