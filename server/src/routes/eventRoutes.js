import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import {
    createEvent,
    getAllEvents,
    getEventById,
    getHostedEvents,
    getAttendedEvents,
    joinEvent,
    leaveEvent
} from "../controllers/Events.controller.js";

const router = Router();

// Public routes
router.route("/").get(getAllEvents).post(verifyJWT, createEvent);

// Protected routes - must be before /:id routes
router.route("/hosted").get(verifyJWT, getHostedEvents);
router.route("/attended").get(verifyJWT, getAttendedEvents);

// Public and protected routes with ID parameter
router.route("/:id").get(getEventById);
router.route("/:id/join").post(verifyJWT, joinEvent);
router.route("/:id/leave").delete(verifyJWT, leaveEvent);

export default router;
