import { useEffect, useState } from "react";
import { useSelector } from "react-redux";

import MissionForm from "../../components/missions/MissionForm";
import MissionAssignments from "../../components/missions/MissionAssignments";
import MissionDetails from "../../components/missions/MissionDetails";
import {
  MISSION_STATUS_LABELS,
  MISSION_STATUS_VALUES,
  calculateMissionDuration,
  formatDate,
  formatDateInput,
  getApiErrorMessage,
  getMissionEmployeeIds,
} from "../../components/missions/missionConstants";
import api from "../../services/api";

function Missions() {
  const { user } = useSelector((state) => state.auth);
  const isAdmin = user?.role === "admin";

  const [missions, setMissions] = useState([]);
  const [employees, setEmployees] = useState([]);

  const [showForm, setShowForm] = useState(false);
  const [selectedMission, setSelectedMission] = useState(null);

  const [showAssignments, setShowAssignments] = useState(false);
  const [assignmentMission, setAssignmentMission] = useState(null);

  const [showDetails, setShowDetails] = useState(false);
  const [detailsMission, setDetailsMission] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [employeeFilter, setEmployeeFilter] = useState("");
  const [startDateFilter, setStartDateFilter] = useState("");
  const [endDateFilter, setEndDateFilter] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchMissions = async () => {
    const response = await api.get("/missions");
    setMissions(response.data.missions || []);
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError("");

        const missionsResponse = await api.get("/missions");
        setMissions(missionsResponse.data.missions || []);

        if (isAdmin) {
          const employeesResponse = await api.get("/employees");
          setEmployees(employeesResponse.data.employees || []);
        }
      } catch (err) {
        setError(getApiErrorMessage(err, "Impossible de charger les missions."));
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [isAdmin]);

  const openCreateForm = () => {
    setError("");
    setSuccess("");
    setShowDetails(false);
    setDetailsMission(null);
    setShowAssignments(false);
    setAssignmentMission(null);
    setSelectedMission(null);
    setShowForm(true);
  };

  const handleEdit = (mission) => {
    setError("");
    setSuccess("");
    setShowDetails(false);
    setDetailsMission(null);
    setShowAssignments(false);
    setAssignmentMission(null);
    setSelectedMission(mission);
    setShowForm(true);
  };

  const handleCancelForm = () => {
    setShowForm(false);
    setSelectedMission(null);
    setError("");
  };

  const handleSave = async (missionData) => {
    setError("");
    setSuccess("");

    const response = selectedMission
      ? await api.put(`/missions/${selectedMission._id}`, missionData)
      : await api.post("/missions", missionData);

    await fetchMissions();

    setSuccess(
      response.data.message ||
        (selectedMission
          ? "Mission modifiée avec succès."
          : "Mission créée avec succès.")
    );
    setShowForm(false);
    setSelectedMission(null);
  };

  const handleDelete = async (mission) => {
    const confirmed = window.confirm(
      `Voulez-vous vraiment supprimer la mission "${mission.title}" ?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      const response = await api.delete(`/missions/${mission._id}`);
      await fetchMissions();
      setSuccess(response.data.message || "Mission supprimée avec succès.");
    } catch (err) {
      setError(getApiErrorMessage(err, "Erreur lors de la suppression de la mission."));
    }
  };

  const handleStatusChange = async (mission, status) => {
    if (mission.status === status) return;

    const confirmed = window.confirm(
      `Voulez-vous vraiment passer la mission en "${MISSION_STATUS_LABELS[status]}" ?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      const response = await api.put(`/missions/${mission._id}`, { status });
      await fetchMissions();
      setSuccess(response.data.message || "Statut de la mission mis à jour.");
    } catch (err) {
      setError(getApiErrorMessage(err, "Erreur lors de la mise à jour du statut."));
    }
  };

  const handleAssign = (mission) => {
    setError("");
    setSuccess("");
    setShowForm(false);
    setSelectedMission(null);
    setShowDetails(false);
    setDetailsMission(null);
    setAssignmentMission(mission);
    setShowAssignments(true);
  };

  const handleCancelAssignments = () => {
    setShowAssignments(false);
    setAssignmentMission(null);
    setError("");
  };

  const handleAssignmentSave = async (employeeIds) => {
    setError("");
    setSuccess("");

    const response = await api.put(`/missions/${assignmentMission._id}`, {
      employees: employeeIds,
    });

    await fetchMissions();
    setSuccess(response.data.message || "Affectation enregistrée avec succès.");
    setShowAssignments(false);
    setAssignmentMission(null);
  };

  const handleDetails = async (mission) => {
    setError("");
    setSuccess("");
    setShowForm(false);
    setSelectedMission(null);
    setShowAssignments(false);
    setAssignmentMission(null);
    setShowDetails(true);
    setDetailsMission(null);
    setDetailsLoading(true);

    try {
      const response = await api.get(`/missions/${mission._id}`);
      setDetailsMission(response.data.mission || null);
    } catch (err) {
      setShowDetails(false);
      setError(
        getApiErrorMessage(err, "Impossible de charger les détails de la mission.")
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleCloseDetails = () => {
    setShowDetails(false);
    setDetailsMission(null);
    setError("");
  };

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("");
    setEmployeeFilter("");
    setStartDateFilter("");
    setEndDateFilter("");
  };

  const employeeOptions = Array.from(
    new Map(
      [
        ...employees,
        ...missions.flatMap((mission) =>
          Array.isArray(mission.employees)
            ? mission.employees.filter(
                (employee) => employee && typeof employee !== "string"
              )
            : []
        ),
      ]
        .filter((employee) => employee?._id)
        .map((employee) => [employee._id, employee])
    ).values()
  );

  const filteredMissions = missions.filter((mission) => {
    const searchValue = search.toLowerCase().trim();
    const employeeNames = (mission.employees || [])
      .map((employee) =>
        [
          employee?.firstName || "",
          employee?.lastName || "",
          employee?.email || "",
          employee?.position || "",
        ]
          .join(" ")
          .trim()
          .toLowerCase()
      )
      .join(" ");

    const matchesSearch =
      !searchValue ||
      (mission.title || "").toLowerCase().includes(searchValue) ||
      (mission.description || "").toLowerCase().includes(searchValue) ||
      employeeNames.includes(searchValue);

    const matchesStatus = !statusFilter || mission.status === statusFilter;

    const assignedEmployeeIds = getMissionEmployeeIds(mission);
    const matchesEmployee =
      !employeeFilter || assignedEmployeeIds.includes(employeeFilter);

    const startDate = new Date(mission.startDate);
    const endDate = new Date(mission.endDate);
    const matchesStartDate =
      !startDateFilter || endDate >= new Date(startDateFilter);
    const matchesEndDate =
      !endDateFilter || startDate <= new Date(endDateFilter);

    return (
      matchesSearch &&
      matchesStatus &&
      matchesEmployee &&
      matchesStartDate &&
      matchesEndDate
    );
  });

  const isPanelOpen = showForm || showAssignments || showDetails;

  return (
    <div className="page">
      <div className="missions-header">
        <div>
          <h1>Gestion des missions</h1>
          <p>Consultez et gérez les missions professionnelles.</p>
        </div>

        {isAdmin && !isPanelOpen && (
          <button type="button" className="add-button" onClick={openCreateForm}>
            + Ajouter une mission
          </button>
        )}
      </div>

      {error && <p className="login-error">{error}</p>}
      {success && <p className="form-success">{success}</p>}

      {loading ? (
        <p>Chargement des missions...</p>
      ) : showForm && isAdmin ? (
        <MissionForm
          key={selectedMission?._id || "new"}
          employees={employees}
          initialData={selectedMission}
          onCancel={handleCancelForm}
          onSave={handleSave}
        />
      ) : showAssignments && isAdmin ? (
        <MissionAssignments
          key={assignmentMission?._id || "new"}
          mission={assignmentMission}
          employees={employees}
          onCancel={handleCancelAssignments}
          onSave={handleAssignmentSave}
        />
      ) : showDetails ? (
        <MissionDetails
          mission={detailsMission}
          loading={detailsLoading}
          canManage={isAdmin}
          onEdit={handleEdit}
          onClose={handleCloseDetails}
        />
      ) : (
        <>
          <div className="mission-filters">
            <div className="form-group">
              <label htmlFor="mission-search">Rechercher</label>
              <input
                id="mission-search"
                type="text"
                placeholder="Titre, description ou employé..."
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setSuccess("");
                }}
              />
            </div>

            <div className="form-group">
              <label htmlFor="mission-status-filter">Statut</label>
              <select
                id="mission-status-filter"
                value={statusFilter}
                onChange={(event) => {
                  setStatusFilter(event.target.value);
                  setSuccess("");
                }}
              >
                <option value="">Tous les statuts</option>
                {MISSION_STATUS_VALUES.map((status) => (
                  <option key={status} value={status}>
                    {MISSION_STATUS_LABELS[status]}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="mission-employee-filter">Employé</label>
              <select
                id="mission-employee-filter"
                value={employeeFilter}
                onChange={(event) => {
                  setEmployeeFilter(event.target.value);
                  setSuccess("");
                }}
              >
                <option value="">Tous les employés</option>
                {employeeOptions.map((employee) => (
                  <option key={employee._id} value={employee._id}>
                    {employee.firstName} {employee.lastName}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="mission-start-filter">Du</label>
              <input
                id="mission-start-filter"
                type="date"
                value={startDateFilter}
                onChange={(event) => {
                  setStartDateFilter(event.target.value);
                  setSuccess("");
                }}
              />
            </div>

            <div className="form-group">
              <label htmlFor="mission-end-filter">Au</label>
              <input
                id="mission-end-filter"
                type="date"
                value={endDateFilter}
                onChange={(event) => {
                  setEndDateFilter(event.target.value);
                  setSuccess("");
                }}
              />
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

          <p className="mission-count">
            {filteredMissions.length} mission(s) trouvée(s) sur {missions.length}
          </p>

          <div className="mission-table-container">
            <table className="mission-table">
              <thead>
                <tr>
                  <th>Titre</th>
                  <th>Description</th>
                  <th>Dates</th>
                  <th>Durée</th>
                  <th>Employés</th>
                  <th>Statut</th>
                  <th>Créée le</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredMissions.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="empty-message">
                      {missions.length === 0
                        ? "Aucune mission enregistrée pour le moment."
                        : "Aucune mission ne correspond aux critères."}
                    </td>
                  </tr>
                ) : (
                  filteredMissions.map((mission) => {
                    const assignedEmployees = Array.isArray(mission.employees)
                      ? mission.employees
                      : [];

                    return (
                      <tr key={mission._id}>
                        <td>{mission.title || "-"}</td>
                        <td>{mission.description || "-"}</td>
                        <td>
                          <span>Du {formatDateInput(mission.startDate)}</span>
                          <small className="table-subtext">
                            Au {formatDateInput(mission.endDate)}
                          </small>
                        </td>
                        <td>
                          {calculateMissionDuration(
                            mission.startDate,
                            mission.endDate
                          )}
                        </td>
                        <td>
                          {assignedEmployees.length === 0
                            ? "-"
                            : assignedEmployees.map((employee) => {
                                const employeeId =
                                  typeof employee === "string"
                                    ? employee
                                    : employee?._id;

                                return (
                                  <span key={employeeId || employee}>
                                    {employee.firstName
                                      ? `${employee.firstName} ${employee.lastName || ""}`.trim()
                                      : "Employé"}
                                    <small className="table-subtext">
                                      {employee.position || ""}
                                    </small>
                                  </span>
                                );
                              })}
                        </td>
                        <td>
                          <span className={`status-badge status-${mission.status}`}>
                            {MISSION_STATUS_LABELS[mission.status] ||
                              mission.status ||
                              "-"}
                          </span>
                        </td>
                        <td>{formatDate(mission.createdAt)}</td>
                        <td>
                          <div className="table-actions">
                            <button
                              type="button"
                              className="action-button"
                              onClick={() => handleDetails(mission)}
                            >
                              Détails
                            </button>

                            {isAdmin && (
                              <>
                                <button
                                  type="button"
                                  className="action-button"
                                  onClick={() => handleEdit(mission)}
                                >
                                  Modifier
                                </button>

                                <button
                                  type="button"
                                  className="action-button"
                                  onClick={() => handleAssign(mission)}
                                >
                                  Affecter
                                </button>

                                <select
                                  className="mission-status-select"
                                  aria-label={`Changer le statut de ${mission.title}`}
                                  value={mission.status || "planned"}
                                  onChange={(event) =>
                                    handleStatusChange(
                                      mission,
                                      event.target.value
                                    )
                                  }
                                >
                                  {MISSION_STATUS_VALUES.map((status) => (
                                    <option key={status} value={status}>
                                      {MISSION_STATUS_LABELS[status]}
                                    </option>
                                  ))}
                                </select>

                                <button
                                  type="button"
                                  className="delete-button"
                                  onClick={() => handleDelete(mission)}
                                >
                                  Supprimer
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

export default Missions;
