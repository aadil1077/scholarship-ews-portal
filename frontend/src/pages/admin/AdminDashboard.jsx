import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAllApplications, getAnalytics, } from "../../api/adminApi";
import { connectSocket } from "../../services/socket";
import { useNavigate } from "react-router-dom";
import AdminSidebar from "../../components/AdminSidebar";

function AdminDashboard() {
  const [applications, setApplications] = useState([]);
  const [analytics, setAnalytics] = useState(null);

  const navigate = useNavigate();
  
  const user = JSON.parse(localStorage.getItem("user"));


  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");

  const [currentPage, setCurrentPage] = useState(1); 
  const applicationsPerPage = 5;

  const [suggestions, setSuggestions] = useState([]);

//   const handleLogout = () => {
//   localStorage.removeItem("token");
//   localStorage.removeItem("user");

//   navigate("/login");
// };

  useEffect(() => {
  fetchApplications();
  fetchAnalytics();

  
  const token = localStorage.getItem("token");

  connectSocket(token, (message) => {
    console.log("LIVE UPDATE:", message);

    if (message.type === "new_application") {
      fetchApplications();
      fetchAnalytics();

      // alert("New Application Received");
    }
  });
}, []);

useEffect(() => {
  setCurrentPage(1);
}, [search, statusFilter, typeFilter]);
  const fetchApplications = async () => {
    try {
      const data = await getAllApplications();

      console.log("DATA RECEIVED:", data);

            setApplications(data);
    } catch (error) {
      console.error("ERROR:", error);
    }
  };

  const fetchAnalytics = async () => {
  try {
    const data = await getAnalytics();

    console.log("ANALYTICS", data);

    setAnalytics(data);
  } catch (error) {
    console.error(error);
  }
};

const statusData = analytics
  ? [
      {
        name: "Approved",
        value: analytics.by_status?.approved || 0,
      },
      {
        name: "Pending",
        value: analytics.by_status?.pending || 0,
      },
      {
        name: "Rejected",
        value: analytics.by_status?.rejected || 0,
      },
    ]
  : [];

const trendData = analytics?.trend || [];

const COLORS = [
  "#10B981",
  "#F59E0B",
  "#EF4444",
];

const filteredApplications = applications.filter((app) => {
    const matchName =
      app.full_name
        ?.toLowerCase()
        .includes(search.toLowerCase());

    const matchStatus =
      !statusFilter || app.status === statusFilter;

    const matchType =
      !typeFilter ||
      app.application_type === typeFilter;

    return (
      matchName &&
      matchStatus &&
      matchType
    );
  });

  const totalPages = Math.ceil(
  filteredApplications.length /
    applicationsPerPage
);

const indexOfLast =
  currentPage * applicationsPerPage;

const indexOfFirst =
  indexOfLast - applicationsPerPage;

const currentApplications =
  filteredApplications.slice(
    indexOfFirst,
    indexOfLast
  );

  const getAIInsight = () => {
  if (!analytics) return "";

  const approved =
    analytics.by_status?.approved || 0;

  const pending =
    analytics.by_status?.pending || 0;

  const rejected =
    analytics.by_status?.rejected || 0;

  const total =
    analytics.total_applications || 0;

  const approvalRate =
    total > 0
      ? ((approved / total) * 100).toFixed(1)
      : 0;

  if (pending > approved) {
    return `High number of pending applications (${pending}). Additional review may be required. Approval rate is ${approvalRate}%.`;
  }

  if (approved > rejected) {
    return `Most applications are being approved. Current approval rate is ${approvalRate}%.`;
  }

  return `Application rejection rate is increasing. Further verification of submissions is recommended.`;
};

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f8fafc", }}>
    
    <AdminSidebar />
    <div style={{ flex: 1, padding: "30px",}}>
      <h2>Admin Dashboard</h2>
      <div style={{ display: "flex", gap: "15px", position: "relative", flexWrap: "wrap", marginBottom: "25px", padding: "20px", background: "#fff", borderRadius: "12px", boxShadow: "0 2px 8px rgba(0,0,0,0.08)", }} ><input
  type="text"
  placeholder="🔍 AI Search Student..."
  value={search}
  onChange={(e) => {
    const value = e.target.value;

    setSearch(value);

    if (value.trim() === "") {
      setSuggestions([]);
      return;
    }

    const filtered = applications
      .filter((app) =>
        app.full_name
          ?.toLowerCase()
          .includes(value.toLowerCase())
      )
      .slice(0, 5);

    setSuggestions(filtered);
  }}
  style={{
    flex: 1,
    minWidth: "250px",
    padding: "10px",
    border: "1px solid #ddd",
    borderRadius: "8px",
  }}
/>
{suggestions.length > 0 && (
  <div
    style={{
      position: "absolute",
      background: "#fff",
      width: "300px",
      borderRadius: "10px",
      boxShadow: "0 4px 15px rgba(0,0,0,0.15)",
      marginTop: "5px",
      zIndex: 999,
    }}
  >
    {suggestions.map((item) => (
      <div
        key={item.id}
        onClick={() => {
          setSearch(item.full_name);
          setSuggestions([]);
        }}
        style={{
          padding: "10px",
          cursor: "pointer",
          borderBottom: "1px solid #eee",
        }}
      >
        🤖 {item.full_name}
      </div>
    ))}
  </div>
)}
      <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ padding: "10px", borderRadius: "8px", border: "1px solid #ddd", }} > <option value="">All Status</option> <option value="pending">Pending</option> <option value="verified">Verified</option> <option value="approved">Approved</option> <option value="rejected">Rejected</option> </select> <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} style={{ padding: "10px", borderRadius: "8px", border: "1px solid #ddd", }} > <option value="">All Types</option> <option value="scholarship">Scholarship</option> <option value="ews">EWS</option> </select> <button onClick={() => { setSearch(""); setStatusFilter(""); setTypeFilter(""); }} style={{ padding: "10px 15px", border: "none", borderRadius: "8px", background: "#ef4444", color: "white", cursor: "pointer", }} > Clear Filters </button> </div>
      <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "20px",
            padding: "15px 20px",
            background: "#fff",
            borderRadius: "10px",
            boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
          }}
        >
          <div>
            <h2
  style={{
    margin: 0,
    color: "#1e293b",
  }}
>
  Welcome Back 👋
</h2>

<p
  style={{
    marginTop: "8px",
    color: "#64748b",
  }}
>
  {user?.email}
</p>

<p
  style={{
    color: "#3b82f6",
    fontWeight: "600",
  }}
>
  {user?.role}
</p>
          </div>

          {/* <button onClick={handleLogout}>
            Logout
          </button> */}
        </div>

      

      {analytics && (
  <div
    style={{
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
      gap: "20px",
      marginBottom: "30px",
    }}
  >
    <div
      style={{
        background: "#fff",
        padding: "25px",
        borderRadius: "12px",
        boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
      }}
    >
      <h4>Total Applications</h4>
      <h1>{analytics.total_applications}</h1>
    </div>

    <div
      style={{
        background: "#DBEAFE",
        padding: "25px",
        borderRadius: "12px",
        boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
      }}
    >
      <h4>Pending</h4>
      <h1>{analytics.by_status?.pending || 0}</h1>
    </div>

    <div
      style={{
        background: "#D1FAE5",
        padding: "25px",
        borderRadius: "12px",
        boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
      }}
    >
      <h4>Approved</h4>
      <h1>{analytics.by_status?.approved || 0}</h1>
    </div>

    <div
      style={{
        background: "#FEE2E2",
        padding: "25px",
        borderRadius: "12px",
        boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
      }}
    >
      <h4>Rejected</h4>
      <h1>{analytics.by_status?.rejected || 0}</h1>
    </div>
  </div>
)}

<div
  style={{
    display: "flex",
    gap: "30px",
    marginBottom: "30px",
  }}
>
  {/* Pie Chart */}

  <div
    style={{
      width: "40%",
      height: "350px",
      border: "1px solid #ddd",
      borderRadius: "12px",
      padding: "15px",
    }}
  >
    <h3>Status Distribution</h3>

    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={statusData}
          dataKey="value"
          outerRadius={100}
          label
        >
          {statusData.map((entry, index) => (
            <Cell
              key={index}
              fill={COLORS[index % COLORS.length]}
            />
          ))}
        </Pie>

        <Tooltip />
      </PieChart>
    </ResponsiveContainer>
  </div>

  {/* Bar Chart */}
  <div
  style={{
    background:
      "white",
    color: "purple",
    padding: "25px",
    height: "350px",
    borderRadius: "16px",
    marginBottom: "30px",
    boxShadow:
      "0 10px 25px rgba(99,102,241,0.25)",
  }}
>
  <h3
    style={{
      marginBottom: "10px",
      fontSize: "20px",
    }}
  >
    🤖 AI Analytics Insight
  </h3>

  <p
    style={{
      fontSize: "15px",
      lineHeight: "1.6",
      margin: 0,
    }}
  >
    {getAIInsight()}
  </p>
</div>

  <div
    style={{
      width: "60%",
      height: "350px",
      border: "1px solid #ddd",
      borderRadius: "12px",
      padding: "15px",
    }}
  >
    <h3>Applications Trend</h3>

    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={trendData}>
        <CartesianGrid strokeDasharray="3 3" />

        <XAxis dataKey="day" />

        <YAxis />

        <Tooltip />

        <Bar dataKey="count" fill="#3B82F6" />
      </BarChart>
    </ResponsiveContainer>
  </div>
</div>

      {/* <h3>All Applications</h3>

      {applications.length === 0 ? (
        <p>No applications found.</p>
      ) : (
        <table
          border="1"
          cellPadding="10"
          style={{
            width: "100%",
            marginTop: "20px",
            borderCollapse: "collapse",
          }}
        >
          <thead>
            <tr>
              <th>Name</th>
              <th>Type</th>
              <th>Course</th>
              <th>City</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {currentApplications.map((app) => (
              <tr key={app.id}>
                <td>
                  <Link to={`/admin/application/${app.id}`}>
                    {app.full_name}
                  </Link>
                </td>
                <td>{app.application_type}</td>
                <td>{app.course}</td>
                <td>{app.city}</td>
                <td>{app.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )} */}
      <h3
  style={{
    marginBottom: "15px",
    color: "#1e293b",
  }}
>
  All Applications
</h3>

{applications.length === 0 ? (
  <p>No applications found.</p>
) : (
  <div
    style={{
      background: "#fff",
      borderRadius: "16px",
      overflow: "hidden",
      boxShadow: "0 4px 15px rgba(0,0,0,0.08)",
      marginTop: "20px",
    }}
  >
    <table
      style={{
        width: "100%",
        borderCollapse: "collapse",
      }}
    >
      <thead>
        <tr
          style={{
            background:
              "linear-gradient(90deg, #2563eb, #3b82f6)",
            color: "white",
          }}
        >
          <th style={{ padding: "16px" }}>Name</th>
          <th style={{ padding: "16px" }}>Type</th>
          <th style={{ padding: "16px" }}>Course</th>
          <th style={{ padding: "16px" }}>City</th>
          <th style={{ padding: "16px" }}>Status</th>
        </tr>
      </thead>

      <tbody>
        {currentApplications.map((app, index) => (
          <tr
            key={app.id}
            style={{
              background:
                index % 2 === 0
                  ? "#f8fafc"
                  : "#ffffff",
              transition: "0.3s",
            }}
          >
            <td
              style={{
                padding: "15px",
                fontWeight: "600",
              }}
            >
              <Link
                to={`/admin/application/${app.id}`}
                style={{
                  color: "#2563eb",
                  textDecoration: "none",
                }}
              >
                {app.full_name}
              </Link>
            </td>

            <td style={{ padding: "15px" }}>
              {app.application_type}
            </td>

            <td style={{ padding: "15px" }}>
              {app.course}
            </td>

            <td style={{ padding: "15px" }}>
              {app.city}
            </td>

            <td style={{ padding: "15px" }}>
              <span
                style={{
                  padding: "6px 12px",
                  borderRadius: "999px",
                  fontSize: "13px",
                  fontWeight: "600",
                  color:
                    app.status === "approved"
                      ? "#166534"
                      : app.status === "pending"
                      ? "#92400e"
                      : "#991b1b",
                  background:
                    app.status === "approved"
                      ? "#dcfce7"
                      : app.status === "pending"
                      ? "#fef3c7"
                      : "#fee2e2",
                }}
              >
                {app.status}
              </span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)}
      <div
  style={{
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    gap: "15px",
    marginTop: "20px",
  }}
>
  <button
  disabled={currentPage === 1}
  onClick={() =>
    setCurrentPage(currentPage - 1)
  }
  style={{
    padding: "8px 16px",
    borderRadius: "8px",
    border: "none",
    background: "#3b82f6",
    color: "white",
    cursor: "pointer",
  }}
>
  Previous
</button>

  <span>
    Page {currentPage} of{" "}
    {totalPages || 1}
  </span>

  <button
  disabled={
    currentPage === totalPages ||
    totalPages === 0
  }
  onClick={() =>
    setCurrentPage(currentPage + 1)
  }
  style={{
    padding: "8px 16px",
    borderRadius: "8px",
    border: "none",
    background: "#3b82f6",
    color: "white",
    cursor: "pointer",
  }}
>
  Next
</button>
</div>
      <div
  style={{
    display: "flex",
    gap: "10px",
    marginBottom: "0px",
  }}
>
  <button onClick={fetchApplications} style={{
    padding: "8px 16px",
    borderRadius: "8px",
    border: "none",
    background: "#FFFF00",
    color: "black",
    cursor: "pointer",
  }}>
    Refresh Applications
  </button>

  <button onClick={fetchAnalytics} style={{
    padding: "8px 16px",
    borderRadius: "8px",
    border: "none",
    background: "#FFFF00",
    color: "black",
    cursor: "pointer",
  }}>
    Refresh Analytics
  </button>
</div>
    </div>
  </div>
  );
}

export default AdminDashboard;