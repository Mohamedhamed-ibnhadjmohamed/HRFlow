
const mongoose = require("mongoose");

const leaveRequestSchema = new mongoose.Schema(
    {
        employee: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Employee",
            required: [true, "L'employé est obligatoire"]
        },

        startDate: {
            type: Date,
            required: [true, "La date de début est obligatoire"]
        },

        endDate: {
            type: Date,
            required: [true, "La date de fin est obligatoire"]
        },

        reason: {
            type: String,
            required: [true, "Le motif du congé est obligatoire"],
            trim: true
        },

        leaveType: {
            type: String,
            enum: ["annual", "sick", "personal", "unpaid"],
            default: "annual"
        },

        status: {
            type: String,
            enum: ["pending", "approved", "rejected"],
            default: "pending"
        }
    },
    {
        timestamps: true
    }
);

const LeaveRequest = mongoose.model("LeaveRequest", leaveRequestSchema);

module.exports = LeaveRequest;
