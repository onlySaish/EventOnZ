import { Event } from "../models/Event.model.js";
import { EventAttendee } from "../models/EventAttendee.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// Create a new event
const createEvent = asyncHandler(async (req, res) => {
    const { title, description, location, date, maxParticipants } = req.body;

    // Validate required fields
    if (!(title && description && location && date && maxParticipants)) {
        throw new ApiError(400, "All fields are required");
    }

    // Validate maxParticipants is a positive number
    if (maxParticipants < 1) {
        throw new ApiError(400, "maxParticipants must be at least 1");
    }

    // Validate date is in the future
    const eventDate = new Date(date);
    if (eventDate <= new Date()) {
        throw new ApiError(400, "Event date must be in the future");
    }

    const event = await Event.create({
        title,
        description,
        location,
        date: eventDate,
        maxParticipants,
        host: req.user._id
    });

    const createdEvent = await Event.findById(event._id).populate("host", "username fullName avatar");

    if (!createdEvent) {
        throw new ApiError(500, "Something went wrong while creating the event");
    }

    res.status(201).json(
        new ApiResponse(201, createdEvent, "Event created successfully")
    );
});

// Get all events with optional location filter and pagination
const getAllEvents = asyncHandler(async (req, res) => {
    const { location, page = 1, limit = 10 } = req.query;

    // Build aggregation pipeline
    const pipeline = [
        {
            $lookup: {
                from: "users",
                localField: "host",
                foreignField: "_id",
                as: "hostDetails"
            }
        },
        {
            $unwind: {
                path: "$hostDetails",
                preserveNullAndEmptyArrays: true
            }
        },
        {
            $project: {
                title: 1,
                description: 1,
                location: 1,
                date: 1,
                maxParticipants: 1,
                createdAt: 1,
                updatedAt: 1,
                host: {
                    _id: "$hostDetails._id",
                    username: "$hostDetails.username",
                    fullName: "$hostDetails.fullName",
                    avatar: "$hostDetails.avatar"
                }
            }
        }
    ];

    // Add location filter if provided
    if (location) {
        pipeline.unshift({
            $match: {
                location: { $regex: location, $options: "i" }
            }
        });
    }

    // Sort by date (upcoming events first)
    pipeline.push({
        $sort: { date: 1 }
    });

    const options = {
        page: Number.parseInt(page, 10),
        limit: Number.parseInt(limit, 10)
    };

    const aggregate = Event.aggregate(pipeline);
    const events = await Event.aggregatePaginate(aggregate, options);

    res.status(200).json(
        new ApiResponse(200, events, "Events fetched successfully")
    );
});

// Get event by ID with participant count
const getEventById = asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!id) {
        throw new ApiError(400, "Event ID is required");
    }

    const event = await Event.findById(id).populate("host", "username fullName avatar");

    if (!event) {
        throw new ApiError(404, "Event not found");
    }

    // Count number of attendees
    const participantCount = await EventAttendee.countDocuments({ event: id });

    // Check if current user is attending (optional - user might not be logged in)
    let isAttending = false;
    if (req.user && req.user._id) {
        const attendance = await EventAttendee.findOne({
            event: id,
            attendee: req.user._id
        });
        isAttending = !!attendance;
    }

    const eventDetails = {
        ...event.toObject(),
        participantCount,
        isAttending
    };

    res.status(200).json(
        new ApiResponse(200, eventDetails, "Event fetched successfully")
    );
});

// Get events hosted by the logged-in user
const getHostedEvents = asyncHandler(async (req, res) => {
    const { page = 1, limit = 10 } = req.query;

    const pipeline = [
        {
            $match: {
                host: req.user._id
            }
        },
        {
            $sort: { date: 1 }
        }
    ];

    const options = {
        page: Number.parseInt(page, 10),
        limit: Number.parseInt(limit, 10)
    };

    const aggregate = Event.aggregate(pipeline);
    const events = await Event.aggregatePaginate(aggregate, options);

    res.status(200).json(
        new ApiResponse(200, events, "Hosted events fetched successfully")
    );
});

// Get events attended by the logged-in user
const getAttendedEvents = asyncHandler(async (req, res) => {
    const { page = 1, limit = 10 } = req.query;

    // Find all EventAttendee documents for the current user
    const attendances = await EventAttendee.find({ attendee: req.user._id })
        .populate({
            path: "event",
            populate: {
                path: "host",
                select: "username fullName avatar"
            }
        })
        .sort({ createdAt: -1 });

    // Extract event details
    const events = attendances.map(attendance => attendance.event);

    // Pagination
    const startIndex = (Number.parseInt(page, 10) - 1) * Number.parseInt(limit, 10);
    const endIndex = startIndex + Number.parseInt(limit, 10);
    const paginatedEvents = events.slice(startIndex, endIndex);

    const result = {
        docs: paginatedEvents,
        totalDocs: events.length,
        limit: Number.parseInt(limit, 10),
        page: Number.parseInt(page, 10),
        totalPages: Math.ceil(events.length / Number.parseInt(limit, 10)),
        hasNextPage: endIndex < events.length,
        hasPrevPage: startIndex > 0
    };

    res.status(200).json(
        new ApiResponse(200, result, "Attended events fetched successfully")
    );
});

// Join an event (register as attendee)
const joinEvent = asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!id) {
        throw new ApiError(400, "Event ID is required");
    }

    // Check if event exists
    const event = await Event.findById(id);
    if (!event) {
        throw new ApiError(404, "Event not found");
    }

    // Check if user is the host
    if (event.host.toString() === req.user._id.toString()) {
        throw new ApiError(400, "Host cannot join their own event");
    }

    // Check if already attending
    const existingAttendance = await EventAttendee.findOne({
        event: id,
        attendee: req.user._id
    });

    if (existingAttendance) {
        throw new ApiError(400, "You are already attending this event");
    }

    // Check if event is full
    const participantCount = await EventAttendee.countDocuments({ event: id });
    if (participantCount >= event.maxParticipants) {
        throw new ApiError(400, "Event is full");
    }

    // Check if event date has passed
    if (new Date(event.date) < new Date()) {
        throw new ApiError(400, "Cannot join past events");
    }

    // Create attendance record
    const attendance = await EventAttendee.create({
        event: id,
        host: event.host,
        attendee: req.user._id
    });

    res.status(201).json(
        new ApiResponse(201, attendance, "Successfully joined the event")
    );
});

// Leave an event (unregister as attendee)
const leaveEvent = asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!id) {
        throw new ApiError(400, "Event ID is required");
    }

    // Check if event exists
    const event = await Event.findById(id);
    if (!event) {
        throw new ApiError(404, "Event not found");
    }

    // Check if user is attending
    const attendance = await EventAttendee.findOne({
        event: id,
        attendee: req.user._id
    });

    if (!attendance) {
        throw new ApiError(400, "You are not attending this event");
    }

    // Remove attendance record
    await EventAttendee.findByIdAndDelete(attendance._id);

    res.status(200).json(
        new ApiResponse(200, {}, "Successfully left the event")
    );
});

export {
    createEvent,
    getAllEvents,
    getEventById,
    getHostedEvents,
    getAttendedEvents,
    joinEvent,
    leaveEvent
};

