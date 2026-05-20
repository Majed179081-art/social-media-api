// src/controllers/adminController.js
import Report from "../models/Report.js";
import Post from "../models/Post.js";
import Comment from "../models/Comment.js";
import User from "../models/User.js";

// جلب التقارير المعلقة
export const getPendingReports = async (req, res) => {
  try {
    const reports = await Report.find({ status: "pending" })
      .populate("post", "content images author createdAt")
      .populate("comment", "content images author createdAt")
      .populate("reporter", "username name email")
      .sort({ createdAt: -1 });
    
    res.json({ success: true, data: reports });
  } catch (error) {
    console.error("Get pending reports error:", error);
    res.status(500).json({ message: "Failed to fetch reports" });
  }
};
// معالجة التقرير
export const handleReport = async (req, res) => {
  try {
    const { reportId } = req.params;
    const { action } = req.body; // "hide", "delete", "dismiss"
    
    const report = await Report.findById(reportId);
    if (!report) {
      return res.status(404).json({ message: "Report not found" });
    }
    
    // معالجة الإبلاغ عن منشور
    if (report.post) {
      const post = await Post.findById(report.post);
      if (post) {
        switch (action) {
          case "hide":
            post.isHidden = true;
            post.hiddenBy = req.userId;
            post.hiddenAt = Date.now();
            await post.save();
            break;
          case "delete":
            await Post.findByIdAndDelete(report.post);
            break;
          case "dismiss":
            // ملوش تأثير على المنشور
            break;
        }
      }
    }
    
    // معالجة الإبلاغ عن تعليق ➕ جديد
    if (report.comment) {
      const comment = await Comment.findById(report.comment);
      if (comment) {
        switch (action) {
          case "hide":
            comment.isHidden = true;
            await comment.save();
            break;
          case "delete":
            // أنقص عدد التعليقات من البوست أولاً
            await Post.findByIdAndUpdate(comment.post, { $inc: { commentsCount: -1 } });
            await Comment.findByIdAndDelete(report.comment);
            break;
          case "dismiss":
            // ملوش تأثير على التعليق
            break;
        }
      }
    }
    
    // تحديث حالة التقرير
    if (action === "hide" || action === "delete") {
      report.status = "resolved";
      report.resolvedAt = Date.now();
    } else if (action === "dismiss") {
      report.status = "rejected";
      report.resolvedAt = Date.now();
    }
    
    await report.save();
    
    res.json({
      success: true,
      message: `Content ${action === "hide" ? "hidden" : action === "delete" ? "deleted" : "dismissed"} successfully`,
    });
    
  } catch (error) {
    console.error("Handle report error:", error);
    res.status(500).json({ message: "Failed to process report" });
  }
};


// جلب المنشورات المخفية
export const getHiddenPosts = async (req, res) => {
  try {
    const hiddenPosts = await Post.find({ isHidden: true })
      .populate("author", "username name email")
      .sort({ updatedAt: -1 });
    
    res.json({ success: true, data: hiddenPosts });
  } catch (error) {
    console.error("Get hidden posts error:", error);
    res.status(500).json({ success: false, message: "Failed to get hidden posts" });
  }
};

export const getHiddenComments = async (req, res) => {
  try {
    const hiddenComments = await Comment.find({ isHidden: true })
      .populate("author", "username name image")
      .populate("post", "content")
      .sort({ updatedAt: -1 });
    
    res.json({ success: true, data: hiddenComments });
  } catch (error) {
    console.error("Get hidden comments error:", error);
    res.status(500).json({ message: "Failed to get hidden comments" });
  }
};

// إعادة ظهور منشور مخفي
export const unhidePost = async (req, res) => {
  try {
    const { postId } = req.params;
    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ success: false, message: "Post not found" });
    }
    
    post.isHidden = false;
    post.hiddenBy = null;
    post.hiddenAt = null;
    await post.save();
    
    res.json({ success: true, message: "Post restored successfully" });
  } catch (error) {
    console.error("Unhide post error:", error);
    res.status(500).json({ success: false, message: "Failed to restore post" });
  }
};

// إحصائيات عامة
export const getAdminStats = async (req, res) => {
  try {
    console.log("📊 Getting admin stats...");
    console.log("📊 User:", req.user?.email);
    
    const totalPosts = await Post.countDocuments();
    const visiblePosts = await Post.countDocuments({ isHidden: false });
    const hiddenPosts = await Post.countDocuments({ isHidden: true });
    const pendingReports = await Report.countDocuments({ status: "pending" });
    const resolvedReports = await Report.countDocuments({ status: "resolved" });
    const totalUsers = await User.countDocuments();
    
    console.log("📊 Stats retrieved successfully");
    
    res.json({ 
      success: true, 
      data: {
        totalPosts,
        visiblePosts,
        hiddenPosts,
        pendingReports,
        resolvedReports,
        totalUsers
      }
    });
  } catch (error) {
    console.error("Get admin stats error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Failed to get stats",
      error: error.message 
    });
  }
};

// جلب كل المستخدمين (للأدمن فقط)
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password -loginAttempts -lockUntil");
    res.json({ success: true, data: users });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch users" });
  }
};