export async function fetchImage(topic) {
  const res = await fetch(
    `https://api.pexels.com/v1/search?query=${encodeURIComponent(topic)}&per_page=3`,
    {
      headers: {
        Authorization: import.meta.env.VITE_PEXELS_API_KEY,
      },
    }
  );

  const data = await res.json();
  return data.photos.map((p) => p.src.medium);
}
