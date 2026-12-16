import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import User from "../models/user.model.js";
import Admin from "../models/admin.model.js";
import config from "../utils/config.js";
export const createToken = (id, role) =>
  jwt.sign({ id, role }, config.JWT_SECRET, { expiresIn: "2h" });
const field = (x) => typeof x === "string" && x.trim().length > 0;
export const validEmail = (x) =>
  field(x) &&
  /^\S+@[^@\s]+\.[^@\s]+$/.test(x.trim()) &&
  x.trim().split("@").length === 2;
export const validPassword = (x) =>
  field(x) && x.length >= 8 && Buffer.byteLength(x) <= 72;
function session(account, message) {
  const { id, name, email, rollno, department, degree, role } = account;
  return {
    message,
    token: createToken(id, role),
    user: { id, name, email, rollno, department, degree, role },
  };
}
export async function RegisterUser(req, res) {
  const { name, email, rollno, department, degree, password } = req.body;
  if (
    ![name, rollno, department, degree].every(field) ||
    !validEmail(email) ||
    !validPassword(password)
  )
    return res
      .status(400)
      .json({
        message:
          "Complete every field. Use a valid email and a password of at least 8 characters (72 bytes maximum).",
      });
  const user = await User.create({
    name,
    email,
    rollno: rollno.trim(),
    department,
    degree,
    password: await bcrypt.hash(password, 10),
  });
  res.status(201).json(session(user, "Student registered"));
}
function login(Model) {
  return async (req, res) => {
    const { email, password } = req.body;
    if (
      !validEmail(email) ||
      !field(password) ||
      Buffer.byteLength(password) > 72
    )
      return res
        .status(400)
        .json({ message: "Enter a valid email and password" });
    const account = await Model.findOne({
      email: email.trim().toLowerCase(),
    }).select("+password");
    if (!account || !(await bcrypt.compare(password, account.password)))
      return res
        .status(401)
        .json({ message: "Invalid email or password for this role" });
    res.json(session(account, "Signed in"));
  };
}
export const LoginUser = login(User);
export const LoginAdmin = login(Admin);
