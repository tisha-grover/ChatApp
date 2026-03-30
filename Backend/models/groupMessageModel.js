import mongoose from "mongoose";

const groupMessageSchema = new mongoose.Schema(
  {
    groupId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Group",
      required: true,
      index: true,
    },

    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    text: {
      type: String,
      trim: true,
      maxlength: 1000,
      required: function () {
        return this.messageType === "text";
      },
    },

    messageType: {
      type: String,
      enum: ["text", "image", "file"],
      default: "text",
      index: true,
    },

    seenBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    replyTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "GroupMessage",
      default: null,
    },

    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
  },
);

//  INDEXES

groupMessageSchema.index({
  groupId: 1,
  createdAt: -1,
  sender: 1,
});

groupMessageSchema.index({ groupId: 1, sender: 1 });

groupMessageSchema.index({ groupId: 1, seenBy: 1 });

groupMessageSchema.index({ replyTo: 1 });

export default mongoose.model("GroupMessage", groupMessageSchema);
