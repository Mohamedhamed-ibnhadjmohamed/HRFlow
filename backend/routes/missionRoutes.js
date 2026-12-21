
const express = require("express");

const {
    createMission,
    getMissions,
    getMissionById,
    updateMission,
    deleteMission
} = require("../controllers/missionController");

const protect = require("../middlewares/protect");
const authorize = require("../middlewares/authorize");

const router = express.Router();

// Toutes les routes nécessitent une authentification JWT
router.use(protect);

// Consulter les missions : admin et user
router.get("/", getMissions);
router.get("/:id", getMissionById);

// Gérer les missions : admin uniquement
router.post("/", authorize("admin"), createMission);
router.put("/:id", authorize("admin"), updateMission);
router.delete("/:id", authorize("admin"), deleteMission);

module.exports = router;
