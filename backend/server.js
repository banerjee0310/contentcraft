const express = require("express");
const cors = require("cors");
const http = require("http");
const https = require("https");

const app = express();
app.use(cors());
app.use(express.json());

const isHex = (v) => /^#([0-9A-Fa-f]{3}){1,2}$/.test(v);
const isUrl = (v) => { try { new URL(v); return true; } catch { return false; } };

function checkImage(url) {
  return new Promise((resolve, reject) => {
    const parsed = new URL(url);
    const lib = parsed.protocol === "https:" ? https : http;
    const req = lib.request(
      { method: "HEAD", hostname: parsed.hostname, path: parsed.pathname + parsed.search, timeout: 5000 },
      (res) => res.statusCode < 400 ? resolve() : reject(new Error(`Status ${res.statusCode}`))
    );
    req.on("error", reject);
    req.on("timeout", () => reject(new Error("Request timed out")));
    req.end();
  });
}

app.post("/api/content", async (req, res) => {
  const { heading, paragraph, backgroundImage, textColor } = req.body;
  const errors = [];

  if (!heading?.trim()) errors.push({ field: "heading", message: "Heading is required." });
  if (!paragraph?.trim()) errors.push({ field: "paragraph", message: "Paragraph is required." });
  if (!backgroundImage?.trim()) errors.push({ field: "backgroundImage", message: "Background image URL is required." });
  else if (!isUrl(backgroundImage)) errors.push({ field: "backgroundImage", message: "Must be a valid URL." });
  if (!textColor?.trim()) errors.push({ field: "textColor", message: "Text color is required." });
  else if (!isHex(textColor)) errors.push({ field: "textColor", message: "Must be a valid HEX color (e.g. #FF5733)." });

  if (errors.length) return res.status(422).json({ success: false, errors });

  try {
    await checkImage(backgroundImage.trim());
  } catch (e) {
    return res.status(422).json({
      success: false,
      errors: [{ field: "backgroundImage", message: `Image URL is unreachable: ${e.message}` }],
    });
  }

  res.json({
    success: true,
    data: {
      heading: heading.trim(),
      paragraph: paragraph.trim(),
      backgroundImage: backgroundImage.trim(),
      textColor: textColor.trim(),
    },
  });
});

app.listen(3001, () => console.log("Server running on http://localhost:3001"));
