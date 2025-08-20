import fetch from "node-fetch";
import FormData from "form-data";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Only POST allowed" });
  }

  try {
    // ✅ Explicitly parse body (Vercel doesn't auto-parse JSON)
    let body = "";
    for await (const chunk of req) {
      body += chunk;
    }
    const { imageBase64 } = JSON.parse(body);

    if (!imageBase64) {
      return res.status(400).json({ error: "No image provided" });
    }

    const buffer = Buffer.from(imageBase64.split(",")[1], "base64");

    const formData = new FormData();
    formData.append("image_file", buffer, "image.png");

    const response = await fetch("https://api.remove.bg/v1.0/removebg", {
      method: "POST",
      headers: {
        "X-Api-Key": process.env.REMOVE_BG_API_KEY,
      },
      body: formData,
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(errText);
    }

    const arrayBuffer = await response.arrayBuffer();
    res.setHeader("Content-Type", "image/png");
    res.send(Buffer.from(arrayBuffer));
  } catch (err) {
    console.error("Error in remove-bg:", err);
    res.status(500).json({ error: "Background removal failed" });
  }
}
