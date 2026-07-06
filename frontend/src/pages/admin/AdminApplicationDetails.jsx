import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  getApplicationById,
  updateApplicationStatus,
} from "../../api/adminApi";

import jsPDF from "jspdf";

import { toast } from "react-toastify";

function AdminApplicationDetails() {
  const [loading, setLoading] = useState(false);
  const { id } = useParams();

  const [application, setApplication] = useState(null);
  const [status, setStatus] = useState("");
  const [remarks, setRemarks] = useState("");

  useEffect(() => {
    loadApplication();
  }, []);

  const loadApplication = async () => {
    try {
      const data = await getApplicationById(id);

      console.log("APPLICATION:", data);

      setApplication(data);
      setStatus(data.status);
    } catch (error) {
      console.error(error);
    }
  };

  const handleStatusUpdate = async () => {
  try {
    setLoading(true);

    await updateApplicationStatus(
      id,
      status,
      remarks
    );

    toast.success("Status Updated");
    loadApplication();
  } catch (error) {
    console.error(error);
    alert("Failed to update");
  } finally {
    setLoading(false);
  }
};

  if (!application) {
    return <h2>Loading...</h2>;
  }

  const downloadPDF = () => {
  const pdf = new jsPDF();

  // pdf.setFontSize(18);
  // pdf.text("Scholarship Application Report", 20, 20);

  // pdf.setFontSize(12);

  pdf.setFontSize(22);
pdf.setTextColor(37, 99, 235);
pdf.text("Scholarship & EWS Portal", 20, 20);

pdf.setFontSize(16);
pdf.setTextColor(0, 0, 0);
pdf.text("Application Report", 20, 35);

pdf.line(20, 40, 190, 40);

  pdf.text(
    `Name: ${application.full_name}`,
    20,
    40
  );

  pdf.text(
    `Application Type: ${application.application_type}`,
    20,
    50
  );

  pdf.text(
    `Course: ${application.course}`,
    20,
    60
  );

  pdf.text(
    `Institution: ${application.institution}`,
    20,
    70
  );

  pdf.text(
    `City: ${application.city}`,
    20,
    80
  );

  pdf.text(
    `Status: ${application.status}`,
    20,
    90
  );

  pdf.text(
    `Father Name: ${application.father_name}`,
    20,
    100
  );

  pdf.text(
    `Annual Income: ${application.annual_income}`,
    20,
    110
  );

  pdf.save(
    `${application.full_name}-application.pdf`
  );
};

const generateAIRemark = () => {
  let aiRemark = "";

  if (Number(application.annual_income) < 800000) {
    aiRemark +=
      "Income falls within the eligible range. ";
  } else {
    aiRemark +=
      "Income exceeds the recommended eligibility limit. ";
  }

  if (application.application_type === "scholarship") {
    aiRemark +=
      "Scholarship application data appears complete. ";
  }

  if (application.application_type === "ews") {
    aiRemark +=
      "EWS application requires document verification. ";
  }

  aiRemark +=
    "AI Recommendation: Proceed with administrative review.";

  setRemarks(aiRemark);
};

  return (
    <div
  style={{
    maxWidth: "1000px",
    margin: "30px auto",
    background: "#fff",
    padding: "30px",
    borderRadius: "16px",
    boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
  }}>
      <div
  style={{
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "25px",
  }}
>
  <div>
    <h2 style={{ margin: 0 }}>
      Application Details
    </h2>

    <p
      style={{
        color: "#64748b",
        marginTop: "5px",
      }}
    >
      Review and manage student application
    </p>
  </div>

  <span
    style={{
      padding: "8px 16px",
      borderRadius: "30px",
      background:
        application.status === "approved"
          ? "#dcfce7"
          : application.status === "pending"
          ? "#fef3c7"
          : "#fee2e2",
      color:
        application.status === "approved"
          ? "#166534"
          : application.status === "pending"
          ? "#92400e"
          : "#991b1b",
      fontWeight: "600",
    }}
  >
    {application.status}
  </span>
</div>

     <div
  style={{
    display: "grid",
    gridTemplateColumns: "repeat(2,1fr)",
    gap: "20px",
    marginBottom: "30px",
  }}
>
  <div>
    <strong>Name</strong>
    <p>{application.full_name}</p>
  </div>

  <div>
    <strong>Course</strong>
    <p>{application.course}</p>
  </div>

  <div>
    <strong>City</strong>
    <p>{application.city}</p>
  </div>

  <div>
    <strong>Application Type</strong>
    <p>{application.application_type}</p>
  </div>
</div>
<h3 style={{ marginTop: "30px" }}>
  <strong>Uploaded Documents</strong>
</h3>

{application.documents?.map((doc) => (
  <div
    key={doc.id}
    style={{
      border: "1px solid #ddd",
      padding: "12px",
      marginBottom: "10px",
      borderRadius: "10px",
      background: "#f8fafc",
    }}
  >
    <p>
      <strong>File:</strong> {doc.original_filename}
    </p>

    <a
      href={`http://127.0.0.1:8000/api/files/${doc.id}/download?auth=${localStorage.getItem("token")}`}
      target="_blank"
      rel="noreferrer"
      style={{
        color: "#2563eb",
        fontWeight: "600",
        textDecoration: "none",
      }}
    >
      📄 View / Download
    </a>
  </div>
))}

      <p>
        <strong>Status:</strong> <span
  style={{
    color:
      application.status === "approved"
        ? "green"
        : application.status === "rejected"
        ? "red"
        : application.status === "verified"
        ? "orange"
        : "gray",
    fontWeight: "bold",
  }}
>
  {application.status}
</span>
      </p>

      <div
  style={{
    background: "#f8fafc",
    padding: "20px",
    borderRadius: "12px",
    marginBottom: "25px",
  }}
>
  <h3>Update Application Status</h3>

  <select
    value={status}
    onChange={(e) => setStatus(e.target.value)}
    style={{
      width: "100%",
      padding: "12px",
      borderRadius: "8px",
      marginBottom: "15px",
      border: "1px solid #ddd",
    }}
  >
    <option value="pending">Pending</option>
    <option value="approved">Approved</option>
    <option value="rejected">Rejected</option>
  </select>

  <button
  type="button"
  onClick={generateAIRemark}
  style={{
    background: "#8b5cf6",
    color: "white",
    border: "none",
    padding: "10px 16px",
    borderRadius: "8px",
    cursor: "pointer",
    marginBottom: "15px",
    marginTop: "10px",
  }}
>
  🤖 Generate AI Remark
</button>

<textarea
  placeholder="AI generated remarks..."
  value={remarks}
  onChange={(e) => setRemarks(e.target.value)}
  rows="4"
  style={{
    width: "100%",
    padding: "12px",
    borderRadius: "8px",
    border: "1px solid #ddd",
    marginTop: "15px",
    marginBottom: "15px",
  }}
/>


  <button
    onClick={handleStatusUpdate}
    style={{
      background: "#2563eb",
      color: "#fff",
      border: "none",
      padding: "12px 20px",
      borderRadius: "8px",
      cursor: "pointer",
    }}
  >
    {loading ? "Updating..." : "Update Status"}
  </button>
</div>
      
      <button
  onClick={downloadPDF}
  style={{
    background: "#10b981",
    color: "white",
    border: "none",
    padding: "12px 24px",
    borderRadius: "10px",
    cursor: "pointer",
    fontWeight: "600",
    marginBottom: "30px",
  }}
>
  📄 Download PDF Report
</button>

      <h3 style={{ marginTop: "30px" }}>
        Status History
      </h3>

      {application.history?.map((item, index) => (
        <div
          key={index}
          style={{
            border: "1px solid #ddd",
            padding: "10px",
            marginBottom: "10px",
          }}
        >
          <p>
            <strong>Status:</strong> {item.status}
          </p>

          <p>
            <strong>Updated By:</strong> {item.by}
          </p>

          <p>
            <strong>Remarks:</strong> {item.note || "No remarks"}
          </p>

          <p>
            <strong>Date:</strong> {new Date(item.at).toLocaleString()}
          </p>
        </div>
      ))}
    </div>
  );
}

export default AdminApplicationDetails;