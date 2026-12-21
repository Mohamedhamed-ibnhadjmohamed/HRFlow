
const mongoose = require("mongoose");

const employeeSchema = new mongoose.Schema(
    {
        firstName: {
            type: String,
            required: [true, "Le prénom est obligatoire"],
            trim: true
        },

        lastName: {
            type: String,
            required: [true, "Le nom est obligatoire"],
            trim: true
        },

        email: {
            type: String,
            required: [true, "L'email est obligatoire"],
            unique: true,
            lowercase: true,
            trim: true
        },

        phone: {
            type: String,
            trim: true
        },

        position: {
            type: String,
            required: [true, "Le poste est obligatoire"],
            trim: true
        },

        department: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Department",
            required: true
        },

        hireDate: {
            type: Date,
            default: Date.now
        },

        status: {
            type: String,
            enum: ["active", "inactive"],
            default: "active"
        }
    },
    {
        timestamps: true
    }
);

const Employee = mongoose.model("Employee", employeeSchema);

module.exports = Employee;
