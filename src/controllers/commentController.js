import Notification from "../models/Notification.js";
import User from "../models/User.js";
import Comment from "../models/Comment.js";
import Post from "../models/Post.js";

export const createComment = async (req, res) => {
  try {
    const { content, postId } = req.body;
    const userId = req.userId;

    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    let imagePaths = [];
    if (req.files && req.files.length > 0) {
      imagePaths = req.files.map(file => file.path);
    }

    const newComment = await Comment.create({
      content,
      author: userId,
      post: postId,
      images: imagePaths,
    });

    post.commentsCount += 1;
    await post.save();

    if (post.author.toString() !== userId) {
      const fromUser = await User.findById(userId).select("username");
      await Notification.create({
        user: post.author,
        from: userId,
        type: "comment",
        post: postId,
        message: `${fromUser.username} commented on your post: "${content.substring(0, 50)}${content.length > 50 ? '...' : ''}"`,
      });
    }

    const populatedComment = await Comment.findById(newComment._id)
      .populate("author", "username name image");

    res.status(201).json({ success: true, data: populatedComment });
  } catch (error) {
    console.error("Create comment error:", error);
    res.status(500).json({ message: "Failed to create comment" });
  }
};

export const getPostComments = async (req, res) => {
  try {
    const { postId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const comments = await Comment.find({ post: postId })
      .populate("author", "username name image")
      .sort({ createdAt: 1 })
      .limit(limit)
      .skip((page - 1) * limit);

    const total = await Comment.countDocuments({ post: postId });

    res.json({
      success: true,
      data: comments,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to get comments" });
  }
};

export const updateComment = async (req, res) => {
  try {
    const { commentId } = req.params;
    const { content } = req.body;
    const userId = req.userId;

    const comment = await Comment.findById(commentId);
    if (!comment) {
      return res.status(404).json({ message: "Comment not found" });
    }

    if (comment.author.toString() !== userId) {
      return res.status(403).json({ message: "You are not allowed to update this comment" });
    }

    comment.content = content;
    await comment.save();

    res.json({ success: true, data: comment });
  } catch (error) {
    res.status(500).json({ message: "Failed to update comment" });
  }
};

export const deleteComment = async (req, res) => {
  try {
    const { commentId } = req.params;
    const userId = req.userId;
    const userRole = req.userRole;

    const comment = await Comment.findById(commentId);
    if (!comment) {
      return res.status(404).json({ message: "Comment not found" });
    }

    if (comment.author.toString() !== userId && userRole !== "admin") {
      return res.status(403).json({ message: "You are not allowed to delete this comment" });
    }

    await Post.findByIdAndUpdate(comment.post, { $inc: { commentsCount: -1 } });

    await Comment.findByIdAndDelete(commentId);

    res.json({ success: true, message: "Comment deleted" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete comment" });
  }
};

export const likeComment = async (req, res) => {
  try {
    const { commentId } = req.params;
    const userId = req.userId;

    const comment = await Comment.findById(commentId);
    if (!comment) {
      return res.status(404).json({ message: "Comment not found" });
    }

    const alreadyLiked = comment.likes.includes(userId);

    if (alreadyLiked) {
      comment.likes = comment.likes.filter((id) => id.toString() !== userId);
    } else {
      comment.likes.push(userId);
    }

    comment.likesCount = comment.likes.length;
    await comment.save();

    res.json({
      success: true,
      isLiked: !alreadyLiked,
      likesCount: comment.likesCount,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to like comment" });
  }
};