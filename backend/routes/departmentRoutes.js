
const express = require("express");

const {
    createDepartment,
    getDepartments,
    getDepartmentById,
    updateDepartment,
    deleteDepartment
} = require("../controllers/departmentController");

const protect = require("../middlewares/protect");
const authorize = require("../middlewares/authorize");

const router = express.Router();

// Toutes les routes nécessitent une authentification JWT
router.use(protect);

// Consulter les départements : admin et user
router.get("/", getDepartments);
router.get("/:id", getDepartmentById);

// Gérer les départements : admin uniquement
router.post("/", authorize("admin"), createDepartment);
router.put("/:id", authorize("admin"), updateDepartment);
router.delete("/:id", authorize("admin"), deleteDepartment);

module.exports = router;
