import mongoose, { Schema } from "mongoose";

const eventAttendeeSchema = new Schema(
    {
        event: {
            type: Schema.Types.ObjectId,
            ref: "Event",
            required: true
        },
        host: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        attendee: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    },
    { timestamps: true }
);

// Compound index to prevent duplicate joins
eventAttendeeSchema.index({ event: 1, attendee: 1 }, { unique: true });

export const EventAttendee = mongoose.model("EventAttendee", eventAttendeeSchema);

