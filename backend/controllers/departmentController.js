
const Department = require("../models/Department");

// Créer un département
const createDepartment = async (req, res) => {
    try {
        const department = await Department.create(req.body);

        res.status(201).json({
            message: "Département créé avec succès",
            department
        });
    } catch (error) {
        res.status(400).json({
            message: "Erreur lors de la création du département",
            error: error.message
        });
    }
};

// Récupérer tous les départements
const getDepartments = async (req, res) => {
    try {
        const departments = await Department.find()
            .populate("manager", "firstName lastName position");

        res.status(200).json({
            count: departments.length,
            departments
        });
    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la récupération des départements",
            error: error.message
        });
    }
};

// Récupérer un département par ID
const getDepartmentById = async (req, res) => {
    try {
        const department = await Department.findById(req.params.id)
            .populate("manager", "firstName lastName position");

        if (!department) {
            return res.status(404).json({
                message: "Département introuvable"
            });
        }

        res.status(200).json({ department });
    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la récupération du département",
            error: error.message
        });
    }
};

// Modifier un département
const updateDepartment = async (req, res) => {
    try {
        const department = await Department.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        ).populate("manager", "firstName lastName position");

        if (!department) {
            return res.status(404).json({
                message: "Département introuvable"
            });
        }

        res.status(200).json({
            message: "Département modifié avec succès",
            department
        });
    } catch (error) {
        res.status(400).json({
            message: "Erreur lors de la modification du département",
            error: error.message
        });
    }
};

// Supprimer un département
const deleteDepartment = async (req, res) => {
    try {
        const department = await Department.findByIdAndDelete(req.params.id);

        if (!department) {
            return res.status(404).json({
                message: "Département introuvable"
            });
        }

        res.status(200).json({
            message: "Département supprimé avec succès"
        });
    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la suppression du département",
            error: error.message
        });
    }
};

module.exports = {
    createDepartment,
    getDepartments,
    getDepartmentById,
    updateDepartment,
    deleteDepartment
};
