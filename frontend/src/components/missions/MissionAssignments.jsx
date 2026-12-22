import { useState } from "react";
import { getMissionEmployeeIds } from "./missionConstants";

function MissionAssignments({ mission, employees = [], onCancel, onSave }) {
  const [selectedIds, setSelectedIds] = useState(() =>
    getMissionEmployeeIds(mission)
  );
  const [employeeSearch, setEmployeeSearch] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleToggle = (employeeId) => {
    setSelectedIds((previousIds) =>
      previousIds.includes(employeeId)
        ? previousIds.filter((id) => id !== employeeId)
        : [...previousIds, employeeId]
    );
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (loading) return;

    setError("");
    setLoading(true);

    try {
      await onSave(selectedIds);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Erreur lors de l'affectation des employés."
      );
    } finally {
      setLoading(false);
    }
  };

  const searchValue = employeeSearch.toLowerCase().trim();
  const visibleEmployees = employees.filter((employee) => {
    const employeeName =
      `${employee.firstName || ""} ${employee.lastName || ""}`.toLowerCase();

    return (
      !searchValue ||
      employeeName.includes(searchValue) ||
      (employee.email || "").toLowerCase().includes(searchValue) ||
      (employee.position || "").toLowerCase().includes(searchValue)
    );
  });

  return (
    <div className="mission-assignment-container">
      <h2>Affecter des employés</h2>
      <p className="mission-panel-subtitle">
        Mission : <strong>{mission?.title || "-"}</strong>
      </p>

      {error && (
        <p className="login-error" role="alert">
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="assignment-search">Rechercher un employé</label>
          <input
            id="assignment-search"
            type="search"
            value={employeeSearch}
            onChange={(event) => setEmployeeSearch(event.target.value)}
            placeholder="Nom, prénom, email ou poste..."
            disabled={loading}
          />
        </div>

        <p className="mission-assignment-count">
          {selectedIds.length} employé(s) affecté(s) sur {employees.length}
        </p>

        {employees.length === 0 ? (
          <p className="empty-message">Aucun employé disponible.</p>
        ) : visibleEmployees.length === 0 ? (
          <p className="empty-message">
            Aucun employé ne correspond à cette recherche.
          </p>
        ) : (
          <div className="mission-employee-grid mission-assignment-grid">
            {visibleEmployees.map((employee) => (
              <label
                className="mission-employee-option"
                key={employee._id}
                htmlFor={`assignment-employee-${employee._id}`}
              >
                <input
                  id={`assignment-employee-${employee._id}`}
                  type="checkbox"
                  checked={selectedIds.includes(employee._id)}
                  onChange={() => handleToggle(employee._id)}
                  disabled={loading}
                />
                <span>
                  {employee.firstName} {employee.lastName}
                  {employee.position ? ` - ${employee.position}` : ""}
                  {employee.email ? (
                    <small className="table-subtext">{employee.email}</small>
                  ) : null}
                </span>
              </label>
            ))}
          </div>
        )}

        <div className="mission-form-actions">
          <button
            type="button"
            className="cancel-button"
            onClick={onCancel}
            disabled={loading}
          >
            Annuler
          </button>

          <button type="submit" className="add-button" disabled={loading}>
            {loading ? "Enregistrement..." : "Enregistrer l'affectation"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default MissionAssignments;
