import mongoose from "mongoose";

const conversationSchema = new mongoose.Schema(
  {
    // 👥 المشاركون في المحادثة (مستخدمين)
    participants: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    }],
    
    // 📝 آخر رسالة في المحادثة (للعرض السريع)
    lastMessage: {
      type: String,
      default: "",
    },
    
    // ⏰ وقت آخر رسالة
    lastMessageAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// منع تكرار المحادثة بين نفس المستخدمين
conversationSchema.index({ participants: 1 }, { unique: true });

export default mongoose.model("Conversation", conversationSchema);