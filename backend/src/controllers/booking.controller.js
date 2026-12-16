import Booking from "../models/booking.model.js";
import Resource from "../models/resource.model.js";
import { reserved, withStock, period } from "../utils/stock.js";
import mongoose from "mongoose";

async function checkStock(res, { resourceId, quantity, startTime, endTime }) {
  const resource = await Resource.findById(resourceId);
  if (!resource) {
    res.status(404).json({ message: "Resource not found" });
    return false;
  }
  const availableQuantity = Math.max(
    0,
    resource.quantity - (await reserved(resourceId, startTime, endTime)),
  );
  if (quantity > availableQuantity) {
    res
      .status(409)
      .json({
        message:
          "Insufficient stock. Available for this period: " + availableQuantity,
        availableQuantity,
      });
    return false;
  }
  return true;
}
export async function createBooking(req, res) {
  const { resourceId, quantity } = req.body;
  if (
    !mongoose.isObjectIdOrHexString(resourceId) ||
    !Number.isSafeInteger(quantity) ||
    quantity < 1
  )
    return res
      .status(400)
      .json({ message: "Select a resource and a positive whole quantity" });
  const window = period(req.body);
  if (!window)
    return res
      .status(400)
      .json({ message: "Choose a future start and a later end" });
  const data = {
    userId: req.user.id,
    resourceId,
    quantity,
    startTime: window.start,
    endTime: window.end,
  };
  if (await checkStock(res, data))
    res.status(201).json({ booking: await Booking.create(data) });
}
export async function getMyBookings(req, res) {
  const bookings = await Booking.find({ userId: req.user.id })
    .sort({ createdAt: -1 })
    .populate("resourceId");
  res.json({ bookings });
}
export async function getAllBookings(req, res) {
  const bookings = await Booking.find()
    .sort({ createdAt: -1 })
    .populate("userId", "name email department degree rollno")
    .populate("resourceId");
  res.json({ bookings });
}
// Conditional updates prevent a stale decision overwriting another action.
async function change(res, filter, status, extra = {}) {
  const booking = await Booking.findOneAndUpdate(
    filter,
    { status, ...extra },
    { returnDocument: "after", runValidators: true },
  );
  if (!booking)
    return res
      .status(409)
      .json({
        message: "Booking missing or status changed. Refresh and retry.",
      });
  res.json({ booking, message: "Booking " + status.toLowerCase() });
}
export async function approveBooking(req, res) {
  const booking = await Booking.findById(req.params.id);
  if (!booking) return res.status(404).json({ message: "Booking not found" });
  if (booking.status !== "PENDING")
    return res.status(409).json({ message: "Booking is no longer pending" });
  return withStock(booking.resourceId, res, async () => {
    if (
      booking.startTime <= Date.now() ||
      booking.endTime <= booking.startTime ||
      !Number.isSafeInteger(booking.quantity) ||
      booking.quantity < 1
    )
      return res
        .status(400)
        .json({ message: "Invalid or past booking period or quantity" });
    if (await checkStock(res, booking))
      return change(res, { _id: booking._id, status: "PENDING" }, "APPROVED");
  });
}
export function rejectBooking(req, res) {
  const { adminMessage = "" } = req.body;
  if (typeof adminMessage !== "string" || adminMessage.length > 500)
    return res
      .status(400)
      .json({ message: "Use a message of up to 500 characters" });
  return change(res, { _id: req.params.id, status: "PENDING" }, "REJECTED", {
    adminMessage: adminMessage.trim() || "Booking rejected by admin",
  });
}
export function cancelBooking(req, res) {
  return change(
    res,
    {
      _id: req.params.id,
      userId: req.user.id,
      status: { $in: ["PENDING", "APPROVED"] },
    },
    "CANCELLED",
  );
}
export async function collectBooking(req, res) {
  const booking = await Booking.findById(req.params.id);
  if (!booking) return res.status(404).json({ message: "Booking not found" });
  return withStock(booking.resourceId, res, async () => {
    const now = new Date();
    if (
      booking.status !== "APPROVED" ||
      booking.startTime > now ||
      booking.endTime <= now
    )
      return res
        .status(409)
        .json({ message: "Collect only during the approved booking period" });
    const resource = await Resource.findById(booking.resourceId);
    const out = await Booking.find({
      resourceId: booking.resourceId,
      status: "COLLECTED",
    });
    if (
      !resource ||
      out.reduce((n, b) => n + b.quantity, booking.quantity) > resource.quantity
    )
      return res
        .status(409)
        .json({
          message: "Insufficient physical stock. Check outstanding returns.",
        });
    return change(res, { _id: booking._id, status: "APPROVED" }, "COLLECTED");
  });
}
export function returnBooking(req, res) {
  return change(res, { _id: req.params.id, status: "COLLECTED" }, "RETURNED");
}
