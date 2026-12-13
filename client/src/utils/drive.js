import api from "../config/api";

export const formatBytes = (value) => {
  const bytes = Number(value) || 0;
  if (bytes < 1024) return `${bytes} B`;

  const units = ["KB", "MB", "GB", "TB"];
  let amount = bytes;
  let unitIndex = -1;

  do {
    amount /= 1024;
    unitIndex += 1;
  } while (amount >= 1024 && unitIndex < units.length - 1);

  return `${amount.toFixed(amount < 10 ? 1 : 0)} ${units[unitIndex]}`;
};

export const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
};

export const fetchFileBlob = async (endpoint) => {
  const { data } = await api.get(endpoint, { responseType: "blob" });
  if (!data.type.startsWith("application/vnd.openbox.download+json")) {
    return data;
  }

  const { url } = JSON.parse(await data.text());
  if (typeof url !== "string" || !url) {
    throw new Error("The file download URL is invalid.");
  }

  const response = await fetch(url, { credentials: "omit" });
  if (!response.ok) {
    throw new Error("Unable to fetch the stored file.");
  }
  return response.blob();
};

export const downloadFile = async (endpoint, filename) => {
  const blob = await fetchFileBlob(endpoint);
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename || "download";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
};

export const copyShareLink = async (token) => {
  const url = `${window.location.origin}/s/${token}`;
  await navigator.clipboard.writeText(url);
  return url;
};
