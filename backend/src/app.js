import express from "express";
import cors from "cors";
import config from "./utils/config.js";
import authrouter from "./routes/auth.routes.js";
import bookingRouter from "./routes/booking.routes.js";
import resourceRouter from "./routes/resource.routes.js";
const app = express();
app.use(cors({ origin: config.origins }));
app.use(express.json({ limit: "32kb" }));
app.use((req, res, next) => {
  req.body ??= {};
  res.set("Cache-Control", "no-store");
  next();
});
app.use("/api/auth", authrouter);
app.use("/api/resource", resourceRouter);
app.use("/api/booking", bookingRouter);
app.use((req, res) => res.status(404).json({ message: "Endpoint not found" }));
app.use((err, req, res, next) => {
  if (err.code === 11000)
    return res
      .status(409)
      .json({ message: "Email or roll number already registered" });
  if (
    err.name === "ValidationError" ||
    err.name === "CastError" ||
    err.status === 400
  )
    return res.status(400).json({ message: "Invalid fields, ID or JSON" });
  if (err.status === 413)
    return res.status(413).json({ message: "Request too large" });
  res.status(500).json({ message: "Internal server error" });
});
export default app;
