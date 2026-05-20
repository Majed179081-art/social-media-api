import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { reportContent, getMyReports } from "../controllers/reportController.js";

const router = express.Router();

router.use(protect);

// ✅ : بلاغ عن أي محتوى (منشور أو تعليق)
router.post("/", reportContent);
router.get("/my-reports", getMyReports);

export default router;