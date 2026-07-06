import { useEffect, useState } from "react";

function AdminProfile() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = JSON.parse(
      localStorage.getItem("user")
    );

    setUser(storedUser);
  }, []);

  if (!user) return <h3>Loading...</h3>;

  return (
    <div
      style={{
        padding: "30px",
        background: "#f8fafc",
        minHeight: "100vh",
      }}
    >
      <h2>Admin Profile</h2>

      <div
        style={{
          background: "#fff",
          maxWidth: "600px",
          marginTop: "20px",
          padding: "30px",
          borderRadius: "15px",
          boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
        }}
      >
        {/* Avatar */}
        <div
          style={{
            width: "100px",
            height: "100px",
            borderRadius: "50%",
            background: "#3b82f6",
            color: "white",
            fontSize: "40px",
            fontWeight: "bold",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: "20px",
          }}
        >
          {user.email?.charAt(0).toUpperCase()}
        </div>

        <h3>{user.email}</h3>

        <p>
          <strong>Role:</strong> {user.role}
        </p>

        <p>
          <strong>Status:</strong> Active
        </p>

        <p>
          <strong>Portal:</strong> Scholarship Management System
        </p>
        <hr style={{ margin: "25px 0" }} />

<h3>Change Password</h3>

<input
  type="password"
  placeholder="Current Password"
  style={{
    width: "100%",
    padding: "10px",
    marginBottom: "10px",
    border: "1px solid #ddd",
    borderRadius: "8px",
  }}
/>

<input
  type="password"
  placeholder="New Password"
  style={{
    width: "100%",
    padding: "10px",
    marginBottom: "10px",
    border: "1px solid #ddd",
    borderRadius: "8px",
  }}
/>

<input
  type="password"
  placeholder="Confirm Password"
  style={{
    width: "100%",
    padding: "10px",
    marginBottom: "15px",
    border: "1px solid #ddd",
    borderRadius: "8px",
  }}
/>

<button
  style={{
    background: "#3b82f6",
    color: "white",
    border: "none",
    padding: "10px 20px",
    borderRadius: "8px",
    cursor: "pointer",
  }}
>
  Change Password
</button>
<div
  style={{
    marginTop: "30px",
    background: "#f8fafc",
    padding: "20px",
    borderRadius: "12px",
    border: "1px solid #e5e7eb",
  }}
>
  <h3
  style={{
    marginBottom: "15px",
    color: "#1e293b",
  }}
>
  Account Information
</h3>

  <div style={{ marginTop: "15px" }}>
    <p>
      <strong>Email:</strong> {user.email}
    </p>

    <p>
      <strong>Role:</strong> {user.role}
    </p>

    <p>
      <strong>Account Status:</strong> Active
    </p>

    <p>
      <strong>Last Login:</strong> Today
    </p>

    <p>
      <strong>Portal Access:</strong> Full Administrator
    </p>
  </div>
</div>
      </div>
    </div>
  );
}

export default AdminProfile;