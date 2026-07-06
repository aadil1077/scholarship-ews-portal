import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getApplicationById } from "../../api/adminApi";

function ApplicationDetails() {
  const { id } = useParams();

  const [application, setApplication] = useState(null);

  useEffect(() => {
    fetchApplication();
  }, []);

  const fetchApplication = async () => {
    try {
      const data = await getApplicationById(id);

      console.log("APPLICATION:", data);

      setApplication(data);
    } catch (error) {
      console.error(error);
    }
  };

  if (!application) {
    return <h2>Loading...</h2>;
  }

  return (
    <div style={{ padding: "30px" }}>
      <h2>Application Details</h2>

      <p>
        <strong>Name:</strong> {application.full_name}
      </p>

      <p>
        <strong>Type:</strong> {application.application_type}
      </p>

      <p>
        <strong>Course:</strong> {application.course}
      </p>

      <p>
        <strong>City:</strong> {application.city}
      </p>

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

      <p>
        <strong>Father Name:</strong> {application.father_name}
      </p>

      <p>
        <strong>Income:</strong> {application.annual_income}
      </p>

      <p>
        <strong>Institution:</strong> {application.institution}
      </p>

      <p>
        <strong>Phone:</strong> {application.phone}
      </p>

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
            <strong>Remarks:</strong> {item.note || "No remarks"}
          </p>

          <p>
            <strong>Date:</strong> {item.at}
          </p>
        </div>
      ))}
    </div>
  );
}

export default ApplicationDetails;