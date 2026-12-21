import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { logout } from "../../features/auth/authSlice";

function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { user } = useSelector((state) => state.auth);

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login", { replace: true });
  };

  return (
    <header className="navbar">
      <div className="navbar-brand">
        <h2>HRFlow</h2>
      </div>

      <div className="navbar-user">
        <span>{user ? user.name : "Utilisateur"}</span>

        <button onClick={handleLogout}>
          Déconnexion
        </button>
      </div>
    </header>
  );
}

export default Navbar;