import fs from "fs";
import path from "path";

/**
 * Create a default avatar if it doesn't exist
 * You can replace this with a base64 encoded image or actual file
 */
export const ensureDefaultAvatar = () => {
  const defaultAvatarPath = path.join(
    process.cwd(),
    process.env.UPLOAD_PATH || "uploads",
    "default-avatar.png"
  );

  if (!fs.existsSync(defaultAvatarPath)) {
    // Create a simple placeholder text file or copy from assets
    // For production, you should have an actual default image
    console.log("Default avatar not found. Please add a default-avatar.png file");
  }
};