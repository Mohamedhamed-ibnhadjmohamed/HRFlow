
const LeaveRequest = require("../models/LeaveRequest");

// Créer une demande de congé
const createLeaveRequest = async (req, res) => {
    try {
        const leaveRequest = await LeaveRequest.create(req.body);

        const populatedRequest = await LeaveRequest.findById(
            leaveRequest._id
        ).populate("employee", "firstName lastName email position");

        res.status(201).json({
            message: "Demande de congé créée avec succès",
            leaveRequest: populatedRequest
        });
    } catch (error) {
        res.status(400).json({
            message: "Erreur lors de la création de la demande",
            error: error.message
        });
    }
};

// Récupérer toutes les demandes de congé
const getLeaveRequests = async (req, res) => {
    try {
        const leaveRequests = await LeaveRequest.find()
            .populate("employee", "firstName lastName email position");

        res.status(200).json({
            count: leaveRequests.length,
            leaveRequests
        });
    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la récupération des demandes",
            error: error.message
        });
    }
};

// Récupérer une demande par ID
const getLeaveRequestById = async (req, res) => {
    try {
        const leaveRequest = await LeaveRequest.findById(req.params.id)
            .populate("employee", "firstName lastName email position");

        if (!leaveRequest) {
            return res.status(404).json({
                message: "Demande de congé introuvable"
            });
        }

        res.status(200).json({ leaveRequest });
    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la récupération de la demande",
            error: error.message
        });
    }
};

// Modifier une demande de congé
const updateLeaveRequest = async (req, res) => {
    try {
        const leaveRequest = await LeaveRequest.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        ).populate("employee", "firstName lastName email position");

        if (!leaveRequest) {
            return res.status(404).json({
                message: "Demande de congé introuvable"
            });
        }

        res.status(200).json({
            message: "Demande de congé modifiée avec succès",
            leaveRequest
        });
    } catch (error) {
        res.status(400).json({
            message: "Erreur lors de la modification de la demande",
            error: error.message
        });
    }
};

// Supprimer une demande de congé
const deleteLeaveRequest = async (req, res) => {
    try {
        const leaveRequest = await LeaveRequest.findByIdAndDelete(
            req.params.id
        );

        if (!leaveRequest) {
            return res.status(404).json({
                message: "Demande de congé introuvable"
            });
        }

        res.status(200).json({
            message: "Demande de congé supprimée avec succès"
        });
    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la suppression de la demande",
            error: error.message
        });
    }
};

module.exports = {
    createLeaveRequest,
    getLeaveRequests,
    getLeaveRequestById,
    updateLeaveRequest,
    deleteLeaveRequest
};
