import { Navigate, Route, Routes } from "react-router-dom";
import DashboardPage from "../../pages/DashboardPage";
import EditorPage from "../../pages/EditorPage";
import BranchHistoryPage from "../../pages/BranchHistoryPage";

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/dashboard" element={<DashboardPage />} />
      <Route
        path="/resumes/:resumeId/branches/:branchId/commits/:commitId"
        element={<EditorPage />}
      />
      <Route
        path="/resumes/:resumeId/branches/:branchId"
        element={<EditorPage />}
      />
      <Route
        path="/resumes/:resumeId/history"
        element={<BranchHistoryPage />}
      />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
