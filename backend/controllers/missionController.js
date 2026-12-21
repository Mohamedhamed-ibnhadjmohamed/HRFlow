
const Mission = require("../models/Mission");

// Créer une mission
const createMission = async (req, res) => {
    try {
        const mission = await Mission.create(req.body);

        const populatedMission = await Mission.findById(mission._id)
            .populate("employees", "firstName lastName email position");

        res.status(201).json({
            message: "Mission créée avec succès",
            mission: populatedMission
        });
    } catch (error) {
        res.status(400).json({
            message: "Erreur lors de la création de la mission",
            error: error.message
        });
    }
};

// Récupérer toutes les missions
const getMissions = async (req, res) => {
    try {
        const missions = await Mission.find()
            .populate("employees", "firstName lastName email position");

        res.status(200).json({
            count: missions.length,
            missions
        });
    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la récupération des missions",
            error: error.message
        });
    }
};

// Récupérer une mission par ID
const getMissionById = async (req, res) => {
    try {
        const mission = await Mission.findById(req.params.id)
            .populate("employees", "firstName lastName email position");

        if (!mission) {
            return res.status(404).json({
                message: "Mission introuvable"
            });
        }

        res.status(200).json({ mission });
    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la récupération de la mission",
            error: error.message
        });
    }
};

// Modifier une mission
const updateMission = async (req, res) => {
    try {
        const mission = await Mission.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        ).populate("employees", "firstName lastName email position");

        if (!mission) {
            return res.status(404).json({
                message: "Mission introuvable"
            });
        }

        res.status(200).json({
            message: "Mission modifiée avec succès",
            mission
        });
    } catch (error) {
        res.status(400).json({
            message: "Erreur lors de la modification de la mission",
            error: error.message
        });
    }
};

// Supprimer une mission
const deleteMission = async (req, res) => {
    try {
        const mission = await Mission.findByIdAndDelete(req.params.id);

        if (!mission) {
            return res.status(404).json({
                message: "Mission introuvable"
            });
        }

        res.status(200).json({
            message: "Mission supprimée avec succès"
        });
    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la suppression de la mission",
            error: error.message
        });
    }
};

module.exports = {
    createMission,
    getMissions,
    getMissionById,
    updateMission,
    deleteMission
};
