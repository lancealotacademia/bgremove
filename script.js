async function handleUpload() {
  const fileInput = document.getElementById("upload");
  if (fileInput.files.length === 0) {
    alert("Please select an image first.");
    return;
  }

  const file = fileInput.files[0];
  try {
    const base64 = await toBase64(file);

    const response = await fetch("/api/remove-bg", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ imageBase64: base64 }),
    });

    if (!response.ok) {
      throw new Error("Failed to process image.");
    }

    const blob = await response.blob();
    document.getElementById("output").src = URL.createObjectURL(blob);
  } catch (error) {
    console.error("Error:", error);
    alert("Error removing background. Please try again.");
  }
}

function toBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
  });
}
