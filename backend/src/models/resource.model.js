import mongoose from "mongoose";

const resourceSchema = new mongoose.Schema(
  {
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "admin",
      required: true,
    },
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },
    department: {
      type: String,
      enum: ["CS", "ACCOUNTS", "CHEMISTRY", "MATH"],
      required: [true, "Department is required"],
    },
    quantity: {
      type: Number,
      required: [true, "Quantity is required"],
      default: 1,
      min: 1,
      validate: {
        validator: Number.isInteger,
        message: "Quantity must be an integer",
      },
    },
  },
  { timestamps: true },
);

const resourceModel = mongoose.model("resource", resourceSchema);

export default resourceModel;
