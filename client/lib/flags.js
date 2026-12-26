const COPIED_HOSTS = ["skyvipservices.com", "usvipservices.com", "skyview"];

export function isCopiedFlagSource(value) {
  const source = String(value || "").toLowerCase();
  return COPIED_HOSTS.some((host) => source.includes(host));
}

export function resolveFlag(flagIcon) {
  const raw = String(flagIcon || "").trim();
  if (!raw || isCopiedFlagSource(raw)) {
    return { kind: "emoji", value: "🏳️" };
  }

  if (raw.includes("/http")) {
    const extracted = `http${raw.split("/http")[1]}`;
    if (isCopiedFlagSource(extracted)) return { kind: "emoji", value: "🏳️" };
    return { kind: "image", value: extracted };
  }

  if (raw.startsWith("http://") || raw.startsWith("https://") || raw.startsWith("/")) {
    return { kind: "image", value: raw };
  }

  return { kind: "emoji", value: raw };
}
