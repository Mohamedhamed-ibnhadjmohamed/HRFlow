
const express = require("express");

const {
    createLeaveRequest,
    getLeaveRequests,
    getLeaveRequestById,
    updateLeaveRequest,
    deleteLeaveRequest
} = require("../controllers/leaveRequestController");

const protect = require("../middlewares/protect");
const authorize = require("../middlewares/authorize");

const router = express.Router();

// Toutes les routes nécessitent une authentification JWT
router.use(protect);

// Consulter les demandes : admin et user
router.get("/", getLeaveRequests);
router.get("/:id", getLeaveRequestById);

// Gérer les demandes : admin uniquement
router.post("/", authorize("admin"), createLeaveRequest);
router.put("/:id", authorize("admin"), updateLeaveRequest);
router.delete("/:id", authorize("admin"), deleteLeaveRequest);

module.exports = router;
