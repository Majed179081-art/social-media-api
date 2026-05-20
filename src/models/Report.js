import mongoose from "mongoose";

const reportSchema = new mongoose.Schema({
  // ✅ جديد: تقدر تبلغ عن منشور OR تعليق
  post: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Post",
  },
  comment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Comment",
  },
  reporter: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  reason: {
    type: String,
    enum: ["spam", "harassment", "hate_speech", "violence", "other"],
    required: true,
  },
  description: {
    type: String,
    maxlength: 500,
  },
  status: {
    type: String,
    enum: ["pending", "reviewed", "resolved", "rejected"],
    default: "pending",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  resolvedAt: {
    type: Date,
  },
});

// التأكد إن واحد على الأقل موجود (post أو comment)
reportSchema.pre("save", function(next) {
  if (!this.post && !this.comment) {
    next(new Error("Report must have either a post or a comment"));
  }
  next();
});

export default mongoose.model("Report", reportSchema);