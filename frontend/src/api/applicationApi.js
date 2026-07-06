const API_URL = "http://127.0.0.1:8000/api";

export const createApplication = async (applicationData) => {
  const token = localStorage.getItem("token");

  const response = await fetch(`${API_URL}/applications`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(applicationData),
  });

  return response.json();
};

export const getMyApplications = async () => {
  const token = localStorage.getItem("token");

  const response = await fetch(`${API_URL}/applications`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.json();
};

export const getAllApplications = async () => {
  const token = localStorage.getItem("token");

  const response = await fetch(`${API_URL}/admin/applications`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.json();
};

export const updateApplicationStatus = async (
  applicationId,
  status
) => {
  const token = localStorage.getItem("token");

  const response = await fetch(
    `${API_URL}/admin/applications/${applicationId}/status`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        status,
        remarks: "",
      }),
    }
  );

  return response.json();
};



export const uploadFile = async (file) => {
  const token = localStorage.getItem("token");

  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(
    `${API_URL}/upload`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    }
  );

  return response.json();
};