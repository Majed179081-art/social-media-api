import notificationRoutes from "./routes/notificationRoutes.js";
import searchRoutes from "./routes/searchRoutes.js";
import dotenv from "dotenv";
import { Server } from "socket.io";
import { setupSocket } from "./socket/socketHandler.js";
import chatRoutes from "./routes/chatRoutes.js";
dotenv.config();
import followRoutes from "./routes/followRoutes.js";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import path from "path";
import fs from "fs";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import xss from "xss-clean";
import hpp from "hpp";
import csrf from "csurf";
import reportRoutes from "./routes/reportRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import savedPostRoutes from "./routes/savedPostRoutes.js";
import connectDB from "./config/db.js";
import userRoutes from "./routes/userRoutes.js";
import testRoutes from "./routes/testRoutes.js";
import postRoutes from "./routes/postRoutes.js";
import commentRoutes from "./routes/commentRoutes.js";
import swaggerUi from 'swagger-ui-express';
import swaggerSpec from './config/swagger.js';

import { generalLimiter, authLimiter } from './middleware/rateLimiter.js';

const app = express();

// ============ 1. HELMET - أمان الـ Headers ============
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
}));

// ============ 2. RATE LIMITING - متعدد المستويات ============
app.use('/api', generalLimiter);
app.use('/api/login', authLimiter);
app.use('/api/register', authLimiter);

// ============ 3. NOSQL INJECTION PROTECTION ============
app.use((req, res, next) => {
  const dangerousOperators = ['$ne', '$gt', '$lt', '$gte', '$lte', '$in', '$nin', '$regex', '$exists', '$type'];
  
  const checkForDanger = (obj) => {
    if (!obj) return false;
    for (let key in obj) {
      if (dangerousOperators.includes(key)) {
        return true;
      }
      if (typeof obj[key] === 'object' && checkForDanger(obj[key])) {
        return true;
      }
    }
    return false;
  };
  
  if (checkForDanger(req.body) || checkForDanger(req.query)) {
    return res.status(400).json({
      success: false,
      message: 'طلب غير صالح'
    });
  }
  next();
});

// ============ 4. XSS PROTECTION ============
app.use(xss());

// ============ 5. HPP ============
app.use(hpp());

// ============ 6. CORS ============
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:3000",
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token'],
}));

// ============ 7. MIDDLEWARE الأساسية ============
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(cookieParser());

// ============ 8. CSRF PROTECTION ============
const csrfProtection = csrf({ 
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax'
  }
});

app.get('/api/csrf-token', csrfProtection, (req, res) => {
  res.json({ csrfToken: req.csrfToken() });
});

// ============ 9. SERVING STATIC FILES ============
const uploadsDir = process.env.UPLOAD_PATH || "uploads";
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use("/uploads", express.static(path.join(process.cwd(), uploadsDir)));

// ============ 10. ROUTES ============
app.use("/api", testRoutes);
app.use("/api", userRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/saved", savedPostRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/follow", followRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/search", searchRoutes);
app.use("/api/chat", chatRoutes);


// ============ 11. SWAGGER DOCUMENTATION ============
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  explorer: true,
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'Social Media API',
}));

app.get('/api-docs.json', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(swaggerSpec);
});

// ============ 12. CSRF على مسارات محددة ============
app.post("/api/register", csrfProtection);
app.post("/api/login", csrfProtection);
app.post("/api/logout", csrfProtection);
app.put("/api/profile", csrfProtection);

// ============ 13. HEALTH CHECK ============
app.get("/health", (req, res) => {
  res.json({
    status: "OK",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    security: {
      rateLimit: true,
      helmet: true,
      csrf: true,
      xss: true,
      nosqlInjection: true,
    }
  });
});

// ============ 14. ERROR HANDLING ============
app.use((err, req, res, next) => {
  console.error("Error:", err);
  
  if (err.code === 'EBADCSRFTOKEN') {
    return res.status(403).json({
      success: false,
      message: 'Invalid CSRF token',
      code: 'CSRF_ERROR'
    });
  }
  
  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal server error",
    error: process.env.NODE_ENV === "development" ? err.message : undefined,
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Cannot ${req.method} ${req.url}`,
  });
});

// ============ START SERVER ============
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();
    
    const server = app.listen(PORT, () => {
      console.log(`
🚀 Server is running!
📡 API: http://localhost:${PORT}
🌍 Environment: ${process.env.NODE_ENV || "development"}
🔒 Security Features:
   ✅ Helmet (Headers Security)
   ✅ Rate Limiting (General + Auth: 5 attempts/15min)
   ✅ NoSQL Injection Protection
   ✅ XSS Protection
   ✅ HPP Protection
   ✅ CSRF Protection
   ✅ WebSocket (Socket.io)
      `);
    });
    
    const io = new Server(server, {
      cors: {
        origin: process.env.CLIENT_URL || "http://localhost:3000",
        credentials: true,
      },
    });
    
    setupSocket(io);
    
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();