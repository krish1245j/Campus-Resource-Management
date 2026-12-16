import mongoose from "mongoose";
import bcrypt from "bcrypt";
import connectDB from "./src/utils/db.js";
import Admin from "./src/models/admin.model.js";
import {
  validEmail,
  validPassword,
} from "./src/controllers/auth.controller.js";
const {
  ADMIN_EMAIL: email,
  ADMIN_PASSWORD: password,
  ADMIN_NAME: name = "Campus Admin",
  ADMIN_DEPARTMENT: department = "CS",
} = process.env;
try {
  if (!validEmail(email) || !validPassword(password)) throw Error();
  await connectDB();
  await Admin.create({
    email,
    name,
    department,
    password: await bcrypt.hash(password, 10),
  });
  console.log("Administrator created");
} catch (e) {
  console.error(
    e.code === 11000
      ? "Administrator already exists. No change made."
      : "Seed failed. Check database, administrator fields and password (8 characters minimum, 72 bytes maximum).",
  );
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
