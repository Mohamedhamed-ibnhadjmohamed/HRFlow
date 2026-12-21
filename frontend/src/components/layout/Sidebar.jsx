import { Link } from "react-router-dom";

function Sidebar() {
  return (
    <aside className="sidebar">
      <nav>
        <ul>
          <li>
            <Link to="/dashboard">Tableau de bord</Link>
          </li>

          <li>
            <Link to="/employees">Employés</Link>
          </li>

          <li>
            <Link to="/departments">Départements</Link>
          </li>

          <li>
            <Link to="/leave-requests">Demandes de congé</Link>
          </li>

          <li>
            <Link to="/missions">Missions</Link>
          </li>
        </ul>
      </nav>
    </aside>
  );
}

export default Sidebar;