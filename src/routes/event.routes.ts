import { Router } from "express";
import { eventController } from "../controllers/event.controller";
import { authenticate, authorize } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import { createEventSchema, updateEventSchema } from "../validators";

const router = Router();

router.get("/", eventController.getPublishedEvents);
router.get("/:id", eventController.getEventById);

router.post("/", authenticate, authorize("organizer"), validate(createEventSchema), eventController.createEvent);
router.put("/:id", authenticate, authorize("organizer"), validate(updateEventSchema), eventController.updateEvent);
router.delete("/:id", authenticate, authorize("organizer"), eventController.deleteEvent);
router.patch("/:id/publish", authenticate, authorize("organizer"), eventController.publishEvent);

export default router;
