import { Link } from "react-router-dom";

function AdminSidebar() {
return (
<div
style={{
width: "250px",
height: "175vh",
background: "#1e293b",
color: "white",
padding: "20px",
}}
> <h2>Admin Panel</h2>

 Welcome
  <hr />

  <div
    style={{
      display: "flex",
      flexDirection: "column",
      gap: "15px",
      marginTop: "20px",
    }}
  >
    <Link
      to="/admin-dashboard"
      style={{
        color: "white",
        textDecoration: "none",
      }}
    >
      Dashboard
    </Link>

    <Link
      to="/admin-dashboard"
      style={{
        color: "white",
        textDecoration: "none",
      }}
    >
      Applications
    </Link>

    <Link
      to="/login"
      style={{
        color: "white",
        textDecoration: "none",
      }}
      onClick={() => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
      }}
    >
      Logout
    </Link>
    <Link
  to="/admin-profile"
  style={{
    color: "white",
    textDecoration: "none",
  }}
>
  Profile
</Link>
  </div>
</div>


);
}

export default AdminSidebar;
