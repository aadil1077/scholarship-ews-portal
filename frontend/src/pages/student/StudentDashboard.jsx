import { useNavigate } from "react-router-dom";

import { Link } from "react-router-dom";


function StudentDashboard() {
  const navigate = useNavigate();


  const user = JSON.parse(localStorage.getItem("user"));

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-slate-100 p-10">
      <div className="max-w-7xl mx-auto">

        <div
  style={{
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "20px",
    padding: "15px",
    border: "1px solid #ddd",
    borderRadius: "10px",
  }}
>
  <div>
    <h2>Welcome, {user?.email}</h2>

    <p>
      Role: <strong>{user?.role}</strong>
    </p>
  </div>

  <button
    onClick={handleLogout}
    style={{
      padding: "10px 20px",
      border: "none", borderRadius: "8px", background: "#ef4444", color: "white", cursor: "pointer",
    }}
  >
    Logout
  </button>
</div>

        <div className="bg-white rounded-2xl shadow p-8">
          <h2 className="text-2xl font-semibold mb-4">
            Scholarship & EWS Portal
          </h2>
          
          <p>
            You are logged in as a student.
          </p>

          <div
  style={{
    display: "flex",
    gap: "10px",
    marginBottom: "20px",
    marginTop: "20px",
  }}
>
  <Link to="/create-application">
    <button  style={{
    padding: "8px 16px",
    borderRadius: "8px",
    border: "none",
    background: "#FFFF00",
    color: "white",
    cursor: "pointer",
  }}>Create Application</button>
  </Link>

  <Link to="/my-applications">
    <button style={{
    padding: "8px 16px",
    borderRadius: "8px",
    border: "none",
    background: "#3b82f6",
    color: "white",
    cursor: "pointer",
  }}>My Applications</button>
  </Link>
</div>
        </div>

      </div>
    </div>
  );
}

export default StudentDashboard;