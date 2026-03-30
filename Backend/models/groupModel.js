import mongoose from "mongoose";

const groupSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 100,
    },

    slug: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
    },

    admin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    isPublic: {
      type: Boolean,
      default: false,
    },

    // only joined users (not all users in public group)
    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    memberCount: {
      type: Number,
      default: 0,
      min: 0,
    },

    invites: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    lastMessage: {
      text: { type: String, default: "" },
      sender: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      createdAt: { type: Date, default: null },
    },
  },
  { timestamps: true },
);

// Indexes
groupSchema.index({ members: 1 });
groupSchema.index({ admin: 1 });
// groupSchema.index({ slug: 1 });
groupSchema.index({ isPublic: 1 });
groupSchema.index({
  members: 1,
  isPublic: 1,
  "lastMessage.createdAt": -1,
});

export default mongoose.model("Group", groupSchema);
