import { Navigate } from "react-router-dom";

function StudentRoute({ children }) {
  const user = JSON.parse(localStorage.getItem("user"));

  if (!user || user.role !== "student") {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default StudentRoute;
