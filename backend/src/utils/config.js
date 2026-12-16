import "dotenv/config";
const {
  MONGO_URI,
  JWT_SECRET,
  CLIENT_ORIGIN = "http://localhost:5173,http://127.0.0.1:5173",
  PORT = 3000,
} = process.env;
if (!MONGO_URI || !JWT_SECRET || JWT_SECRET.trim().length < 32)
  throw Error(
    "Set MONGO_URI and a random JWT_SECRET of at least 32 characters in backend/.env",
  );
export default {
  MONGO_URI,
  JWT_SECRET,
  origins: CLIENT_ORIGIN.split(",").map((x) => x.trim()),
  port: Number(PORT),
};
