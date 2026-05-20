import Notification from "../models/Notification.js";
import Follow from "../models/Follow.js";
import User from "../models/User.js";

export const followUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const followerId = req.userId;

    if (userId === followerId) {
      return res.status(400).json({ message: "You cannot follow yourself" });
    }

    const userToFollow = await User.findById(userId);
    if (!userToFollow) {
      return res.status(404).json({ message: "User not found" });
    }

    const existingFollow = await Follow.findOne({
      follower: followerId,
      following: userId,
    });

    if (existingFollow) {
      return res.status(400).json({ message: "You are already following this user" });
    }

    await Follow.create({ follower: followerId, following: userId });

    await User.findByIdAndUpdate(followerId, {
      $inc: { followingCount: 1 },
      $push: { following: userId },
    });

    await User.findByIdAndUpdate(userId, {
      $inc: { followersCount: 1 },
      $push: { followers: followerId },
    });

    const fromUser = await User.findById(followerId).select("username");
    await Notification.create({
      user: userId,
      from: followerId,
      type: "follow",
      message: `${fromUser.username} started following you`,
    });

    res.status(201).json({ success: true, message: "Followed successfully" });
  } catch (error) {
    console.error("Follow error:", error);
    res.status(500).json({ message: "Failed to follow user" });
  }
};

export const unfollowUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const followerId = req.userId;

    const follow = await Follow.findOneAndDelete({
      follower: followerId,
      following: userId
    });

    if (!follow) {
      return res.status(404).json({
        success: false,
        message: "You are not following this user"
      });
    }

    await User.findByIdAndUpdate(followerId, {
      $inc: { followingCount: -1 },
      $pull: { following: userId }
    });

    await User.findByIdAndUpdate(userId, {
      $inc: { followersCount: -1 },
      $pull: { followers: followerId }
    });

    res.json({
      success: true,
      message: "Unfollowed successfully"
    });

  } catch (error) {
    console.error("Unfollow error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to unfollow user"
    });
  }
};

export const getFollowers = async (req, res) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 20 } = req.query;

    const followers = await Follow.find({ following: userId })
      .populate("follower", "username name image")
      .skip((page - 1) * limit)
      .limit(limit * 1);

    const total = await Follow.countDocuments({ following: userId });

    res.json({
      success: true,
      data: followers.map(f => f.follower),
      pagination: { page, limit, total, pages: Math.ceil(total / limit) }
    });

  } catch (error) {
    console.error("Get followers error:", error);
    res.status(500).json({ message: "Failed to get followers" });
  }
};

export const getFollowing = async (req, res) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 20 } = req.query;

    const following = await Follow.find({ follower: userId })
      .populate("following", "username name image")
      .skip((page - 1) * limit)
      .limit(limit * 1);

    const total = await Follow.countDocuments({ follower: userId });

    res.json({
      success: true,
      data: following.map(f => f.following),
      pagination: { page, limit, total, pages: Math.ceil(total / limit) }
    });

  } catch (error) {
    console.error("Get following error:", error);
    res.status(500).json({ message: "Failed to get following users" });
  }
};

export const checkFollow = async (req, res) => {
  try {
    const { userId } = req.params;
    const followerId = req.userId;

    const follow = await Follow.findOne({
      follower: followerId,
      following: userId
    });

    res.json({
      success: true,
      isFollowing: !!follow
    });

  } catch (error) {
    console.error("Check follow error:", error);
    res.status(500).json({ message: "Failed to check follow status" });
  }
};