const API_BASE = "http://127.0.0.1:8000/api";

export async function runColorWorkflow(baseFile, color) {
  const formData = new FormData();
  formData.append("base_image", baseFile);
  formData.append("color", color);

  const res = await fetch(`${API_BASE}/workflow/color`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    throw new Error(`Color Workflow Failed: ${await res.text()}`);
  }
  return await res.json();
}

export async function runGarmentWorkflow(baseFile, garmentFile, description = "") {
  const formData = new FormData();
  formData.append("base_image", baseFile);
  formData.append("garment_image", garmentFile);
  formData.append("description", description);

  const res = await fetch(`${API_BASE}/workflow/garment`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    throw new Error(`Garment Workflow Failed: ${await res.text()}`);
  }
  return await res.json();
}

export async function runUpscaleWorkflow(imageFile) {
  const formData = new FormData();
  formData.append("image", imageFile);

  const res = await fetch(`${API_BASE}/workflow/upscale`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    throw new Error(`Upscale Workflow Failed: ${await res.text()}`);
  }
  return await res.json();
}

export async function runFaceSwapWorkflow(sourceFaceFile, targetBodyFile) {
  const formData = new FormData();
  formData.append("source_face_image", sourceFaceFile);
  formData.append("target_body_image", targetBodyFile);

  const res = await fetch(`${API_BASE}/workflow/faceswap`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    throw new Error(`Face Swap Workflow Failed: ${await res.text()}`);
  }
  return await res.json();
}

// Helper to fetch an image from URL and convert to File
export async function urlToFile(url, filename, mimeType) {
  const fullUrl = `http://127.0.0.1:8000${url}`;
  const res = await fetch(fullUrl);
  const buf = await res.arrayBuffer();
  return new File([buf], filename, { type: mimeType });
}
