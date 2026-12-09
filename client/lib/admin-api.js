async function parseError(res) {
  const text = await res.text();
  try {
    const data = JSON.parse(text);
    return data.message || `HTTP ${res.status}`;
  } catch {
    return text.slice(0, 500) || `HTTP ${res.status}`;
  }
}

export async function adminGet(path) {
  const res = await fetch(path.startsWith("/") ? path : `/${path}`, {
    credentials: "include",
  });
  if (!res.ok) {
    throw new Error(await parseError(res));
  }
  return res.json();
}

export async function adminMutate(path, { method = "POST", body } = {}) {
  const res = await fetch(path.startsWith("/") ? path : `/${path}`, {
    method,
    credentials: "include",
    headers: body !== undefined ? { "Content-Type": "application/json" } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    throw new Error(await parseError(res));
  }
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}
