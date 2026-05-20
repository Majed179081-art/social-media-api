import jwt from "jsonwebtoken";

/**
 * Generate Access Token (short-lived)
 */
// src/utils/generateToken.js
export const generateAccessToken = (userId, userRole = "user") => {
  console.log("=" .repeat(50));
  console.log("🔑 GENERATING TOKEN");
  console.log("📋 User ID:", userId);
  console.log("📋 User Role:", userRole);
  console.log("📋 Secret (first 10 chars):", process.env.JWT_ACCESS_SECRET?.substring(0, 10) + "...");
  
  const token = jwt.sign(
    {
      id: userId,
      role: userRole,
      type: "access",
    },
    process.env.JWT_ACCESS_SECRET,
    {
      expiresIn: process.env.JWT_ACCESS_EXPIRES || "15m",
    }
  );
  
  console.log("✅ Token generated:", token.substring(0, 50) + "...");
  console.log("=" .repeat(50));
  
  return token;
};

/**
 * Generate Refresh Token (long-lived)
 */
export const generateRefreshToken = (userId) => {
  return jwt.sign(
    {
      id: userId,
      type: "refresh",
    },
    process.env.JWT_REFRESH_SECRET,
    {
      expiresIn: process.env.JWT_REFRESH_EXPIRES || "7d",
    }
  );
};

/**
 * Generate both tokens
 */
export const generateTokens = (userId, userRole = "user") => {
  return {
    accessToken: generateAccessToken(userId, userRole),
    refreshToken: generateRefreshToken(userId),
  };
};

/**
 * Verify Access Token
 */
export const verifyAccessToken = (token) => {
  try {
    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    return { valid: true, expired: false, decoded };
  } catch (error) {
    return {
      valid: false,
      expired: error.name === "TokenExpiredError",
      decoded: null,
    };
  }
};

/**
 * Verify Refresh Token
 */
export const verifyRefreshToken = (token) => {
  try {
    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    return { valid: true, expired: false, decoded };
  } catch (error) {
    return {
      valid: false,
      expired: error.name === "TokenExpiredError",
      decoded: null,
    };
  }
};