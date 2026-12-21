import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import LeaveRequestForm from "../../components/leaveRequests/LeaveRequestForm";
import api from "../../services/api";

const LEAVE_TYPE_LABELS = {
  annual: "Congé annuel",
  sick: "Congé maladie",
  personal: "Congé personnel",
  unpaid: "Congé sans solde",
};

const STATUS_LABELS = {
  pending: "En attente",
  approved: "Approuvée",
  rejected: "Refusée",
};

const STATUS_VALUES = ["pending", "approved", "rejected"];

function LeaveRequests() {
  const { user } = useSelector((state) => state.auth);
  const isAdmin = user?.role === "admin";

  const [leaveRequests, setLeaveRequests] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [startDateFilter, setStartDateFilter] = useState("");
  const [endDateFilter, setEndDateFilter] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchLeaveRequests = async () => {
    const response = await api.get("/leave-requests");
    setLeaveRequests(response.data.leaveRequests || []);
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError("");

        const requestsResponse = await api.get("/leave-requests");
        setLeaveRequests(requestsResponse.data.leaveRequests || []);

        if (isAdmin) {
          const employeesResponse = await api.get("/employees");
          setEmployees(employeesResponse.data.employees || []);
        }
      } catch (err) {
        if (err.response?.status === 401) {
          setError("Votre session a expiré. Veuillez vous reconnecter.");
        } else {
          setError(
            err.response?.data?.message ||
              "Impossible de charger les demandes de congé."
          );
        }
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [isAdmin]);

  const handleSave = async (requestData) => {
    setError("");
    setSuccess("");

    if (selectedRequest) {
      await api.put(`/leave-requests/${selectedRequest._id}`, requestData);
      setSuccess("Demande de congé modifiée avec succès.");
    } else {
      await api.post("/leave-requests", requestData);
      setSuccess("Demande de congé créée avec succès.");
    }

    await fetchLeaveRequests();
    setShowForm(false);
    setSelectedRequest(null);
  };

  const handleEdit = (request) => {
    setSelectedRequest(request);
    setShowForm(true);
    setError("");
    setSuccess("");
  };

  const handleDelete = async (request) => {
    const employeeName = `${request.employee?.firstName || ""} ${request.employee?.lastName || ""}`.trim();
    const confirmed = window.confirm(
      `Voulez-vous vraiment supprimer la demande${employeeName ? ` de ${employeeName}` : ""} ?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");
      await api.delete(`/leave-requests/${request._id}`);
      await fetchLeaveRequests();
      setSuccess("Demande de congé supprimée avec succès.");
    } catch (err) {
      setError(
        err.response?.status === 401
          ? "Votre session a expiré. Veuillez vous reconnecter."
          : err.response?.status === 403
            ? "Accès interdit : permissions insuffisantes."
            : err.response?.data?.message ||
              "Erreur lors de la suppression de la demande."
      );
    }
  };

  const handleStatusChange = async (request, status) => {
    if (!window.confirm(`Voulez-vous vraiment passer cette demande en "${STATUS_LABELS[status]}" ?`)) {
      return;
    }

    try {
      setError("");
      setSuccess("");
      await api.put(`/leave-requests/${request._id}`, { status });
      await fetchLeaveRequests();
      setSuccess(`Demande ${STATUS_LABELS[status].toLowerCase()} avec succès.`);
    } catch (err) {
      setError(
        err.response?.status === 401
          ? "Votre session a expiré. Veuillez vous reconnecter."
          : err.response?.status === 403
            ? "Accès interdit : permissions insuffisantes."
            : err.response?.data?.message ||
              "Erreur lors de la mise à jour du statut."
      );
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setSelectedRequest(null);
    setError("");
  };

  const resetFilters = () => {
    setSearch("");
    setTypeFilter("");
    setStatusFilter("");
    setStartDateFilter("");
    setEndDateFilter("");
  };

  const filteredRequests = leaveRequests.filter((request) => {
    const searchValue = search.toLowerCase().trim();
    const employeeName =
      `${request.employee?.firstName || ""} ${request.employee?.lastName || ""}`
        .trim()
        .toLowerCase();

    const matchesSearch =
      !searchValue ||
      employeeName.includes(searchValue) ||
      (request.employee?.email || "").toLowerCase().includes(searchValue);

    const matchesType = !typeFilter || request.leaveType === typeFilter;
    const matchesStatus = !statusFilter || request.status === statusFilter;

    const startDate = new Date(request.startDate);
    const endDate = new Date(request.endDate);
    const matchesStartDate =
      !startDateFilter || startDate >= new Date(startDateFilter);
    const matchesEndDate = !endDateFilter || endDate <= new Date(endDateFilter);

    return (
      matchesSearch &&
      matchesType &&
      matchesStatus &&
      matchesStartDate &&
      matchesEndDate
    );
  });

  const formatDate = (value) => {
    if (!value) return "-";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "-";
    return date.toLocaleDateString("fr-FR");
  };

  const formatDateInput = (value) => {
    if (!value) return "-";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "-";
    return date.toISOString().slice(0, 10);
  };

  const calculateDays = (startDate, endDate) => {
    if (!startDate || !endDate) return "-";
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return "-";

    const millisecondsPerDay = 24 * 60 * 60 * 1000;
    const days =
      Math.floor((end.getTime() - start.getTime()) / millisecondsPerDay) + 1;
    return days > 0 ? days : "-";
  };

  return (
    <div className="page">
      <div className="leave-requests-header">
        <div>
          <h1>Gestion des demandes de congé</h1>
          <p>Consultez et gérez les demandes de congé des employés.</p>
        </div>

        {isAdmin && !showForm && (
          <button
            className="add-button"
            onClick={() => {
              setSelectedRequest(null);
              setShowForm(true);
              setError("");
              setSuccess("");
            }}
          >
            + Ajouter une demande
          </button>
        )}
      </div>

      {error && <p className="login-error">{error}</p>}
      {success && <p className="form-success">{success}</p>}

      {loading ? (
        <p>Chargement des demandes de congé...</p>
      ) : showForm && isAdmin ? (
        <LeaveRequestForm
          key={selectedRequest?._id || "new"}
          employees={employees}
          initialData={selectedRequest}
          onCancel={handleCancel}
          onSave={handleSave}
        />
      ) : (
        <>
          <div className="leave-filters">
            <div className="form-group">
              <label htmlFor="leave-search">Rechercher</label>
              <input
                id="leave-search"
                type="text"
                placeholder="Nom, prénom ou email de l'employé..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setSuccess("");
                }}
              />
            </div>

            <div className="form-group">
              <label htmlFor="leave-type-filter">Type de congé</label>
              <select
                id="leave-type-filter"
                value={typeFilter}
                onChange={(e) => {
                  setTypeFilter(e.target.value);
                  setSuccess("");
                }}
              >
                <option value="">Tous les types</option>
                {Object.entries(LEAVE_TYPE_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="leave-status-filter">Statut</label>
              <select
                id="leave-status-filter"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setSuccess("");
                }}
              >
                <option value="">Tous les statuts</option>
                {STATUS_VALUES.map((status) => (
                  <option key={status} value={status}>
                    {STATUS_LABELS[status]}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="leave-start-filter">Du</label>
              <input
                id="leave-start-filter"
                type="date"
                value={startDateFilter}
                onChange={(e) => {
                  setStartDateFilter(e.target.value);
                  setSuccess("");
                }}
              />
            </div>

            <div className="form-group">
              <label htmlFor="leave-end-filter">Au</label>
              <input
                id="leave-end-filter"
                type="date"
                value={endDateFilter}
                onChange={(e) => {
                  setEndDateFilter(e.target.value);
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

          <p className="leave-count">
            {filteredRequests.length} demande(s) trouvée(s) sur{" "}
            {leaveRequests.length}
          </p>

          <div className="leave-table-container">
            <table className="leave-table">
              <thead>
                <tr>
                  <th>Employé</th>
                  <th>Type de congé</th>
                  <th>Date de début</th>
                  <th>Date de fin</th>
                  <th>Jours</th>
                  <th>Motif</th>
                  <th>Statut</th>
                  <th>Créée le</th>
                  {isAdmin && <th>Actions</th>}
                </tr>
              </thead>

              <tbody>
                {filteredRequests.length === 0 ? (
                  <tr>
                    <td colSpan={isAdmin ? 9 : 8} className="empty-message">
                      {leaveRequests.length === 0
                        ? "Aucune demande de congé enregistrée pour le moment."
                        : "Aucune demande ne correspond aux critères."}
                    </td>
                  </tr>
                ) : (
                  filteredRequests.map((request) => (
                    <tr key={request._id}>
                      <td>
                        {`${request.employee?.firstName || ""} ${request.employee?.lastName || ""}`.trim() ||
                          "-"}
                        {request.employee?.email && (
                          <small className="table-subtext">
                            {request.employee.email}
                          </small>
                        )}
                      </td>
                      <td>
                        {LEAVE_TYPE_LABELS[request.leaveType] || "-"}
                      </td>
                      <td>{formatDateInput(request.startDate)}</td>
                      <td>{formatDateInput(request.endDate)}</td>
                      <td>
                        {calculateDays(request.startDate, request.endDate)}
                      </td>
                      <td>{request.reason || "-"}</td>
                      <td>
                        <span className={`status-badge status-${request.status}`}>
                          {STATUS_LABELS[request.status] || request.status || "-"}
                        </span>
                      </td>
                      <td>{formatDate(request.createdAt)}</td>
                      {isAdmin && (
                        <td>
                          <div className="table-actions">
                            <button
                              className="action-button"
                              onClick={() => handleEdit(request)}
                            >
                              Modifier
                            </button>

                            {request.status !== "approved" && (
                              <button
                                className="action-button"
                                onClick={() =>
                                  handleStatusChange(request, "approved")
                                }
                              >
                                Approuver
                              </button>
                            )}

                            {request.status !== "rejected" && (
                              <button
                                className="action-button"
                                onClick={() =>
                                  handleStatusChange(request, "rejected")
                                }
                              >
                                Refuser
                              </button>
                            )}

                            <button
                              className="delete-button"
                              onClick={() => handleDelete(request)}
                            >
                              Supprimer
                            </button>
                          </div>
                        </td>
                      )}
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

export default LeaveRequests;
