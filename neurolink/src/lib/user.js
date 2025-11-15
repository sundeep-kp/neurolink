export function getUserId() {
  try {
    const item = localStorage.getItem("user");
    if (!item) return null;

    const data = JSON.parse(item);

    if (!data || typeof data !== "object") return null;

    return data.id ?? null;  
  } catch (err) {
    console.error("Failed to read user ID:", err);
    return null;
  }
}
