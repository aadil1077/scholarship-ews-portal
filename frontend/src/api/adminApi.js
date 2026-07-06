import axios from "axios";

const API_URL = "http://127.0.0.1:8000/api";

export const getAllApplications = async () => {
  const token = localStorage.getItem("token");

  const response = await axios.get(
    `${API_URL}/admin/applications`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};


export const getApplicationById = async (id) => {
  const token = localStorage.getItem("token");

  const response = await fetch(
    `http://127.0.0.1:8000/api/applications/${id}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return await response.json();
};


export const updateApplicationStatus = async (
  id,
  status,
  remarks = ""
) => {
  const token = localStorage.getItem("token");

  const response = await fetch(
    `http://127.0.0.1:8000/api/admin/applications/${id}/status`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        status,
        remarks,
      }),
    }
  );

  return await response.json();
};


export const getAnalytics = async () => {
  const token = localStorage.getItem("token");

  const response = await fetch(
    "http://127.0.0.1:8000/api/admin/analytics",
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return await response.json();
};


// import axios from "axios";

// const API = "http://127.0.0.1:8000/api";

// export const getApplicationById = async (id) => {
//   const token = localStorage.getItem("token");

//   const response = await axios.get(
//     `${API}/applications/${id}`,
//     {
//       headers: {
//         Authorization: `Bearer ${token}`,
//       },
//     }
//   );

//   return response.data;
// };


// export const updateApplicationStatus = async (
//   id,
//   status
// ) => {
//   const token = localStorage.getItem("token");

//   const response = await axios.patch(
//     `${API}/admin/applications/${id}/status`,
//     {
//       status,
//       remarks: "",
//     },
//     {
//       headers: {
//         Authorization: `Bearer ${token}`,
//       },
//     }
//   );

//   return response.data;
// };