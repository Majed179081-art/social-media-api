// src/models/SavedPost.js
import mongoose from "mongoose";

const savedPostSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  post: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Post",
    required: true
  },
  savedAt: {
    type: Date,
    default: Date.now
  }
});

// منع تكرار الحفظ (مستخدم واحد يحفظ نفس المنشور مرة واحدة)
savedPostSchema.index({ user: 1, post: 1 }, { unique: true });

export default mongoose.model("SavedPost", savedPostSchema);