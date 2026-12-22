import {
  MISSION_STATUS_LABELS,
  calculateMissionDuration,
  formatDate,
  formatDateInput,
} from "./missionConstants";

function MissionDetails({ mission, loading = false, canManage = false, onEdit, onClose }) {
  if (loading) {
    return (
      <div className="mission-details-container">
        <p>Chargement des détails de la mission...</p>
      </div>
    );
  }

  if (!mission) {
    return (
      <div className="mission-details-container">
        <p className="empty-message">Mission introuvable.</p>
        <div className="mission-form-actions">
          <button type="button" className="cancel-button" onClick={onClose}>
            Fermer
          </button>
        </div>
      </div>
    );
  }

  const assignedEmployees = Array.isArray(mission.employees)
    ? mission.employees
    : [];

  return (
    <div className="mission-details-container">
      <div className="mission-details-header">
        <div>
          <h2>{mission.title}</h2>
          <span className={`status-badge status-${mission.status}`}>
            {MISSION_STATUS_LABELS[mission.status] || mission.status || "-"}
          </span>
        </div>

        <button type="button" className="cancel-button" onClick={onClose}>
          Fermer
        </button>
      </div>

      <div className="mission-details-grid">
        <div className="mission-details-item mission-details-full">
          <h3>Description</h3>
          <p>{mission.description || "-"}</p>
        </div>

        <div className="mission-details-item">
          <h3>Date de début</h3>
          <p>{formatDateInput(mission.startDate)}</p>
        </div>

        <div className="mission-details-item">
          <h3>Date de fin</h3>
          <p>{formatDateInput(mission.endDate)}</p>
        </div>

        <div className="mission-details-item">
          <h3>Durée</h3>
          <p>{calculateMissionDuration(mission.startDate, mission.endDate)}</p>
        </div>

        <div className="mission-details-item">
          <h3>Créée le</h3>
          <p>{formatDate(mission.createdAt)}</p>
        </div>

        <div className="mission-details-item mission-details-full">
          <h3>Employés affectés ({assignedEmployees.length})</h3>

          {assignedEmployees.length === 0 ? (
            <p>Aucun employé affecté à cette mission.</p>
          ) : (
            <ul className="mission-detail-employees">
              {assignedEmployees.map((employee) => {
                const employeeId =
                  typeof employee === "string" ? employee : employee?._id;

                return (
                  <li key={employeeId || employee}>
                    <strong>
                      {employee.firstName
                        ? `${employee.firstName} ${employee.lastName || ""}`.trim()
                        : "Employé"}
                    </strong>
                    {employee.position ? ` - ${employee.position}` : ""}
                    {employee.email ? (
                      <small className="table-subtext">{employee.email}</small>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {canManage && (
        <div className="mission-form-actions">
          <button type="button" className="action-button" onClick={() => onEdit(mission)}>
            Modifier cette mission
          </button>
        </div>
      )}
    </div>
  );
}

export default MissionDetails;
