import express from "express";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/test", (req, res) => {
  res.json({
    message: "API works",
    timestamp: new Date().toISOString(),
  });
});

// Protected test route
router.get("/test/protected", protect, (req, res) => {
  res.json({
    message: "Protected route accessed",
    user: {
      id: req.userId,
      username: req.user.username,
      role: req.user.role,
    },
  });
});

// Admin only test route
router.get("/test/admin", protect, authorize("admin"), (req, res) => {
  res.json({
    message: "Admin route accessed",
    user: req.user,
  });
});

export default router;