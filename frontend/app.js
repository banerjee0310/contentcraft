const API_URL = "https://contentcraft-8rqx.onrender.com/api/content";

const headingInput = document.getElementById("heading");
const paragraphEl = document.getElementById("paragraph");
const bgInput = document.getElementById("backgroundImage");
const hexInput = document.getElementById("textColorHex");
const colorPicker = document.getElementById("colorPicker");

// live preview
headingInput.addEventListener("input", updatePreview);
paragraphEl.addEventListener("input", updatePreview);
bgInput.addEventListener("input", updatePreview);

hexInput.addEventListener("input", () => {
  let v = hexInput.value.trim();
  if (!v.startsWith("#")) v = "#" + v;
  hexInput.value = v.toUpperCase();
  if (isValidHex(v)) colorPicker.value = v;
  updatePreview();
});

colorPicker.addEventListener("input", () => {
  hexInput.value = colorPicker.value.toUpperCase();
  updatePreview();
});

function updatePreview() {
  const heading = headingInput.value.trim();
  const para = paragraphEl.innerHTML.trim();
  const bg = bgInput.value.trim();
  const color = hexInput.value.trim();

  document.getElementById("previewHeading").textContent = heading;
  document.getElementById("previewParagraph").innerHTML = para === "<br>" ? "" : para;
  document.getElementById("previewBg").style.backgroundImage = bg ? `url('${bg}')` : "";
  document.getElementById("previewHeading").style.color = isValidHex(color) ? color : "#ffffff";
  document.getElementById("previewEyebrow").style.display = "none";

  const hasContent = heading || (para && para !== "<br>");
  document.getElementById("emptyState").classList.toggle("hidden", !!hasContent);
}

// rich text formatting
function fmt(cmd) {
  document.getElementById("paragraph").focus();
  document.execCommand(cmd, false, null);
}

// validation
function isValidHex(v) {
  return /^#([0-9A-Fa-f]{3}){1,2}$/.test(v);
}

function isValidUrl(v) {
  try { new URL(v); return true; } catch { return false; }
}

function setFieldError(field, msg) {
  const el = document.getElementById(`err-${field}`);
  if (!el) return;
  el.textContent = msg;
  el.classList.toggle("visible", !!msg);
}

function markError(id, state) {
  document.getElementById(id)?.classList.toggle("has-error", state);
}

function clearAllErrors() {
  ["heading", "paragraph", "backgroundImage", "textColor"].forEach(f => setFieldError(f, ""));
  markError("rte-wrap", false);
  markError("heading", false);
  markError("backgroundImage", false);
  markError("textColorHex", false);
}

// form submit
async function handleSubmit() {
  clearAllErrors();

  const heading = headingInput.value.trim();
  const paragraphRaw = paragraphEl.innerHTML.trim();
  const paragraph = paragraphEl.innerText.trim();
  const backgroundImage = bgInput.value.trim();
  const textColor = hexInput.value.trim();

  let hasError = false;

  if (!heading) {
    setFieldError("heading", "Heading is required.");
    markError("heading", true);
    hasError = true;
  }

  if (!paragraph) {
    setFieldError("paragraph", "Paragraph content is required.");
    markError("rte-wrap", true);
    hasError = true;
  }

  if (!backgroundImage) {
    setFieldError("backgroundImage", "Background image URL is required.");
    markError("backgroundImage", true);
    hasError = true;
  } else if (!isValidUrl(backgroundImage)) {
    setFieldError("backgroundImage", "Please enter a valid URL.");
    markError("backgroundImage", true);
    hasError = true;
  }

  if (!textColor) {
    setFieldError("textColor", "Text color is required.");
    markError("textColorHex", true);
    hasError = true;
  } else if (!isValidHex(textColor)) {
    setFieldError("textColor", "Must be a valid HEX code (e.g. #FF5733).");
    markError("textColorHex", true);
    hasError = true;
  }

  if (hasError) {
    showToast("Please fix the errors below.", "error");
    return;
  }

  const btn = document.getElementById("submitBtn");
  btn.classList.add("loading");
  btn.disabled = true;

  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ heading, paragraph: paragraphRaw, backgroundImage, textColor }),
    });

    const data = await res.json();

    if (data.success) {
      const d = data.data;
      document.getElementById("previewHeading").textContent = d.heading;
      document.getElementById("previewParagraph").innerHTML = d.paragraph;
      document.getElementById("previewBg").style.backgroundImage = `url('${d.backgroundImage}')`;
      document.getElementById("previewHeading").style.color = d.textColor;
      document.getElementById("previewEyebrow").style.display = "block";
      document.getElementById("emptyState").classList.add("hidden");

      document.getElementById("previewMeta").classList.add("visible");
      document.getElementById("metaDot").style.background = d.textColor;
      document.getElementById("metaColorVal").textContent = d.textColor;

      showToast("Block published successfully!", "success");
    } else {
      data.errors?.forEach(({ field, message }) => {
        setFieldError(field, message);
        if (field === "paragraph") markError("rte-wrap", true);
        else markError(field === "textColor" ? "textColorHex" : field, true);
      });
      if (data.errors?.length) showToast(data.errors[0].message, "error");
    }
  } catch {
    showToast("Could not reach the server. Is the backend running?", "error");
  } finally {
    btn.classList.remove("loading");
    btn.disabled = false;
  }
}

// toast
let toastTimer;
function showToast(msg, type = "success") {
  const toast = document.getElementById("toast");
  toast.classList.remove("show", "success", "error-toast");
  document.getElementById("toastMsg").textContent = msg;
  document.getElementById("toastIcon").textContent = type === "success" ? "✓" : "✕";
  toast.classList.add(type === "success" ? "success" : "error-toast");
  clearTimeout(toastTimer);
  requestAnimationFrame(() => requestAnimationFrame(() => toast.classList.add("show")));
  toastTimer = setTimeout(() => toast.classList.remove("show"), 4000);
}
