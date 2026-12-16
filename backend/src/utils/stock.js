import Booking from "../models/booking.model.js";
// One API process. Keep approval, stock edits and handoffs mutually exclusive.
const busy = new Set();
export async function withStock(id, res, fn) {
  const key = String(id).toLowerCase();
  if (busy.has(key))
    return res
      .status(409)
      .json({ message: "Stock is being updated. Please retry." });
  busy.add(key);
  try {
    return await fn();
  } finally {
    busy.delete(key);
  }
}
export function peak(bookings, start, end, now = new Date()) {
  // Half-open intervals. End events sort before starts at the same instant.
  const changes = [];
  for (const b of bookings) {
    const finish =
      b.status === "COLLECTED" && b.endTime <= now ? Infinity : +b.endTime;
    if (finish <= +start || +b.startTime >= +end) continue;
    changes.push(
      [Math.max(+start, +b.startTime), b.quantity],
      [finish, -b.quantity],
    );
  }
  changes.sort(([a, x], [b, y]) => a - b || x - y);
  let used = 0,
    max = 0;
  for (const [, delta] of changes) {
    used += delta;
    max = Math.max(used, max);
  }
  return max;
}
export async function reserved(resourceId, start, end = Infinity) {
  const records = await Booking.find({
    resourceId,
    $or: [
      { status: "APPROVED", endTime: { $gt: start } },
      { status: "COLLECTED" },
    ],
  }).lean();
  return peak(records, start, end);
}
export function period({ startTime, endTime }) {
  if (typeof startTime !== "string" || typeof endTime !== "string") return null;
  const start = new Date(startTime),
    end = new Date(endTime);
  return start > Date.now() && end > start ? { start, end } : null;
}
