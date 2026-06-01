const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4000";

function getAuthHeaders(extra = {}) {
  const token = localStorage.getItem("auth_token");
  return {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...extra
  };
}

async function readResponse(res) {
  const isJson = (res.headers.get("content-type") || "").includes("application/json");
  const body = isJson ? await res.json() : await res.text();
  if (!res.ok) {
    throw new Error(typeof body === "string" ? body : body.error || "Request failed");
  }
  return body;
}

export async function loginUser(payload) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  return readResponse(res);
}

export async function issueCertificate(payload) {
  const res = await fetch(`${API_BASE}/issue`, {
    method: "POST",
    headers: getAuthHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(payload)
  });
  return readResponse(res);
}

export async function verifyCertificate(params) {
  const query = new URLSearchParams(params).toString();
  const res = await fetch(`${API_BASE}/verify?${query}`);
  return readResponse(res);
}

export async function verifyCertificateImage(file) {
  const formData = new FormData();
  formData.append("certificate", file);
  const res = await fetch(`${API_BASE}/verify-image`, {
    method: "POST",
    body: formData
  });
  return readResponse(res);
}

export async function fetchCertificates() {
  const res = await fetch(`${API_BASE}/admin/certificates`, { headers: getAuthHeaders() });
  return readResponse(res);
}

export async function updateCertificateStatus(certHash, payload) {
  const res = await fetch(`${API_BASE}/admin/certificates/${certHash}/status`, {
    method: "PATCH",
    headers: getAuthHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(payload)
  });
  return readResponse(res);
}

export async function deleteCertificate(certHash) {
  const res = await fetch(`${API_BASE}/admin/certificates/${certHash}`, {
    method: "DELETE",
    headers: getAuthHeaders()
  });
  return readResponse(res);
}

export async function fetchUsers() {
  const res = await fetch(`${API_BASE}/admin/users`, { headers: getAuthHeaders() });
  return readResponse(res);
}

export async function createEmployee(payload) {
  const res = await fetch(`${API_BASE}/admin/users`, {
    method: "POST",
    headers: getAuthHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(payload)
  });
  return readResponse(res);
}

export async function updateUser(id, payload) {
  const res = await fetch(`${API_BASE}/admin/users/${id}`, {
    method: "PATCH",
    headers: getAuthHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(payload)
  });
  return readResponse(res);
}

export async function fetchEmployeeStudents() {
  const res = await fetch(`${API_BASE}/students`, { headers: getAuthHeaders() });
  return readResponse(res);
}
