import { Router } from "express";
import * as resourceController from "../controllers/resource.controller.js";
import { verifyJWT, verifyAdmin } from "../middlewares/verify.js";

const resourceRouter = Router();

resourceRouter.post(
  "/",
  verifyJWT,
  verifyAdmin,
  resourceController.createResource,
);

resourceRouter.get("/", verifyJWT, resourceController.getResources);

resourceRouter.get("/:id", verifyJWT, resourceController.getResourceById);

resourceRouter.patch(
  "/:id",
  verifyJWT,
  verifyAdmin,
  resourceController.updateResource,
);

export default resourceRouter;
