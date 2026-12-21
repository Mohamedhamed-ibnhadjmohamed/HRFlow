
const mongoose = require("mongoose");

const missionSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, "Le titre de la mission est obligatoire"],
            trim: true
        },

        description: {
            type: String,
            required: [true, "La description est obligatoire"],
            trim: true
        },

        startDate: {
            type: Date,
            required: true
        },

        endDate: {
            type: Date,
            required: true
        },

        status: {
            type: String,
            enum: ["planned", "in_progress", "completed", "cancelled"],
            default: "planned"
        },

        employees: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Employee"
            }
        ]
    },
    {
        timestamps: true
    }
);

const Mission = mongoose.model("Mission", missionSchema);

module.exports = Mission;
