
const express = require("express");

const {
    createEmployee,
    getEmployees,
    getEmployeeById,
    updateEmployee,
    deleteEmployee
} = require("../controllers/employeeController");

const protect = require("../middlewares/protect");
const authorize = require("../middlewares/authorize");

const router = express.Router();

// Toutes les routes nécessitent une authentification JWT
router.use(protect);

// Consulter les employés : admin et user
router.get("/", getEmployees);
router.get("/:id", getEmployeeById);

// Gérer les employés : admin uniquement
router.post("/", authorize("admin"), createEmployee);
router.put("/:id", authorize("admin"), updateEmployee);
router.delete("/:id", authorize("admin"), deleteEmployee);

module.exports = router;
