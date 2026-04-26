export const API_BASE = "http://localhost:8000";

/**
 * POST one or more image files to the FastAPI /analyze endpoint.
 * @param {File[]|Blob[]} files  - Array of File or Blob objects
 * @param {string[]} names       - Corresponding filenames (needed for Blobs)
 * @returns {Promise<Array>}     - Array of result objects from the API
 */
export async function analyzeImages(files, names = []) {
  const form = new FormData();
  files.forEach((file, i) => {
    const name = names[i] || file.name || `image_${i}.jpg`;
    form.append("images", file, name);
  });

  const res = await fetch(`${API_BASE}/analyze`, { method: "POST", body: form });
  if (!res.ok) throw new Error(`Server error: ${res.status}`);

  const data = await res.json();
  return (data.results || []).map((r) => ({
    ...r,
    id: Date.now() + Math.random(),
  }));
}

/**
 * Resolve a result's image_url to a full URL.
 */
export function resolveImageUrl(url) {
  if (!url) return null;
  return url.startsWith("http") ? url : `${API_BASE}${url}`;
}
