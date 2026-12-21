import { useState } from "react";

const LEAVE_TYPES = [
  { value: "annual", label: "Congé annuel" },
  { value: "sick", label: "Congé maladie" },
  { value: "personal", label: "Congé personnel" },
  { value: "unpaid", label: "Congé sans solde" },
];

function LeaveRequestForm({ onCancel, onSave, employees = [], initialData }) {
  const [formData, setFormData] = useState(() => ({
    employee: initialData?.employee?._id || initialData?.employee || "",
    leaveType: initialData?.leaveType || "annual",
    startDate: initialData?.startDate
      ? new Date(initialData.startDate).toISOString().slice(0, 10)
      : "",
    endDate: initialData?.endDate
      ? new Date(initialData.endDate).toISOString().slice(0, 10)
      : "",
    reason: initialData?.reason || "",
  }));

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    setError("");

    if (!formData.employee) {
      setError("Veuillez sélectionner un employé.");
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

    if (!formData.reason.trim()) {
      setError("Le motif du congé est obligatoire.");
      return;
    }

    setLoading(true);

    try {
      const payload = {
        employee: formData.employee,
        leaveType: formData.leaveType,
        startDate: formData.startDate,
        endDate: formData.endDate,
        reason: formData.reason.trim(),
      };

      await onSave(payload);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Erreur lors de l'enregistrement de la demande."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="leave-form-container">
      <h2>
        {initialData
          ? "Modifier une demande de congé"
          : "Ajouter une demande de congé"}
      </h2>

      {error && (
        <p className="login-error" role="alert">
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit}>
        <div className="leave-form-grid">
          <div className="form-group form-group-full">
            <label htmlFor="employee">Employé *</label>
            <select
              id="employee"
              name="employee"
              value={formData.employee}
              onChange={handleChange}
              required
              disabled={loading || employees.length === 0}
            >
              <option value="">Sélectionner un employé</option>
              {employees.map((employee) => (
                <option key={employee._id} value={employee._id}>
                  {employee.firstName} {employee.lastName}
                  {employee.position ? ` - ${employee.position}` : ""}
                </option>
              ))}
            </select>
            {employees.length === 0 && (
              <small>Aucun employé disponible.</small>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="leaveType">Type de congé *</label>
            <select
              id="leaveType"
              name="leaveType"
              value={formData.leaveType}
              onChange={handleChange}
              required
              disabled={loading}
            >
              {LEAVE_TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="reason">Motif *</label>
            <input
              id="reason"
              name="reason"
              type="text"
              value={formData.reason}
              onChange={handleChange}
              placeholder="Exemple : congé annuel planifié"
              required
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="startDate">Date de début *</label>
            <input
              id="startDate"
              name="startDate"
              type="date"
              value={formData.startDate}
              onChange={handleChange}
              required
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="endDate">Date de fin *</label>
            <input
              id="endDate"
              name="endDate"
              type="date"
              value={formData.endDate}
              onChange={handleChange}
              required
              disabled={loading}
            />
          </div>
        </div>

        <div className="leave-form-actions">
          <button
            type="button"
            className="cancel-button"
            onClick={onCancel}
            disabled={loading}
          >
            Annuler
          </button>

          <button
            type="submit"
            className="add-button"
            disabled={loading || employees.length === 0}
          >
            {loading
              ? "Enregistrement..."
              : initialData
                ? "Enregistrer les modifications"
                : "Ajouter la demande"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default LeaveRequestForm;
