// One helper for every request to the backend
export async function api(path, method = "GET", body) {
  const token = localStorage.getItem("token");
  const res = await fetch("/api" + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data.message || "Cannot reach the server");
    error.status = res.status;
    throw error;
  }
  return data;
}
