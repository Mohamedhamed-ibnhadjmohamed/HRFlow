
import { useEffect, useState } from "react";

function EmployeeForm({ onCancel, onSave, departments = [], initialData }) {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    position: "",
    department: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Initialiser le formulaire avec les données de l'employé
  useEffect(() => {
    setFormData({
      firstName: initialData?.firstName || "",
      lastName: initialData?.lastName || "",
      email: initialData?.email || "",
      phone: initialData?.phone || "",
      position: initialData?.position || "",
      department:
        initialData?.department?._id ||
        initialData?.department ||
        "",
    });

    setError("");
  }, [initialData]);

  // Gérer les changements des champs
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));

    setError("");
  };

  // Valider et envoyer le formulaire
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setError("");

    const requiredFields = [
      formData.firstName,
      formData.lastName,
      formData.email,
      formData.position,
      formData.department,
    ];

    if (requiredFields.some((field) => !field.trim())) {
      setError("Veuillez remplir tous les champs obligatoires.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(formData.email.trim())) {
      setError("Veuillez saisir une adresse email valide.");
      return;
    }

    setLoading(true);

    try {
      await onSave({
        ...formData,
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim(),
        position: formData.position.trim(),
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Erreur lors de l'enregistrement de l'employé."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="employee-form-container">
      <h2>
        {initialData ? "Modifier un employé" : "Ajouter un employé"}
      </h2>

      {error && (
        <p className="login-error" role="alert">
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit}>
        <div className="employee-form-grid">
          <div className="form-group">
            <label htmlFor="firstName">Prénom *</label>
            <input
              id="firstName"
              name="firstName"
              type="text"
              value={formData.firstName}
              onChange={handleChange}
              placeholder="Saisir le prénom"
              required
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="lastName">Nom *</label>
            <input
              id="lastName"
              name="lastName"
              type="text"
              value={formData.lastName}
              onChange={handleChange}
              placeholder="Saisir le nom"
              required
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">Email *</label>
            <input
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="exemple@email.com"
              required
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="phone">Téléphone</label>
            <input
              id="phone"
              name="phone"
              type="tel"
              value={formData.phone}
              onChange={handleChange}
              placeholder="Numéro de téléphone"
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="position">Poste *</label>
            <input
              id="position"
              name="position"
              type="text"
              value={formData.position}
              onChange={handleChange}
              placeholder="Exemple : Développeur"
              required
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="department">Département *</label>
            <select
              id="department"
              name="department"
              value={formData.department}
              onChange={handleChange}
              required
              disabled={loading || departments.length === 0}
            >
              <option value="">
                Sélectionner un département
              </option>

              {departments.map((department) => (
                <option key={department._id} value={department._id}>
                  {department.name}
                </option>
              ))}
            </select>

            {departments.length === 0 && (
              <small>Aucun département disponible.</small>
            )}
          </div>
        </div>

        <div className="employee-form-actions">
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
            disabled={loading || departments.length === 0}
          >
            {loading
              ? "Enregistrement..."
              : initialData
                ? "Enregistrer les modifications"
                : "Ajouter l'employé"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default EmployeeForm;
