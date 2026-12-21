
const jwt = require("jsonwebtoken");

const protect = (req, res, next) => {
    try {
        // Récupérer l'en-tête Authorization
        const authHeader = req.headers.authorization;

        // Vérifier la présence du token Bearer
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Accès refusé : jeton JWT manquant"
            });
        }

        // Extraire le token
        const token = authHeader.split(" ")[1];

        // Vérifier le token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Ajouter les informations utilisateur à la requête
        req.user = decoded;

        // Passer au middleware ou contrôleur suivant
        next();

    } catch (error) {
        return res.status(401).json({
            message: "Jeton JWT invalide ou expiré"
        });
    }
};

module.exports = protect;
