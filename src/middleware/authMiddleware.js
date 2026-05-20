// src/middleware/authMiddleware.js
import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const protect = async (req, res, next) => {
  let token;
  
  console.log("=" .repeat(50));
  console.log("🔐 AUTH DEBUG START");
  console.log("=" .repeat(50));
  
  // 1. شوف الـ headers كلها
  console.log("📋 All headers:", JSON.stringify(req.headers, null, 2));
  
  // 2. شوف الـ Authorization header بالضبط
  console.log("📋 Authorization header:", req.headers.authorization);
  
  // 3. استخراج التوكن
  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    token = req.headers.authorization.split(" ")[1];
    console.log("✅ Token extracted successfully");
    console.log("📋 Token (first 50 chars):", token.substring(0, 50) + "...");
    console.log("📋 Token length:", token.length);
  } else {
    console.log("❌ No Bearer token found in Authorization header");
    console.log("❌ Authorization header value:", req.headers.authorization);
  }
  
  // 4. لو مفيش توكن
  if (!token) {
    console.log("❌ AUTH FAILED: No token provided");
    return res.status(401).json({ 
      success: false, 
      message: "Not authorized, no token",
      debug: "No token in Authorization header"
    });
  }
  
  // 5. جرب تتحقق من التوكن
  try {
    console.log("🔑 Verifying token with secret:", process.env.JWT_ACCESS_SECRET?.substring(0, 10) + "...");
    
    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    console.log("✅ Token verified successfully");
    console.log("📋 Decoded token:", decoded);
    
    // 6. جيب المستخدم من قاعدة البيانات
    const user = await User.findById(decoded.id).select("-password");
    console.log("📋 User found:", user ? user.email : "NOT FOUND");
    console.log("📋 User role:", user?.role);
    
    if (!user) {
      console.log("❌ AUTH FAILED: User not found in database");
      return res.status(401).json({ 
        success: false, 
        message: "User not found",
        debug: `User with id ${decoded.id} not found in database`
      });
    }
    
    // 7. كل شيء تمام
    req.user = user;
    req.userId = user._id;
    req.userRole = user.role;
    
    console.log("✅ AUTH SUCCESS! User:", user.email, "Role:", user.role);
    console.log("=" .repeat(50));
    
    next();
  } catch (error) {
    console.log("❌ AUTH FAILED: Token verification error");
    console.log("📋 Error name:", error.name);
    console.log("📋 Error message:", error.message);
    console.log("📋 Token that failed:", token);
    
    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({ 
        success: false, 
        message: "Invalid token",
        debug: error.message
      });
    }
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({ 
        success: false, 
        message: "Token expired",
        debug: "Token expired, please login again"
      });
    }
    
    return res.status(401).json({ 
      success: false, 
      message: "Authentication failed",
      debug: error.message
    });
  }
};

export const authorize = (...roles) => {
  return (req, res, next) => {
    console.log("=" .repeat(50));
    console.log("🔐 AUTHORIZE DEBUG START");
    console.log("📋 User role from request:", req.user?.role);
    console.log("📋 Required roles:", roles);
    
    if (!req.user) {
      console.log("❌ AUTHORIZE FAILED: No user in request");
      return res.status(401).json({ 
        success: false, 
        message: "Not authorized" 
      });
    }

    if (!roles.includes(req.user.role)) {
      console.log("❌ AUTHORIZE FAILED: Role mismatch");
      console.log("📋 User role:", req.user.role);
      console.log("📋 Required:", roles);
      return res.status(403).json({ 
        success: false, 
        message: `Role ${req.user.role} is not authorized` 
      });
    }
    
    console.log("✅ AUTHORIZE SUCCESS!");
    console.log("=" .repeat(50));
    next();
  };
};

export const optionalAuth = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization?.startsWith("Bearer")) {
      token = req.headers.authorization.split(" ")[1];
    }
    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
      const user = await User.findById(decoded.id).select("-password");
      if (user && user.isActive) {
        req.user = user;
        req.userId = user._id;
      }
    }
    next();
  } catch (error) {
    next();
  }
};