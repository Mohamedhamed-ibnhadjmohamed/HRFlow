export const MISSION_STATUS_VALUES = [
  "planned",
  "in_progress",
  "completed",
  "cancelled",
];

export const MISSION_STATUS_LABELS = {
  planned: "Planifiée",
  in_progress: "En cours",
  completed: "Terminée",
  cancelled: "Annulée",
};

export function formatDateInput(value) {
  if (!value) return "-";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";

  return date.toISOString().slice(0, 10);
}

export function formatDate(value) {
  if (!value) return "-";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleDateString("fr-FR");
}

export function calculateMissionDuration(startDate, endDate) {
  if (!startDate || !endDate) return "-";

  const start = new Date(startDate);
  const end = new Date(endDate);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return "-";

  const millisecondsPerDay = 24 * 60 * 60 * 1000;
  const days = Math.floor((end.getTime() - start.getTime()) / millisecondsPerDay) + 1;

  return days > 0 ? `${days} jour(s)` : "-";
}

export function getMissionEmployeeIds(mission) {
  if (!mission || !Array.isArray(mission.employees)) return [];

  return mission.employees
    .map((employee) =>
      typeof employee === "string" ? employee : employee?._id || ""
    )
    .filter(Boolean);
}

export function getApiErrorMessage(error, fallback) {
  if (error?.response?.status === 401) {
    return "Votre session a expiré. Veuillez vous reconnecter.";
  }

  if (error?.response?.status === 403) {
    return "Accès interdit : permissions insuffisantes.";
  }

  return error?.response?.data?.message || error?.message || fallback;
}
