const express = require("express");
const cors = require("cors");


require("dotenv").config();
const authRoutes = require("./routes/authRoutes");
const employeeRoutes = require("./routes/employeeRoutes");
const departmentRoutes = require("./routes/departmentRoutes");
const missionRoutes = require("./routes/missionRoutes");
const leaveRequestRoutes = require("./routes/leaveRequestRoutes");
    

const connectToMongoDB = require("./config/db");

// Initialisation de l'application Express
const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Route principale
app.get("/", (req, res) => {
    res.status(200).json({
        message: "Bienvenue sur HRFlow API",
        status: "success"
    });
});

app.use("/api/auth", authRoutes);
app.use("/api/employees", employeeRoutes);
app.use("/api/departments", departmentRoutes);
app.use("/api/missions", missionRoutes);
app.use("/api/leave-requests", leaveRequestRoutes);

// Port du serveur
const PORT = process.env.PORT || 5000;


app.use(cors({
  origin: ["http://localhost:5173", "http://127.0.0.1:5173"]
}));

// Démarrage du serveur après connexion MongoDB
const startServer = async () => {
    await connectToMongoDB();

    app.listen(PORT, () => {
        console.log(`HRFlow API running on port ${PORT}`);
    });
};

startServer();