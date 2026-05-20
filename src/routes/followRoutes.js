import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  followUser,
  unfollowUser,
  getFollowers,
  getFollowing,
  checkFollow
} from "../controllers/followController.js";

const router = express.Router();

router.use(protect);

/**
 * @swagger
 * /api/follow/{userId}:
 *   post:
 *     summary: Follow a user
 *     tags: [Follow]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: User ID to follow
 *     responses:
 *       201:
 *         description: Followed successfully
 *       400:
 *         description: Cannot follow yourself or already following
 *       404:
 *         description: User not found
 *       401:
 *         description: Not authenticated
 */
router.post("/:userId", followUser);

/**
 * @swagger
 * /api/follow/{userId}:
 *   delete:
 *     summary: Unfollow a user
 *     tags: [Follow]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: User ID to unfollow
 *     responses:
 *       200:
 *         description: Unfollowed successfully
 *       404:
 *         description: Not following this user
 *       401:
 *         description: Not authenticated
 */
router.delete("/:userId", unfollowUser);

/**
 * @swagger
 * /api/follow/{userId}/followers:
 *   get:
 *     summary: Get followers of a user
 *     tags: [Follow]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: User ID
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         description: Items per page
 *     responses:
 *       200:
 *         description: Followers retrieved successfully
 *       401:
 *         description: Not authenticated
 */
router.get("/:userId/followers", getFollowers);

/**
 * @swagger
 * /api/follow/{userId}/following:
 *   get:
 *     summary: Get users that a user is following
 *     tags: [Follow]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: User ID
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         description: Items per page
 *     responses:
 *       200:
 *         description: Following users retrieved successfully
 *       401:
 *         description: Not authenticated
 */
router.get("/:userId/following", getFollowing);

/**
 * @swagger
 * /api/follow/check/{userId}:
 *   get:
 *     summary: Check if current user follows a specific user
 *     tags: [Follow]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: User ID to check
 *     responses:
 *       200:
 *         description: Follow status retrieved successfully
 *       401:
 *         description: Not authenticated
 */
router.get("/check/:userId", checkFollow);

export default router;