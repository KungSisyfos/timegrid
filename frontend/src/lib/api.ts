export async function authFetch(endpoint: string, options?: RequestInit) {
  const token = localStorage.getItem("token");
  const url = import.meta.env.VITE_API_URL;

  const response = await fetch(url + endpoint, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options?.headers,
    },
  });

  if (response.status === 401) {
    localStorage.removeItem("token");
    window.location.href = "/login";
  }

  if (!response.ok) {
    throw new Error(`Response status: ${response.status}`);
  }

  return response;
}
