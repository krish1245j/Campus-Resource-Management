// One-command setup for a fresh local demo. Never replace existing configuration.
import { randomBytes } from "node:crypto";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { parse } from "dotenv";
if (!existsSync(".env")) {
  const template = readFileSync(".env.example", "utf8");
  writeFileSync(
    ".env",
    template.replace(
      "JWT_SECRET=",
      "JWT_SECRET=" + randomBytes(32).toString("hex"),
    ),
    { flag: "wx", mode: 0o600 },
  );
  console.log("Created backend/.env with a random signing key.");
} else {
  console.log("Using existing backend/.env without changing it.");
}
const config = parse(readFileSync(".env"));
const email = config.ADMIN_EMAIL;
const password = randomBytes(16).toString("hex");
if (
  !email ||
  !/^mongodb:\/\/(127\.0\.0\.1|localhost):\d+\/campus_resources$/.test(
    config.MONGO_URI || "",
  )
) {
  console.error(
    "Quick setup is for the default local database. Use npm run seed for custom configuration.",
  );
  process.exit(1);
}
try {
  execFileSync(process.execPath, ["seed.js"], {
    stdio: "inherit",
    env: { ...process.env, ...config, ADMIN_PASSWORD: password },
  });
  console.log("Demo administrator email:", email);
  console.log("One-time display of generated password:", password);
} catch {
  process.exitCode = 1;
}
