import Resource from "../models/resource.model.js";
import Booking from "../models/booking.model.js";
import { reserved, withStock, period } from "../utils/stock.js";

function valid({ name, department, quantity }) {
  return (
    typeof name === "string" &&
    name.trim() &&
    typeof department === "string" &&
    Number.isSafeInteger(quantity) &&
    quantity > 0
  );
}
export async function createResource(req, res) {
  const { name, department, quantity } = req.body;
  if (!valid(req.body))
    return res
      .status(400)
      .json({
        message: "Enter a name, department and positive whole quantity",
      });
  const resource = await Resource.create({
    name,
    department,
    quantity,
    createdBy: req.user.id,
  });
  res.status(201).json({ resource });
}
export async function getResources(req, res) {
  const resources = await Resource.find().sort({ name: 1 }).lean();
  const now = new Date();
  const active = await Booking.find({
    $or: [
      { status: "COLLECTED" },
      { status: "APPROVED", startTime: { $lte: now }, endTime: { $gt: now } },
    ],
  }).lean();
  const used = new Map();
  for (const b of active) {
    const key = String(b.resourceId);
    used.set(key, (used.get(key) || 0) + b.quantity);
  }
  for (const r of resources)
    r.availableNow = Math.max(0, r.quantity - (used.get(String(r._id)) || 0));
  res.json({ resources });
}
export async function getResourceById(req, res) {
  const resource = await Resource.findById(req.params.id);
  if (!resource) return res.status(404).json({ message: "Resource not found" });
  const window = period(req.query);
  if (("startTime" in req.query || "endTime" in req.query) && !window)
    return res
      .status(400)
      .json({ message: "Choose a future start and a later end" });
  const start = window?.start ?? new Date();
  const availableQuantity = Math.max(
    0,
    resource.quantity -
      (await reserved(resource._id, start, window?.end ?? +start + 1)),
  );
  res.json({ resource, availableQuantity });
}
export async function updateResource(req, res) {
  const { id } = req.params;
  return withStock(id, res, async () => {
    const resource = await Resource.findById(id);
    if (!resource)
      return res.status(404).json({ message: "Resource not found" });
    for (const key of ["name", "department", "quantity"]) {
      if (Object.hasOwn(req.body, key)) {
        if (typeof req.body[key] !== typeof resource[key])
          return res.status(400).json({ message: "Invalid resource fields" });
        resource[key] = req.body[key];
      }
    }
    if (!valid(resource))
      return res
        .status(400)
        .json({
          message: "Check name, department and positive whole quantity",
        });
    if (
      resource.isModified("quantity") &&
      resource.quantity < (await reserved(id, new Date()))
    )
      return res
        .status(409)
        .json({ message: "Quantity would fall below committed stock" });
    await resource.save();
    res.json({ resource });
  });
}
