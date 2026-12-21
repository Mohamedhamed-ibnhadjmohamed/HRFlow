
const Employee = require("../models/Employee");

// CREATE : Ajouter un employé
const createEmployee = async (req, res) => {
    try {
        const employee = await Employee.create(req.body);

        const populatedEmployee = await Employee.findById(employee._id)
            .populate("department", "name description");

        res.status(201).json({
            message: "Employé créé avec succès",
            employee: populatedEmployee
        });

    } catch (error) {
        res.status(400).json({
            message: "Erreur lors de la création de l'employé",
            error: error.message
        });
    }
};

// READ : Récupérer tous les employés
const getEmployees = async (req, res) => {
    try {
        const employees = await Employee.find()
            .populate("department", "name description");

        res.status(200).json({
            count: employees.length,
            employees
        });

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la récupération des employés",
            error: error.message
        });
    }
};

// READ : Récupérer un employé par ID
const getEmployeeById = async (req, res) => {
    try {
        const employee = await Employee.findById(req.params.id)
            .populate("department", "name description");

        if (!employee) {
            return res.status(404).json({
                message: "Employé introuvable"
            });
        }

        res.status(200).json({ employee });

    } catch (error) {
        res.status(400).json({
            message: "ID ou requête invalide",
            error: error.message
        });
    }
};

// UPDATE : Modifier un employé
const updateEmployee = async (req, res) => {
    try {
        const employee = await Employee.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        ).populate("department", "name description");

        if (!employee) {
            return res.status(404).json({
                message: "Employé introuvable"
            });
        }

        res.status(200).json({
            message: "Employé modifié avec succès",
            employee
        });

    } catch (error) {
        res.status(400).json({
            message: "Erreur lors de la modification",
            error: error.message
        });
    }
};

// DELETE : Supprimer un employé
const deleteEmployee = async (req, res) => {
    try {
        const employee = await Employee.findByIdAndDelete(req.params.id);

        if (!employee) {
            return res.status(404).json({
                message: "Employé introuvable"
            });
        }

        res.status(200).json({
            message: "Employé supprimé avec succès"
        });

    } catch (error) {
        res.status(400).json({
            message: "Erreur lors de la suppression",
            error: error.message
        });
    }
};

module.exports = {
    createEmployee,
    getEmployees,
    getEmployeeById,
    updateEmployee,
    deleteEmployee
};
