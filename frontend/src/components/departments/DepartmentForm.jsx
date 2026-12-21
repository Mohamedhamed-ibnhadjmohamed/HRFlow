import { useState } from "react";

function DepartmentForm({ onCancel, onSave, employees = [], initialData }) {
  const [formData, setFormData] = useState(() => ({
    name: initialData?.name || "",
    description: initialData?.description || "",
    location: initialData?.location || "",
    manager: initialData?.manager?._id || initialData?.manager || "",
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

    if (!formData.name.trim()) {
      setError("Le nom du département est obligatoire.");
      return;
    }

    setLoading(true);

    try {
      const payload = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        location: formData.location.trim(),
        manager: formData.manager || null,
      };

      await onSave(payload);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Erreur lors de l'enregistrement du département."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="department-form-container">
      <h2>
        {initialData ? "Modifier un département" : "Ajouter un département"}
      </h2>

      {error && (
        <p className="login-error" role="alert">
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit}>
        <div className="department-form-grid">
          <div className="form-group">
            <label htmlFor="name">Nom du département *</label>
            <input
              id="name"
              name="name"
              type="text"
              value={formData.name}
              onChange={handleChange}
              placeholder="Exemple : Ressources Humaines"
              required
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="location">Localisation</label>
            <input
              id="location"
              name="location"
              type="text"
              value={formData.location}
              onChange={handleChange}
              placeholder="Exemple : Tunis, Siège"
              disabled={loading}
            />
          </div>

          <div className="form-group form-group-full">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Décrivez le rôle de ce département"
              rows={4}
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="manager">Responsable</label>
            <select
              id="manager"
              name="manager"
              value={formData.manager}
              onChange={handleChange}
              disabled={loading}
            >
              <option value="">Aucun responsable</option>
              {employees.map((employee) => (
                <option key={employee._id} value={employee._id}>
                  {employee.firstName} {employee.lastName}
                  {employee.position ? " - " + employee.position : ""}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="department-form-actions">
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
                : "Ajouter le département"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default DepartmentForm;
