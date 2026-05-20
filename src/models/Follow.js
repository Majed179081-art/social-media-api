import mongoose from "mongoose";

// نموذج منفصل لتتبع علاقات المتابعة (أفضل من تخزينها في الـ User)
const followSchema = new mongoose.Schema({
  follower: {  // اللي بيعمل متابعة
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  following: { // اللي بتتتابع
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  status: {
    type: String,
    enum: ["pending", "accepted", "blocked"],
    default: "accepted"  // في تطبيق عام، بنخليها accepted مباشرة
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// منع التكرار (نفس المستخدم ميقدرش يتابع نفس الشخص مرتين)
followSchema.index({ follower: 1, following: 1 }, { unique: true });

export default mongoose.model("Follow", followSchema);