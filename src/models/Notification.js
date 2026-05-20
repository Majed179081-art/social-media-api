import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    // 👤 المستخدم اللي هيوصله الإشعار (صاحب البوست/التعليق)
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    
    // 👤 المستخدم اللي عمل الحدث (اللي ضغط Like/ Comment/ Follow)
    from: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    
    // 📝 نوع الإشعار
    type: {
      type: String,
      enum: ["like", "comment", "follow"],
      required: true,
    },
    
    // 🔗 المرجع (ID المنشور لو الإشعار متعلق ببوست)
    post: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Post",
    },
    
    // 💬 المرجع (ID التعليق لو الإشعار متعلق بتعليق)
    comment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Comment",
    },
    
    // ✅ هل الإشعار اتقرأ؟
    read: {
      type: Boolean,
      default: false,
    },
    
    // 🎯 نص الإشعار (هنولده تلقائياً)
    message: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true, // هيضيف createdAt (وقت الإشعار)
  }
);

// 🔍 عشان نجيب الإشعارات بسرعة (الأحدث أولاً لكل مستخدم)
notificationSchema.index({ user: 1, createdAt: -1 });

export default mongoose.model("Notification", notificationSchema);