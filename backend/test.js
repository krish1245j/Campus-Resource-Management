import test from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { once } from "node:events";
import { execFileSync } from "node:child_process";
import User from "./src/models/user.model.js";
import Admin from "./src/models/admin.model.js";
import Booking from "./src/models/booking.model.js";
import { peak } from "./src/utils/stock.js";

test("peak counts concurrent demand, not sequential reservations", () => {
  const slots = [
    { startTime: 1, endTime: 5, quantity: 2 },
    { startTime: 5, endTime: 8, quantity: 3 },
  ];
  assert.equal(peak(slots, 1, 9), 3);
  assert.equal(
    peak([...slots, { startTime: 4, endTime: 6, quantity: 1 }], 1, 9),
    4,
  );
});
test("Campus API against isolated MongoDB", async (t) => {
  const port = process.env.TEST_MONGO_PORT || 27017;
  assert.match(String(port), /^\d+$/);
  const random = () => randomBytes(24).toString("hex");
  const db = "campus_test_" + random().slice(0, 14);
  Object.assign(process.env, {
    MONGO_URI: "mongodb://127.0.0.1:" + port + "/" + db,
    JWT_SECRET: random(),
    ADMIN_EMAIL: "admin@example.edu",
    ADMIN_PASSWORD: random(),
    ADMIN_DEPARTMENT: "CS",
    ADMIN_NAME: "Admin",
    CLIENT_ORIGIN: "http://localhost:5173",
  });
  const { default: app } = await import("./src/app.js");
  const { default: connect } = await import("./src/utils/db.js");
  await connect();
  const server = app.listen(0, "127.0.0.1");
  t.after(async () => {
    server.close();
    if (mongoose.connection.name === db)
      await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });
  await once(server, "listening");
  const url = "http://127.0.0.1:" + server.address().port + "/api";
  async function api(
    path,
    status,
    token,
    body,
    method = body ? "POST" : "GET",
  ) {
    const r = await fetch(url + path, {
      method,
      headers: {
        Origin: "http://localhost:5173",
        "Content-Type": "application/json",
        ...(token ? { Authorization: "Bearer " + token } : {}),
      },
      body: JSON.stringify(body),
    });
    const data = await r.json();
    assert.equal(
      r.headers.get("access-control-allow-origin"),
      "http://localhost:5173",
    );
    assert.equal(r.status, status, path + " " + data.message);
    assert.doesNotMatch(JSON.stringify(data), /"password":|\$2[aby]\$/);
    return data;
  }
  const student = {
    name: "Student",
    email: "First@example.edu",
    rollno: "100",
    degree: "BCA",
    department: "CS",
    password: random(),
    role: "ADMIN",
  };
  let user, admin, other, id, a, b;
  const patch = (path, code, token = admin, body = {}) =>
    api(path, code, token, body, "PATCH");
  const action = (key, op, code = 200, token = admin, body) =>
    patch("/booking/" + key + "/" + op, code, token, body);
  await t.test("student signup, duplicates, hash and login", async () => {
    await api("/auth/user/register", 400, null, {
      ...student,
      password: "short",
    });
    const result = await api("/auth/user/register", 201, null, student);
    assert.equal(result.user.role, "USER");
    assert.equal(result.user.rollno, "100");
    assert.ok(
      await bcrypt.compare(
        student.password,
        (await User.findById(result.user.id).select("+password")).password,
      ),
    );
    await api("/auth/user/register", 409, null, student);
    await api("/auth/user/register", 409, null, {
      ...student,
      email: "new@example.edu",
    });
    await api("/auth/user/login", 401, null, { ...student, password: "wrong" });
    user = (await api("/auth/user/login", 200, null, student)).token;
    other = (
      await api("/auth/user/register", 201, null, {
        ...student,
        email: "two@example.edu",
        rollno: "101",
      })
    ).token;
  });
  await t.test("admin seed and login, JWT and role boundaries", async () => {
    execFileSync(process.execPath, ["seed.js"]);
    const credentials = {
      email: process.env.ADMIN_EMAIL,
      password: process.env.ADMIN_PASSWORD,
    };
    assert.ok(
      await bcrypt.compare(
        credentials.password,
        (await Admin.findOne().select("+password")).password,
      ),
    );
    await api("/auth/admin/register", 404, null, credentials);
    admin = (await api("/auth/admin/login", 200, null, credentials)).token;
    await api("/booking", 401);
    await api("/booking", 401, admin + "invalid");
    await api(
      "/booking",
      401,
      jwt.sign(
        { id: jwt.decode(admin).id, role: "ADMIN" },
        process.env.JWT_SECRET,
        { expiresIn: -1 },
      ),
    );
    await api("/booking", 403, user);
    await api("/resource", 403, user, {});
    await api("/booking/my", 403, admin);
    await api("/booking", 403, admin, {});
  });
  await t.test("inventory and validation", async () => {
    const item = { name: "Tripod", department: "CS", quantity: 2 };
    await api("/resource", 400, admin, { ...item, quantity: 1.5 });
    await api("/resource", 400, admin, { ...item, department: "OTHER" });
    const { resource } = await api("/resource", 201, admin, item);
    id = resource._id;
    assert.equal(resource.createdBy, jwt.decode(admin).id);
    assert.equal(
      (await api("/resource", 200, user)).resources[0].availableNow,
      2,
    );
    await patch("/resource/" + id, 200, admin, { name: "Camera tripod" });
    assert.equal(
      (await api("/resource/" + id, 200, user)).resource.name,
      "Camera tripod",
    );
    await api("/resource/bad", 400, user);
  });
  const time = (h) => new Date(Date.now() + h * 3600000).toISOString();
  const slot = {
    resourceId: id,
    quantity: 2,
    startTime: time(2),
    endTime: time(4),
  };
  const book = async (overrides = {}, code = 201) =>
    (await api("/booking", code, user, { ...slot, ...overrides })).booking?._id;
  await t.test("approval, overlap, capacity and adjacent windows", async () => {
    for (const quantity of [0, -1, 1.5, "2"]) await book({ quantity }, 400);
    await book({ startTime: time(-1) }, 400);
    await book({ endTime: slot.startTime }, 400);
    await book({ quantity: 3 }, 409);
    a = await book();
    b = await book();
    await action(a, "approve", 403, user);
    await action(a, "approve");
    await action(b, "approve", 409);
    await action(a, "reject", 409);
    await book({ startTime: time(1), endTime: time(3) }, 409);
    await patch("/resource/" + id, 409, admin, { quantity: 1 });
    const query = new URLSearchParams({
      startTime: slot.startTime,
      endTime: slot.endTime,
    });
    assert.equal(
      (await api("/resource/" + id + "?" + query, 200, user)).availableQuantity,
      0,
    );
    const next = await book({ startTime: slot.endTime, endTime: time(6) });
    await action(next, "approve");
    await action(next, "cancel", 409, other);
    await action(next, "cancel", 200, user);
  });
  await t.test("rejection message and private student history", async () => {
    await action(b, "reject", 200, admin, { adminMessage: "Try tomorrow" });
    const mine = (await api("/booking/my", 200, user)).bookings;
    assert.equal(mine.find((x) => x._id === b).adminMessage, "Try tomorrow");
    assert.equal(
      mine.find((x) => x._id === a).resourceId.name,
      "Camera tripod",
    );
    assert.equal((await api("/booking/my", 200, other)).bookings.length, 0);
    assert.equal(
      (await api("/booking", 200, admin)).bookings[0].userId.rollno,
      "100",
    );
  });
  await t.test(
    "collection, overdue stock and return (move test dates in DB)",
    async () => {
      await action(a, "collect", 409);
      await Booking.findByIdAndUpdate(a, { startTime: time(-2) });
      await action(a, "collect");
      await Booking.findByIdAndUpdate(a, { endTime: time(-1) });
      await book({}, 409);
      await action(a, "return");
      await action(a, "return", 409);
      await book();
    },
  );
  await t.test("simultaneous approvals cannot oversell", async () => {
    const keys = [await book(), await book()];
    const results = await Promise.all(
      keys.map((key) =>
        fetch(url + "/booking/" + key + "/approve", {
          method: "PATCH",
          headers: { Authorization: "Bearer " + admin },
        }),
      ),
    );
    assert.deepEqual(results.map((x) => x.status).sort(), [200, 409]);
  });
});
