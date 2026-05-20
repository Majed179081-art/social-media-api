import mongoose from "mongoose";
import { encrypt, decrypt } from "../utils/encryption.js";

const messageSchema = new mongoose.Schema(
  {
    conversation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Conversation",
      required: true,
    },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    encryptedText: {
      type: String,
      required: true,
      default: '',
    },
    image: {
      type: String,
    },
    read: {
      type: Boolean,
      default: false,
    },
    readBy: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    }],
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// ✅ Virtual field للتشفير/فك التشفير
messageSchema.virtual('text').get(function() {
  if (!this.encryptedText) return '';
  try {
    return decrypt(this.encryptedText);
  } catch (err) {
    console.error('Decryption error:', err);
    return this.encryptedText;
  }
});

messageSchema.virtual('text').set(function(value) {
  if (!value) {
    this.encryptedText = '';
    return;
  }
  try {
    this.encryptedText = encrypt(value);
  } catch (err) {
    console.error('Encryption error:', err);
    this.encryptedText = value;
  }
});

// ✅ لما نرجع البيانات، نخفي encryptedText ونضيف text
messageSchema.set('toJSON', {
  virtuals: true,
  transform: (doc, ret) => {
    ret.text = doc.text;
    delete ret.encryptedText;
    return ret;
  }
});

export default mongoose.model("Message", messageSchema);