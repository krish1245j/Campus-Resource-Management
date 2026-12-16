import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },
    rollno: {
      type: String,
      unique: true,
      required: [true, "Rollno is required"],
    },
    department: {
      type: String,
      enum: ["CS", "ACCOUNTS", "CHEMISTRY", "MATH"],
      required: [true, "Department is required"],
    },
    degree: {
      type: String,
      required: [true, "degree is required"],
      enum: ["BCA", "BCOM", "BA", "BSC"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      trim: true,
      unique: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      select: false,
      minlength: 8,
    },
    role: {
      type: String,
      enum: ["USER"],
      default: "USER",
    },
  },
  { timestamps: true },
);

const userModel = mongoose.model("user", userSchema);

export default userModel;
