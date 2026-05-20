// src/routes/savedPostRoutes.js
import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  savePost,
  unsavePost,
  getSavedPosts,
  isPostSaved
} from "../controllers/savedPostController.js";

const router = express.Router();

// كل المسارات تحتاج تسجيل دخول
router.use(protect);

router.post("/:postId/save", savePost);
router.delete("/:postId/save", unsavePost);
router.get("/", getSavedPosts);
router.get("/:postId/check", isPostSaved);

export default router;