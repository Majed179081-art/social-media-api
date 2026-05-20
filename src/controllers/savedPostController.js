// src/controllers/savedPostController.js
import SavedPost from "../models/SavedPost.js";
import Post from "../models/Post.js";

export const savePost = async (req, res) => {
  try {
    const { postId } = req.params;
    const userId = req.userId;
    
    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found"
      });
    }
    
    const existing = await SavedPost.findOne({ user: userId, post: postId });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: "Post already saved"
      });
    }
    
    const savedPost = await SavedPost.create({ user: userId, post: postId });
    
    res.status(201).json({
      success: true,
      message: "Post saved successfully",
      data: savedPost
    });
  } catch (error) {
    console.error("Save post error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to save post"
    });
  }
};

export const unsavePost = async (req, res) => {
  try {
    const { postId } = req.params;
    const userId = req.userId;
    
    const deleted = await SavedPost.findOneAndDelete({ user: userId, post: postId });
    
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Saved post not found"
      });
    }
    
    res.json({
      success: true,
      message: "Post unsaved successfully"
    });
  } catch (error) {
    console.error("Unsave post error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to unsave post"
    });
  }
};

export const getSavedPosts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    
    const savedPosts = await SavedPost.find({ user: req.userId })
      .populate({
        path: "post",
        populate: { path: "author", select: "username name image" }
      })
      .sort({ savedAt: -1 })
      .skip(skip)
      .limit(limit);
    
    const total = await SavedPost.countDocuments({ user: req.userId });
    
    const posts = savedPosts.map(sp => sp.post);
    
    res.json({
      success: true,
      data: posts,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error("Get saved posts error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to get saved posts"
    });
  }
};

export const isPostSaved = async (req, res) => {
  try {
    const { postId } = req.params;
    const userId = req.userId;
    
    const saved = await SavedPost.findOne({ user: userId, post: postId });
    
    res.json({
      success: true,
      isSaved: !!saved
    });
  } catch (error) {
    console.error("Check saved error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to check saved status"
    });
  }
};