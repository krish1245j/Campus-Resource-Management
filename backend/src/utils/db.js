import mongoose from "mongoose";
import config from "./config.js";
export async function connectDB() {
  await mongoose.connect(config.MONGO_URI, { serverSelectionTimeoutMS: 6000 });
  await Promise.all(
    Object.values(mongoose.models).map((model) => model.init()),
  );
}
export default connectDB;
