// src/routes/adminRoutes.js
import express from "express";
import { protect, authorize } from "../middleware/authMiddleware.js";
import {
  getPendingReports,
  handleReport,
  getHiddenPosts,
  unhidePost,
   getHiddenComments,
  getAdminStats
} from "../controllers/adminController.js";
import { getAllUsers } from "../controllers/adminController.js";
const router = express.Router();

// 🔥 الترتيب مهم: الأول protect بعدين authorize
router.use(protect);
router.use(authorize("admin"));  // ← لازم تكون "admin"

router.get("/stats", getAdminStats);
router.get("/reports/pending", getPendingReports);
router.put("/reports/:reportId", handleReport);
router.get("/posts/hidden", getHiddenPosts);
router.put("/posts/:postId/unhide", unhidePost);
// جلب التعليقات المخفية
router.get("/comments/hidden", getHiddenComments);

router.get("/users", getAllUsers);
// إعادة ظهور تعليق مخفي
router.put("/comments/:commentId/unhide", async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.commentId);
    if (!comment) {
      return res.status(404).json({ message: "التعليق مش موجود" });
    }
    
    comment.isHidden = false;
    await comment.save();
    
    res.json({ success: true, message: "التعليق ظهر تاني" });
  } catch (error) {
    res.status(500).json({ message: "فشل إعادة ظهور التعليق" });
  }
});
export default router;