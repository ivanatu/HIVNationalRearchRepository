export async function uploadFile(
  file: File,
  type = "image"
) {
  const formData = new FormData();

  formData.append("file", file);
  formData.append("type", type);

  const response = await fetch("/api/uploads", {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw new Error("Upload failed");
  }

  return response.json();
}