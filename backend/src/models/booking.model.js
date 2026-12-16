import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: [true, "Username is required"],
    },
    resourceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "resource",
      required: [true, "Resource is required"],
    },
    quantity: {
      type: Number,
      required: [true, "Quantity is required"],
      min: 1,
      validate: Number.isSafeInteger,
    },
    status: {
      type: String,
      enum: [
        "PENDING",
        "APPROVED",
        "REJECTED",
        "CANCELLED",
        "COLLECTED",
        "RETURNED",
      ],
      default: "PENDING",
    },
    startTime: {
      type: Date,
      required: true,
    },
    endTime: {
      type: Date,
      required: true,
    },
    adminMessage: {
      type: String,
      trim: true,
    },
  },
  { timestamps: true },
);

const bookingModel = mongoose.model("booking", bookingSchema);

export default bookingModel;
