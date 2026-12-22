import { useState } from "react";
import {
  MISSION_STATUS_LABELS,
  MISSION_STATUS_VALUES,
  formatDateInput,
  getMissionEmployeeIds,
} from "./missionConstants";

function MissionForm({ onCancel, onSave, employees = [], initialData }) {
  const [formData, setFormData] = useState(() => ({
    title: initialData?.title || "",
    description: initialData?.description || "",
    startDate: formatDateInput(initialData?.startDate) === "-"
      ? ""
      : formatDateInput(initialData?.startDate),
    endDate: formatDateInput(initialData?.endDate) === "-"
      ? ""
      : formatDateInput(initialData?.endDate),
    status: initialData?.status || "planned",
    employees: getMissionEmployeeIds(initialData),
  }));

  const [employeeSearch, setEmployeeSearch] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));

    setError("");
  };

  const handleEmployeeToggle = (employeeId) => {
    setFormData((previousData) => {
      const alreadySelected = previousData.employees.includes(employeeId);

      return {
        ...previousData,
        employees: alreadySelected
          ? previousData.employees.filter((id) => id !== employeeId)
          : [...previousData.employees, employeeId],
      };
    });

    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (loading) return;

    setError("");

    if (!formData.title.trim() || !formData.description.trim()) {
      setError("Le titre et la description de la mission sont obligatoires.");
      return;
    }

    if (!formData.startDate || !formData.endDate) {
      setError("Veuillez renseigner les dates de début et de fin.");
      return;
    }

    if (new Date(formData.endDate) < new Date(formData.startDate)) {
      setError("La date de fin doit être postérieure ou égale à la date de début.");
      return;
    }

    if (!MISSION_STATUS_VALUES.includes(formData.status)) {
      setError("Le statut sélectionné n'est pas valide.");
      return;
    }

    setLoading(true);

    try {
      await onSave({
        title: formData.title.trim(),
        description: formData.description.trim(),
        startDate: formData.startDate,
        endDate: formData.endDate,
        status: formData.status,
        employees: formData.employees,
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Erreur lors de l'enregistrement de la mission."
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
    <div className="mission-form-container">
      <h2>
        {initialData ? "Modifier une mission" : "Ajouter une mission"}
      </h2>

      {error && (
        <p className="login-error" role="alert">
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit}>
        <div className="mission-form-grid">
          <div className="form-group form-group-full">
            <label htmlFor="mission-title">Titre *</label>
            <input
              id="mission-title"
              name="title"
              type="text"
              value={formData.title}
              onChange={handleChange}
              placeholder="Exemple : Migration du système RH"
              required
              disabled={loading}
            />
          </div>

          <div className="form-group form-group-full">
            <label htmlFor="mission-description">Description *</label>
            <textarea
              id="mission-description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Décrivez les objectifs de la mission"
              rows="4"
              required
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="mission-start-date">Date de début *</label>
            <input
              id="mission-start-date"
              name="startDate"
              type="date"
              value={formData.startDate}
              onChange={handleChange}
              required
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="mission-end-date">Date de fin *</label>
            <input
              id="mission-end-date"
              name="endDate"
              type="date"
              value={formData.endDate}
              onChange={handleChange}
              required
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="mission-status">Statut *</label>
            <select
              id="mission-status"
              name="status"
              value={formData.status}
              onChange={handleChange}
              required
              disabled={loading}
            >
              {MISSION_STATUS_VALUES.map((status) => (
                <option key={status} value={status}>
                  {MISSION_STATUS_LABELS[status]}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group form-group-full">
            <label htmlFor="mission-employee-search">
              Employés affectés ({formData.employees.length})
            </label>
            <input
              id="mission-employee-search"
              type="search"
              value={employeeSearch}
              onChange={(event) => setEmployeeSearch(event.target.value)}
              placeholder="Rechercher un employé à affecter..."
              disabled={loading}
            />

            {employees.length === 0 ? (
              <small>Aucun employé disponible pour l'affectation.</small>
            ) : visibleEmployees.length === 0 ? (
              <small>Aucun employé ne correspond à cette recherche.</small>
            ) : (
              <div className="mission-employee-grid">
                {visibleEmployees.map((employee) => (
                  <label
                    className="mission-employee-option"
                    key={employee._id}
                    htmlFor={`mission-form-employee-${employee._id}`}
                  >
                    <input
                      id={`mission-form-employee-${employee._id}`}
                      type="checkbox"
                      checked={formData.employees.includes(employee._id)}
                      onChange={() => handleEmployeeToggle(employee._id)}
                      disabled={loading}
                    />
                    <span>
                      {employee.firstName} {employee.lastName}
                      {employee.position ? ` - ${employee.position}` : ""}
                    </span>
                  </label>
                ))}
              </div>
            )}
          </div>
        </div>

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
            {loading
              ? "Enregistrement..."
              : initialData
                ? "Enregistrer les modifications"
                : "Ajouter la mission"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default MissionForm;
