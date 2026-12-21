import { useSelector } from "react-redux";

function Dashboard() {
  const { user } = useSelector((state) => state.auth);

  const statistics = [
    {
      title: "Total Employés",
      value: "0",
      description: "Employés enregistrés",
      icon: "👥",
    },
    {
      title: "Départements",
      value: "0",
      description: "Départements enregistrés",
      icon: "🏢",
    },
    {
      title: "Demandes de congé",
      value: "0",
      description: "Demandes enregistrées",
      icon: "📅",
    },
    {
      title: "Missions",
      value: "0",
      description: "Missions enregistrées",
      icon: "✈️",
    },
  ];

  return (
    <div className="page dashboard">
      <div className="dashboard-header">
        <div>
          <h1>Tableau de bord</h1>
          <p>
            Bienvenue {user?.name || "sur HRFlow"} !
            Voici un aperçu de votre espace de gestion RH.
          </p>
        </div>
      </div>

      <div className="stats-grid">
        {statistics.map((stat) => (
          <div className="stat-card" key={stat.title}>
            <div className="stat-card-header">
              <h3>{stat.title}</h3>
              <span className="stat-icon">{stat.icon}</span>
            </div>

            <h2>{stat.value}</h2>
            <p>{stat.description}</p>
          </div>
        ))}
      </div>

      <div className="dashboard-section">
        <h2>Bienvenue dans HRFlow</h2>
        <p>
          HRFlow est votre plateforme de gestion des ressources humaines.
          Utilisez le menu latéral pour gérer les employés, les départements,
          les demandes de congé et les missions.
        </p>
      </div>
    </div>
  );
}

export default Dashboard;