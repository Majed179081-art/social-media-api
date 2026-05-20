import Report from "../models/Report.js";
import Post from "../models/Post.js";
import Comment from "../models/Comment.js";

export const reportContent = async (req, res) => {
  try {
    const { contentId, contentType, reason, description } = req.body;
    const userId = req.userId;
    
    let content;
    let existingReport;
    
    if (contentType === "post") {
      content = await Post.findById(contentId);
      if (!content) {
        return res.status(404).json({ message: "Post not found" });
      }
      
      existingReport = await Report.findOne({
        post: contentId,
        reporter: userId,
        status: "pending"
      });
      
      if (existingReport) {
        return res.status(400).json({ message: "You have already reported this post" });
      }
      
      if (content.author.toString() === userId) {
        return res.status(400).json({ message: "You cannot report your own content" });
      }
      
    } else if (contentType === "comment") {
      content = await Comment.findById(contentId);
      if (!content) {
        return res.status(404).json({ message: "Comment not found" });
      }
      
      existingReport = await Report.findOne({
        comment: contentId,
        reporter: userId,
        status: "pending"
      });
      
      if (existingReport) {
        return res.status(400).json({ message: "You have already reported this comment" });
      }
      
      if (content.author.toString() === userId) {
        return res.status(400).json({ message: "You cannot report your own content" });
      }
    } else {
      return res.status(400).json({ message: "Invalid content type" });
    }
    
    const reportData = {
      reporter: userId,
      reason,
      description,
      status: "pending"
    };
    
    if (contentType === "post") {
      reportData.post = contentId;
    } else {
      reportData.comment = contentId;
    }
    
    const report = await Report.create(reportData);
    
    res.status(201).json({
      success: true,
      message: "Report submitted successfully",
      data: report
    });
    
  } catch (error) {
    console.error("Report error:", error);
    res.status(500).json({ message: "Failed to submit report" });
  }
};

export const getMyReports = async (req, res) => {
  try {
    const reports = await Report.find({ reporter: req.userId })
      .populate("post", "content images")
      .populate("comment", "content images")
      .sort({ createdAt: -1 });
    
    res.json({ success: true, data: reports });
  } catch (error) {
    res.status(500).json({ message: "Failed to get reports" });
  }
};