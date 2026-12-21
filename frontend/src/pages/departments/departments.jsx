import { useEffect, useState } from "react";
import DepartmentForm from "../../components/departments/DepartmentForm";
import api from "../../services/api";

function Departments() {
  const [departments, setDepartments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState(null);

  const [search, setSearch] = useState("");
  const [locationFilter, setLocationFilter] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchDepartments = async () => {
    const response = await api.get("/departments");
    setDepartments(response.data.departments || []);
  };

  const fetchEmployees = async () => {
    const response = await api.get("/employees");
    setEmployees(response.data.employees || []);
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError("");

        await Promise.all([fetchDepartments(), fetchEmployees()]);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Impossible de charger les départements."
        );
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const handleSave = async (departmentData) => {
    setError("");
    setSuccess("");

    if (selectedDepartment) {
      await api.put(`/departments/${selectedDepartment._id}`, departmentData);
      setSuccess("Département modifié avec succès.");
    } else {
      await api.post("/departments", departmentData);
      setSuccess("Département ajouté avec succès.");
    }

    await fetchDepartments();
    setShowForm(false);
    setSelectedDepartment(null);
  };

  const handleEdit = (department) => {
    setSelectedDepartment(department);
    setShowForm(true);
    setError("");
    setSuccess("");
  };

  const handleDelete = async (department) => {
    const confirmed = window.confirm(
      `Voulez-vous vraiment supprimer le département "${department.name}" ?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");
      await api.delete(`/departments/${department._id}`);
      await fetchDepartments();
      setSuccess("Département supprimé avec succès.");
    } catch (err) {
      const message = err.response?.data?.message || "";
      setError(
        message || "Erreur lors de la suppression du département."
      );
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setSelectedDepartment(null);
    setError("");
  };

  const resetFilters = () => {
    setSearch("");
    setLocationFilter("");
  };

  const locations = Array.from(
    new Set(
      departments
        .map((department) => (department.location || "").trim())
        .filter(Boolean)
    )
  ).sort((a, b) => a.localeCompare(b, "fr"));

  const filteredDepartments = departments.filter((department) => {
    const searchValue = search.toLowerCase().trim();

    const managerName =
      `${department.manager?.firstName || ""} ${department.manager?.lastName || ""}`
        .trim()
        .toLowerCase();

    const matchesSearch =
      !searchValue ||
      (department.name || "").toLowerCase().includes(searchValue) ||
      (department.description || "").toLowerCase().includes(searchValue) ||
      (department.location || "").toLowerCase().includes(searchValue) ||
      managerName.includes(searchValue);

    const matchesLocation =
      !locationFilter || (department.location || "").trim() === locationFilter;

    return matchesSearch && matchesLocation;
  });

  const formatDate = (value) => {
    if (!value) return "-";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "-";
    return date.toLocaleDateString("fr-FR");
  };

  return (
    <div className="page">
      <div className="departments-header">
        <div>
          <h1>Gestion des départements</h1>
          <p>Consultez et gérez les départements de votre entreprise.</p>
        </div>

        {!showForm && (
          <button
            className="add-button"
            onClick={() => {
              setSelectedDepartment(null);
              setShowForm(true);
              setError("");
              setSuccess("");
            }}
          >
            + Ajouter un département
          </button>
        )}
      </div>

      {error && <p className="login-error">{error}</p>}
      {success && <p className="form-success">{success}</p>}

      {loading ? (
        <p>Chargement des départements...</p>
      ) : showForm ? (
        <DepartmentForm
          key={selectedDepartment?._id || "new"}
          employees={employees}
          initialData={selectedDepartment}
          onCancel={handleCancel}
          onSave={handleSave}
        />
      ) : (
        <>
          <div className="departments-filters">
            <div className="form-group">
              <label htmlFor="department-search">Rechercher</label>
              <input
                id="department-search"
                type="text"
                placeholder="Nom, description, localisation ou responsable..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setSuccess("");
                }}
              />
            </div>

            <div className="form-group">
              <label htmlFor="department-location-filter">Localisation</label>
              <select
                id="department-location-filter"
                value={locationFilter}
                onChange={(e) => {
                  setLocationFilter(e.target.value);
                  setSuccess("");
                }}
              >
                <option value="">Toutes les localisations</option>
                {locations.map((location) => (
                  <option key={location} value={location}>
                    {location}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              className="cancel-button"
              onClick={() => {
                resetFilters();
                setSuccess("");
              }}
            >
              Réinitialiser
            </button>
          </div>

          <p className="departments-count">
            {filteredDepartments.length} département(s) trouvé(s) sur{" "}
            {departments.length}
          </p>

          <div className="departments-table-container">
            <table className="departments-table">
              <thead>
                <tr>
                  <th>Nom</th>
                  <th>Description</th>
                  <th>Localisation</th>
                  <th>Responsable</th>
                  <th>Date de création</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredDepartments.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="empty-message">
                      {departments.length === 0
                        ? "Aucun département enregistré pour le moment."
                        : "Aucun département ne correspond aux critères."}
                    </td>
                  </tr>
                ) : (
                  filteredDepartments.map((department) => (
                    <tr key={department._id}>
                      <td>{department.name}</td>
                      <td>{department.description || "-"}</td>
                      <td>{department.location || "-"}</td>
                      <td>
                        {department.manager
                          ? `${department.manager.firstName || ""} ${department.manager.lastName || ""}`.trim() ||
                            "-"
                          : "-"}
                      </td>
                      <td>{formatDate(department.createdAt)}</td>
                      <td>
                        <div className="table-actions">
                          <button
                            className="action-button"
                            onClick={() => handleEdit(department)}
                          >
                            Modifier
                          </button>

                          <button
                            className="delete-button"
                            onClick={() => handleDelete(department)}
                          >
                            Supprimer
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

export default Departments;
