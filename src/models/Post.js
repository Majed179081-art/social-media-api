import mongoose from "mongoose";

const postSchema = new mongoose.Schema(
  {
    // صاحب المنشور (اللي كتبه)
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",  // بيرجع لنموذج User
      required: [true, "Post must have an author"],
    },
    
    // محتوى المنشور
    content: {
      type: String,
      required: [true, "Post content is required"],
      trim: true,
      maxlength: [500, "Post cannot exceed 500 characters"],
      minlength: [1, "Post must have at least 1 character"],
    },
    
    // الصور المرفقة (اختياري، ممكن كذا صورة)
   images: [{
    type: String,
    default: []
  }],
    
    // عدد الإعجابات
    likes: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    }],
    likesCount: {
      type: Number,
      default: 0,
    },
    
    // عدد التعليقات (هنضيفها بعدين)
    commentsCount: {
      type: Number,
      default: 0,
    },
    
    // هل المنشور مخفي؟
    isHidden: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true, // بيضيف createdAt و updatedAt تلقائياً
  }
);

// index للبحث السريع
postSchema.index({ author: 1, createdAt: -1 });

// دالة لجلب عدد الإعجابات
postSchema.methods.getLikesCount = function() {
  return this.likes.length;
};

// دالة للتحقق إذا كان المستخدم أعجب بالمنشور
postSchema.methods.isLikedByUser = function(userId) {
  return this.likes.includes(userId);
};

export default mongoose.model("Post", postSchema);