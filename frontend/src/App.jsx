import { Routes, Route, Navigate } from "react-router-dom";

import MainLayout from "./components/layout/MainLayout";
import ProtectedRoute from "./components/common/ProtectedRoute";

import Register from "./pages/auth/Register";
import Login from "./pages/auth/Login";

import Dashboard from "./pages/dashboard/dashboard";
import Employees from "./pages/employees/Employees";
import Departments from "./pages/departments/departments";
import LeaveRequests from "./pages/leaveRequests/leaveRequests";
import Missions from "./pages/missions/missions";


function App() {
  return (
    <Routes>
      {/* Page publique */}
      <Route path="/login" element={<Login />} />

      <Route path="/register" element={<Register />} />

      {/* Routes privées */}
      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route
            path="/"
            element={<Navigate to="/dashboard" replace />}
          />

          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/employees" element={<Employees />} />
          <Route path="/departments" element={<Departments />} />
          <Route path="/leave-requests" element={<LeaveRequests />} />
          <Route path="/missions" element={<Missions />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default App;