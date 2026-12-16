import { Router } from "express";
import * as bookingController from "../controllers/booking.controller.js";
import { verifyAdmin, verifyJWT, verifyUser } from "../middlewares/verify.js";
const bookingRouter = Router();

bookingRouter.post("/", verifyJWT, verifyUser, bookingController.createBooking);

bookingRouter.get(
  "/my",
  verifyJWT,
  verifyUser,
  bookingController.getMyBookings,
);

bookingRouter.get(
  "/",
  verifyJWT,
  verifyAdmin,
  bookingController.getAllBookings,
);

bookingRouter.patch(
  "/:id/approve",
  verifyJWT,
  verifyAdmin,
  bookingController.approveBooking,
);

bookingRouter.patch(
  "/:id/reject",
  verifyJWT,
  verifyAdmin,
  bookingController.rejectBooking,
);

bookingRouter.patch(
  "/:id/cancel",
  verifyJWT,
  verifyUser,
  bookingController.cancelBooking,
);

bookingRouter.patch(
  "/:id/collect",
  verifyJWT,
  verifyAdmin,
  bookingController.collectBooking,
);

bookingRouter.patch(
  "/:id/return",
  verifyJWT,
  verifyAdmin,
  bookingController.returnBooking,
);

export default bookingRouter;
