const base = (
  import.meta.env.VITE_API_URL || "http://localhost:3000/api"
).replace(/\/$/, "");
export async function api(path, token, method = "GET", body) {
  let response;
  try {
    response = await fetch(base + path, {
      method,
      headers: {
        ...(token ? { Authorization: "Bearer " + token } : {}),
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    throw Error("Cannot reach Campus Desk. Check your connection and retry.");
  }
  if (token && response.status === 401)
    window.dispatchEvent(new Event("sessionExpired"));
  const data = await response.json().catch(() => null);
  if (!response.ok || !data)
    throw Error(data?.message || "API request failed. Please try again.");
  return data;
}
