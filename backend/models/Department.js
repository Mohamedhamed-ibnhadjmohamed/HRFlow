
const mongoose = require("mongoose");

const departmentSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Le nom du département est obligatoire"],
            unique: true,
            trim: true
        },

        description: {
            type: String,
            trim: true
        },

        location: {
            type: String,
            trim: true
        },

        manager: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Employee",
            default: null
        }
    },
    {
        timestamps: true
    }
);

const Department = mongoose.model("Department", departmentSchema);

module.exports = Department;
