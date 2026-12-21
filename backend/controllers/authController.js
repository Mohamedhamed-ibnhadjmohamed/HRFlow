
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Générer un token JWT
const generateToken = (userId, role) => {
    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET n'est pas configuré");
    }

    return jwt.sign(
        { id: userId, role },
        process.env.JWT_SECRET,
        { expiresIn: "2h" }
    );
};

// Inscription d'un utilisateur
const register = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        // Vérifier les champs obligatoires
        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Veuillez remplir tous les champs obligatoires"
            });
        }

        // Vérifier si l'utilisateur existe déjà
        const existingUser = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Cet email est déjà utilisé"
            });
        }

        // Hacher le mot de passe
        const hashedPassword = await bcrypt.hash(password, 10);

        // Créer le nouvel utilisateur
        const user = await User.create({
            name,
            email: email.trim().toLowerCase(),
            password: hashedPassword,
            role: role === "user"
        });

        // Générer le token
        const token = generateToken(user._id, user.role);

        res.status(201).json({
            message: "Inscription réussie",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de l'inscription",
            error: error.message
        });
    }
};

// Connexion d'un utilisateur
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Vérifier les champs obligatoires
        if (!email || !password) {
            return res.status(400).json({
                message: "Email et mot de passe obligatoires"
            });
        }

        // Rechercher l'utilisateur
        const user = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (!user) {
            return res.status(401).json({
                message: "Email ou mot de passe incorrect"
            });
        }

        // Comparer le mot de passe
        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                message: "Email ou mot de passe incorrect"
            });
        }

        // Générer le token
        const token = generateToken(user._id, user.role);

        res.status(200).json({
            message: "Connexion réussie",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la connexion",
            error: error.message
        });
    }
};

module.exports = {
    register,
    login
};
