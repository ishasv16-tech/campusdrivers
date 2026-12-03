// Talks to the Express + MongoDB server (through the Vite proxy: /api -> port 5050)
async function post(path, body) {
  let res;
  try {
    res = await fetch(`/api/auth/${path}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  } catch {
    return { error: "Can't reach the server. Is it running (node --watch server/index.js)?" };
  }
  const data = await res.json().catch(() => null);
  return res.ok && data ? { user: data } : { error: data?.error || "Server error." };
}

export const registerRemote = (fields) => post("register", fields);
export const loginRemote = (email, password) => post("login", { email, password });
