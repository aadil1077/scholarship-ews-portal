import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

import AdminDashboard from "./pages/admin/AdminDashboard";
import StudentDashboard from "./pages/student/StudentDashboard";

import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";
import StudentRoute from "./components/StudentRoute";

import CreateApplication from "./pages/student/CreateApplication";

import MyApplications from "./pages/student/MyApplications";

// import ApplicationDetails from "./pages/admin/ApplicationDetails";

import AdminApplicationDetails from "./pages/admin/AdminApplicationDetails";

import AdminProfile from "./pages/admin/AdminProfile";

import AIChatbot from "./components/AIChatbot";
function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" />

      <Routes>
        {/* Default Route */}
        <Route path="/" element={<Navigate to="/login" />} />

        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Admin Dashboard */}
        <Route
          path="/admin-dashboard"
          element={
            <ProtectedRoute>
              <AdminRoute>
                <AdminDashboard />
              </AdminRoute>
            </ProtectedRoute>
          }
        />

        {/* Student Dashboard */}
        <Route
          path="/student-dashboard"
          element={
            <ProtectedRoute>
              <StudentRoute>
                <StudentDashboard />
              </StudentRoute>
            </ProtectedRoute>
          }
        />

        <Route
          path="/create-application"
          element={
            <ProtectedRoute>
              <StudentRoute>
                <CreateApplication />
              </StudentRoute>
            </ProtectedRoute>
          }
        />

        <Route
            path="/my-applications"
            element={<MyApplications />}
          />

          {/* <Route
            path="/admin/application/:id"
            element={<ApplicationDetails />}
          /> */}

          <Route
  path="/admin/application/:id"
  element={<AdminApplicationDetails />}
/>

        <Route
  path="/admin-profile"
  element={
    <ProtectedRoute>
      <AdminRoute>
        <AdminProfile />
      </AdminRoute>
    </ProtectedRoute>
  }
/>
  
      </Routes>
      <AIChatbot />
    </BrowserRouter>
  );
}

export default App;