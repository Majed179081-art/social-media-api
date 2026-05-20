import User from "../models/User.js";
import Post from "../models/Post.js";

export const searchUsers = async (req, res) => {
  try {
    const { q, page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    if (!q || q.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: "Search keyword is required",
      });
    }

    const users = await User.find({
      $or: [
        { username: { $regex: q, $options: "i" } },
        { name: { $regex: q, $options: "i" } },
      ],
    })
      .select("username name image followersCount followingCount")
      .skip(skip)
      .limit(limit);

    const total = await User.countDocuments({
      $or: [
        { username: { $regex: q, $options: "i" } },
        { name: { $regex: q, $options: "i" } },
      ],
    });

    res.json({
      success: true,
      data: users,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Search users error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to search users",
    });
  }
};

export const searchPosts = async (req, res) => {
  try {
    const { q, page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    if (!q || q.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: "Search keyword is required",
      });
    }

    const posts = await Post.find({
      content: { $regex: q, $options: "i" },
      isHidden: false,
    })
      .populate("author", "username name image")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Post.countDocuments({
      content: { $regex: q, $options: "i" },
      isHidden: false,
    });

    res.json({
      success: true,
      data: posts,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Search posts error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to search posts",
    });
  }
};

export const searchAll = async (req, res) => {
  try {
    const { q, page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    if (!q || q.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: "Search keyword is required",
      });
    }

    const users = await User.find({
      $or: [
        { username: { $regex: q, $options: "i" } },
        { name: { $regex: q, $options: "i" } },
      ],
    })
      .select("username name image followersCount")
      .limit(5);

    const posts = await Post.find({
      content: { $regex: q, $options: "i" },
      isHidden: false,
    })
      .populate("author", "username name image")
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({
      success: true,
      data: {
        users,
        posts,
        totalUsers: users.length,
        totalPosts: posts.length,
      },
    });
  } catch (error) {
    console.error("Search all error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to search",
    });
  }
};