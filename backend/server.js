import app from "./src/app.js";
import config from "./src/utils/config.js";
import connectDB from "./src/utils/db.js";
try {
  await connectDB();
  app.listen(config.port, () =>
    console.log("Campus API listening on port", config.port),
  );
} catch {
  console.error("Database startup failed. Check MongoDB and MONGO_URI.");
  process.exit(1);
}
