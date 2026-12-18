async function parseError(res) {
  const text = await res.text();
  try {
    const data = JSON.parse(text);
    return data.message || `HTTP ${res.status}`;
  } catch {
    return text.slice(0, 500) || `HTTP ${res.status}`;
  }
}

export async function publicGet(path) {
  const res = await fetch(path.startsWith("/") ? path : `/${path}`, {
    credentials: "include",
  });
  if (!res.ok) {
    throw new Error(await parseError(res));
  }
  return res.json();
}
