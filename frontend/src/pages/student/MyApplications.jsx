import { useEffect, useState } from "react";
import { getMyApplications } from "../../api/applicationApi";

function MyApplications() {
  const [applications, setApplications] = useState([]);

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    const data = await getMyApplications();
    setApplications(data);
  };

  return (
//     <div style={{ padding: "20px" }}>
//       <h2>My Applications</h2>

//       <table
//         border="1"
//         width="100%"
//         cellPadding="10"
//       >
//         <thead>
//           <tr>
//             <th>Application Type</th>
//             <th>Status</th>
//             <th>City</th>
//             <th>Course</th>
//           </tr>
//         </thead>

//         <tbody>
//           {applications.map((app) => (
//             <tr key={app.id}>
//               <td>{app.application_type}</td>
//               <td><span
//   style={{
//     color:
//       app.status === "approved"
//         ? "green"
//         : app.status === "rejected"
//         ? "red"
//         : app.status === "verified"
//         ? "orange"
//         : "gray",
//     fontWeight: "bold",
//   }}
// >
//   {app.status}
// </span></td>
//               <td>{app.city}</td>
//               <td>{app.course}</td>
//             </tr>
//           ))}
//         </tbody>
//       </table>
//     </div>

    <div className="min-h-screen bg-slate-100 p-8">
      <div className="mb-8">
  <h1 className="text-4xl font-bold text-slate-800">
    My Applications
  </h1>

  <p className="text-slate-500 mt-2">
    Track all your Scholarship & EWS applications
  </p>
</div>

<div className="bg-white rounded-2xl shadow-lg overflow-hidden mt-6">
  <table className="w-full">
    <thead>
      <tr className="bg-slate-100 text-slate-700">
        <th className="p-4 text-left">Application Type</th>
        <th className="p-4 text-left">Status</th>
        <th className="p-4 text-left">City</th>
        <th className="p-4 text-left">Course</th>
      </tr>
    </thead>

    <tbody>
      {applications.map((app) => (
        <tr
          key={app.id}
          className="border-b hover:bg-slate-50 transition"
        >
          <td className="p-4 font-medium">
            {app.application_type}
          </td>

          <td className="p-4">
            <span
              className={`px-3 py-1 rounded-full text-sm font-semibold
              ${
                app.status === "approved"
                  ? "bg-green-100 text-green-700"
                  : app.status === "rejected"
                  ? "bg-red-100 text-red-700"
                  : app.status === "verified"
                  ? "bg-blue-100 text-blue-700"
                  : "bg-yellow-100 text-yellow-700"
              }`}
            >
              {app.status}
            </span>
          </td>

          <td className="p-4">
            {app.city}
          </td>

          <td className="p-4">
            {app.course}
          </td>
        </tr>
      ))}
    </tbody>
  </table>
</div>
    </div>
  );
}

export default MyApplications;