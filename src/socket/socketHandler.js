import Message from "../models/Message.js";
import Conversation from "../models/Conversation.js";
import jwt from "jsonwebtoken";

// تخزين المستخدمين المتصلين
const onlineUsers = new Map();
const messageRateLimit = new Map();

export const setupSocket = (io) => {
  // التحقق من التوكن عند الاتصال
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) {
        return next(new Error("Authentication error: No token provided"));
      }

      const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
      socket.userId = decoded.id;
      next();
    } catch (err) {
      console.error("Socket auth error:", err.message);
      next(new Error("Authentication error: Invalid token"));
    }
  });

  io.on("connection", (socket) => {
    console.log(`✅ User connected: ${socket.userId}`);
    
    onlineUsers.set(socket.userId, socket.id);
    io.emit("online-users", Array.from(onlineUsers.keys()));

    // الانضمام إلى غرفة المحادثة
    socket.on("join-conversation", async (conversationId) => {
      try {
        const conversation = await Conversation.findOne({
          _id: conversationId,
          participants: { $in: [socket.userId] }
        });
        
        if (!conversation) {
          socket.emit("error", { 
            message: "غير مسموح لك بدخول هذه المحادثة",
            code: "UNAUTHORIZED_ROOM"
          });
          return;
        }
        
        socket.join(`conv-${conversationId}`);
        console.log(`✅ User ${socket.userId} joined conversation ${conversationId}`);
        
      } catch (error) {
        console.error("Join conversation error:", error);
        socket.emit("error", { message: "خطأ في الانضمام للمحادثة" });
      }
    });

    // إرسال رسالة جديدة
    socket.on("send-message", async (data) => {
      try {
        const { conversationId, text, image } = data;
        
        // التحقق من المشاركة في المحادثة
        const conversation = await Conversation.findOne({
          _id: conversationId,
          participants: { $in: [socket.userId] }
        });
        
        if (!conversation) {
          socket.emit("error", { message: "غير مسموح لك بالكتابة في هذه المحادثة" });
          return;
        }
        
        // منع النص الفارغ
        if ((!text || text.trim().length === 0) && !image) {
          socket.emit("error", { message: "لا يمكن إرسال رسالة فارغة" });
          return;
        }
        
        // تحديد طول النص
        if (text && text.length > 1000) {
          socket.emit("error", { message: "الرسالة طويلة جداً، الحد الأقصى 1000 حرف" });
          return;
        }
        
        // Rate Limiting
        const now = Date.now();
        const userRate = messageRateLimit.get(socket.userId);
        
        if (userRate) {
          if (now - userRate.firstMessageTime > 60000) {
            messageRateLimit.set(socket.userId, { count: 1, firstMessageTime: now });
          } else if (userRate.count >= 30) {
            socket.emit("error", { 
              message: "لقد تجاوزت الحد الأقصى للرسائل (30 رسالة في الدقيقة)" 
            });
            return;
          } else {
            messageRateLimit.set(socket.userId, { 
              count: userRate.count + 1, 
              firstMessageTime: userRate.firstMessageTime 
            });
          }
        } else {
          messageRateLimit.set(socket.userId, { count: 1, firstMessageTime: now });
        }
        
        // تنظيف النص
        const cleanText = text ? text.trim().replace(/[<>]/g, '') : "";
        
        // إنشاء الرسالة (virtual text هيتشفر تلقائياً)
        const message = new Message({
          conversation: conversationId,
          sender: socket.userId,
          text: cleanText,
          image: image || null,
        });
        
        await message.save();
        
        // تحديث آخر رسالة في المحادثة
        await Conversation.findByIdAndUpdate(conversationId, {
          lastMessage: cleanText || "📷 صورة",
          lastMessageAt: Date.now(),
        });
        
        // جلب الرسالة مع بيانات المرسل
        const populatedMessage = await Message.findById(message._id)
          .populate("sender", "username name image");
        
        // بث الرسالة
        io.to(`conv-${conversationId}`).emit("new-message", populatedMessage);
        
      } catch (error) {
        console.error("Send message error:", error);
        socket.emit("error", { message: error.message });
      }
    });

    // مؤشر الكتابة
    socket.on("typing", async ({ conversationId, isTyping }) => {
      const conversation = await Conversation.findOne({
        _id: conversationId,
        participants: { $in: [socket.userId] }
      });
      
      if (conversation) {
        socket.to(`conv-${conversationId}`).emit("user-typing", {
          userId: socket.userId,
          isTyping,
        });
      }
    });

    // تحديد الرسائل كمقروءة
    socket.on("mark-read", async ({ conversationId }) => {
      const conversation = await Conversation.findOne({
        _id: conversationId,
        participants: { $in: [socket.userId] }
      });
      
      if (conversation) {
        await Message.updateMany(
          { 
            conversation: conversationId, 
            read: false, 
            sender: { $ne: socket.userId }
          },
          { 
            $set: { read: true },
            $addToSet: { readBy: socket.userId }
          }
        );
        
        io.to(`conv-${conversationId}`).emit("messages-read", {
          conversationId,
          userId: socket.userId,
        });
      }
    });

    // قطع الاتصال
    socket.on("disconnect", () => {
      console.log(`❌ User disconnected: ${socket.userId}`);
      onlineUsers.delete(socket.userId);
      io.emit("online-users", Array.from(onlineUsers.keys()));
      messageRateLimit.delete(socket.userId);
    });
  });
};