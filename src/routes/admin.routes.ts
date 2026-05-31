import { Router } from "express";
import { adminController } from "../controllers/admin.controller";
import { authenticate, authorize } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import { updateEventSchema, assignRoleSchema } from "../validators";

const router = Router();

router.use(authenticate, authorize("admin"));

router.get("/events", adminController.getAllEvents);
router.put("/events/:id", validate(updateEventSchema), adminController.updateEvent);
router.delete("/events/:id", adminController.deleteEvent);
router.get("/users", adminController.getAllUsers);
router.patch("/users/role", validate(assignRoleSchema), adminController.assignRole);

export default router;
