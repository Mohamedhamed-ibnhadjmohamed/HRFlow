
const authorize = (...roles) => {
    return (req, res, next) => {
        // Vérifier si l'utilisateur est authentifié
        if (!req.user) {
            return res.status(401).json({
                message: "Authentification requise"
            });
        }

        // Vérifier si le rôle est autorisé
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                message: "Accès interdit : permissions insuffisantes"
            });
        }

        // Autoriser l'accès
        next();
    };
};

module.exports = authorize;
