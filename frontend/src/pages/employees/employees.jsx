
import { useEffect, useState } from "react";
import EmployeeForm from "./EmployeeForm";
import api from "../../services/api";

function Employees() {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);

  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchEmployees = async () => {
    const response = await api.get("/employees");
    setEmployees(response.data.employees || []);
  };

  const fetchDepartments = async () => {
    const response = await api.get("/departments");
    setDepartments(response.data.departments || []);
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError("");

        await Promise.all([
          fetchEmployees(),
          fetchDepartments(),
        ]);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Impossible de charger les données."
        );
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const handleSave = async (employeeData) => {
    if (selectedEmployee) {
      await api.put(
        `/employees/${selectedEmployee._id}`,
        employeeData
      );
    } else {
      await api.post("/employees", employeeData);
    }

    await fetchEmployees();

    setShowForm(false);
    setSelectedEmployee(null);
  };

  const handleEdit = (employee) => {
    setSelectedEmployee(employee);
    setShowForm(true);
    setError("");
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Voulez-vous vraiment supprimer cet employé ?"
    );

    if (!confirmed) return;

    try {
      setError("");
      await api.delete(`/employees/${id}`);
      await fetchEmployees();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Erreur lors de la suppression."
      );
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setSelectedEmployee(null);
  };

  // Recherche et filtrage des employés
  const filteredEmployees = employees.filter((employee) => {
    const searchValue = search.toLowerCase().trim();

    const fullName =
      `${employee.firstName || ""} ${employee.lastName || ""}`
        .toLowerCase();

    const matchesSearch =
      fullName.includes(searchValue) ||
      (employee.email || "").toLowerCase().includes(searchValue);

    const departmentId =
      employee.department?._id || employee.department || "";

    const matchesDepartment =
      !departmentFilter || departmentId === departmentFilter;

    const matchesStatus =
      !statusFilter || employee.status === statusFilter;

    return matchesSearch && matchesDepartment && matchesStatus;
  });

  return (
    <div className="page">
      <div className="employees-header">
        <div>
          <h1>Gestion des employés</h1>
          <p>Consultez et gérez les employés de votre entreprise.</p>
        </div>

        {!showForm && (
          <button
            className="add-button"
            onClick={() => {
              setSelectedEmployee(null);
              setShowForm(true);
              setError("");
            }}
          >
            + Ajouter un employé
          </button>
        )}
      </div>

      {error && <p className="login-error">{error}</p>}

      {loading ? (
        <p>Chargement des données...</p>
      ) : showForm ? (
        <EmployeeForm
          key={selectedEmployee?._id || "new"}
          departments={departments}
          initialData={selectedEmployee}
          onCancel={handleCancel}
          onSave={handleSave}
        />
      ) : (
        <>
          <div className="employees-filters">
            <div className="form-group">
              <label htmlFor="employee-search">Rechercher</label>
              <input
                id="employee-search"
                type="text"
                placeholder="Nom, prénom ou email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="department-filter">Département</label>
              <select
                id="department-filter"
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value)}
              >
                <option value="">Tous les départements</option>

                {departments.map((department) => (
                  <option key={department._id} value={department._id}>
                    {department.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="status-filter">Statut</label>
              <select
                id="status-filter"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="">Tous les statuts</option>
                <option value="active">Actif</option>
                <option value="inactive">Inactif</option>
              </select>
            </div>

            <button
              type="button"
              className="cancel-button"
              onClick={() => {
                setSearch("");
                setDepartmentFilter("");
                setStatusFilter("");
              }}
            >
              Réinitialiser
            </button>
          </div>

          <p className="employees-count">
            {filteredEmployees.length} employé(s) trouvé(s)
            sur {employees.length}
          </p>

          <div className="employees-table-container">
            <table className="employees-table">
              <thead>
                <tr>
                  <th>Nom complet</th>
                  <th>Email</th>
                  <th>Téléphone</th>
                  <th>Département</th>
                  <th>Poste</th>
                  <th>Statut</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredEmployees.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="empty-message">
                      Aucun employé ne correspond aux critères.
                    </td>
                  </tr>
                ) : (
                  filteredEmployees.map((employee) => (
                    <tr key={employee._id}>
                      <td>
                        {employee.firstName} {employee.lastName}
                      </td>
                      <td>{employee.email}</td>
                      <td>{employee.phone || "-"}</td>
                      <td>{employee.department?.name || "-"}</td>
                      <td>{employee.position}</td>
                      <td>{employee.status}</td>
                      <td>
                        <button
                          className="action-button"
                          onClick={() => handleEdit(employee)}
                        >
                          Modifier
                        </button>

                        <button
                          className="delete-button"
                          onClick={() => handleDelete(employee._id)}
                        >
                          Supprimer
                        </button>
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

export default Employees;
