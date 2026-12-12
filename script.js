const defaultHuds = [
  { id: "1", name: "One Tap Rush", player: "xZyro", style: "Rush", code: "#FFHUDX8v2Kp9Q", rating: "4.9", downloads: 2840, date: 6, layout: "rush" },
  { id: "2", name: "Clutch Control", player: "Nexa", style: "Balanced", code: "#FFHUDX9m3Rd7L", rating: "4.8", downloads: 1932, date: 5, layout: "balanced" },
  { id: "3", name: "Longshot V2", player: "VexScope", style: "Sniper", code: "#FFHUDX5j8Wn4B", rating: "4.7", downloads: 1576, date: 4, layout: "sniper" },
  { id: "4", name: "Rush Hour", player: "K1NGx", style: "Rush", code: "#FFHUDX2p6Tc8M", rating: "4.9", downloads: 1214, date: 3, layout: "rush" },
  { id: "5", name: "All-Rounder", player: "mira.exe", style: "Balanced", code: "#FFHUDX7b1Lf5A", rating: "4.6", downloads: 986, date: 2, layout: "balanced" },
  { id: "6", name: "Eagle Eye", player: "Ghost7", style: "Sniper", code: "#FFHUDX4q9Hs2C", rating: "4.8", downloads: 812, date: 1, layout: "sniper" },
];

const storageKey = "huddroppable-community-huds";
const grid = document.querySelector("#hud-grid");
const searchInput = document.querySelector("#search-input");
const sortSelect = document.querySelector("#sort-select");
const resultsLabel = document.querySelector("#results-label");
const emptyState = document.querySelector("#empty-state");
const shareDialog = document.querySelector("#share-dialog");
const toast = document.querySelector("#toast");
let activeFilter = "All";
let toastTimer;

function getHuds() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
    return [...saved, ...defaultHuds];
  } catch (error) {
    console.error("Could not load saved HUDs.", error);
    return defaultHuds;
  }
}

function layoutMarkup(layout) {
  const presets = {
    rush: [["large accent", "F", "76%", "59%"], ["small", "◎", "62%", "27%"], ["small", "↗", "86%", "75%"], ["large", "", "13%", "52%"], ["small", "⌖", "35%", "72%"]],
    sniper: [["large", "◎", "80%", "34%"], ["small accent", "F", "70%", "70%"], ["small", "↗", "89%", "69%"], ["large", "", "15%", "54%"], ["small", "⌖", "47%", "26%"]],
    balanced: [["large accent", "F", "76%", "51%"], ["small", "◎", "65%", "31%"], ["small", "↗", "86%", "74%"], ["large", "", "19%", "52%"], ["small", "⌖", "47%", "73%"]],
  };
  const dots = presets[layout] || presets.balanced;
  return `<div class="preview-layout">${dots
    .map(([size, label, left, top]) => `<span class="layout-dot ${size}" style="left:${left};top:${top}">${label}</span>`)
    .join("")}</div>`;
}

function cardMarkup(hud, index) {
  return `<article class="hud-card">
    <div class="card-preview">
      <span class="preview-number">HUD / ${String(index + 1).padStart(2, "0")}</span>
      <span class="preview-type">LAYOUT PREVIEW</span>
      ${layoutMarkup(hud.layout || hud.style.toLowerCase())}
    </div>
    <div class="card-content">
      <div class="card-title-row"><h3 class="hud-title" title="${escapeHtml(hud.name)}">${escapeHtml(hud.name)}</h3><span class="style-tag ${hud.style.toLowerCase()}">${escapeHtml(hud.style)}</span></div>
      <div class="card-meta"><span>by ${escapeHtml(hud.player)}</span><span class="rating"><span>★</span> ${hud.rating || "New"} <span class="meta-separator">·</span> ${formatCount(hud.downloads || 0)} uses</span></div>
      <button class="code-button" type="button" data-code="${escapeHtml(hud.code)}" aria-label="Copy HUD code ${escapeHtml(hud.code)}">
        <span class="code-text">${escapeHtml(hud.code)}</span><span class="copy-label">COPY ↗</span>
      </button>
    </div>
  </article>`;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

function formatCount(count) {
  return new Intl.NumberFormat("en", { notation: count >= 1000 ? "compact" : "standard", maximumFractionDigits: 1 }).format(count);
}

function renderHuds() {
  const query = searchInput.value.trim().toLowerCase();
  const allHuds = getHuds();
  const filtered = allHuds.filter((hud) => {
    const matchesStyle = activeFilter === "All" || hud.style === activeFilter;
    const matchesQuery = [hud.name, hud.player, hud.style, hud.code].some((value) => value.toLowerCase().includes(query));
    return matchesStyle && matchesQuery;
  });
  if (sortSelect.value === "newest") filtered.sort((a, b) => b.date - a.date);
  if (sortSelect.value === "popular") filtered.sort((a, b) => b.downloads - a.downloads);
  if (sortSelect.value === "name") filtered.sort((a, b) => a.name.localeCompare(b.name));
  grid.innerHTML = filtered.map(cardMarkup).join("");
  grid.hidden = filtered.length === 0;
  emptyState.hidden = filtered.length !== 0;
  resultsLabel.innerHTML = `SHOWING <strong>${String(filtered.length).padStart(2, "0")}</strong> HUD${filtered.length === 1 ? "" : "S"}`;
  document.querySelector("#hud-count").textContent = String(allHuds.length).padStart(2, "0");
  document.querySelector('[data-filter="All"] span').textContent = String(allHuds.length).padStart(2, "0");
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("visible"), 2300);
}

async function copyCode(code) {
  try {
    await navigator.clipboard.writeText(code);
    showToast("HUD code copied to clipboard");
  } catch {
    const temporaryInput = document.createElement("textarea");
    temporaryInput.value = code;
    temporaryInput.setAttribute("readonly", "");
    temporaryInput.style.position = "fixed";
    temporaryInput.style.opacity = "0";
    document.body.append(temporaryInput);
    temporaryInput.select();
    const copied = document.execCommand("copy");
    temporaryInput.remove();
    if (copied) showToast("HUD code copied to clipboard");
    else showToast("Could not copy code — select and copy it manually");
  }
}

document.querySelectorAll("[data-open-modal]").forEach((button) => {
  button.addEventListener("click", () => shareDialog.showModal());
});
document.querySelector("[data-close-modal]").addEventListener("click", () => shareDialog.close());
shareDialog.addEventListener("click", (event) => {
  if (event.target === shareDialog) shareDialog.close();
});
grid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-code]");
  if (button) copyCode(button.dataset.code);
});
searchInput.addEventListener("input", renderHuds);
sortSelect.addEventListener("change", renderHuds);
document.querySelectorAll(".filter-chip").forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    document.querySelectorAll(".filter-chip").forEach((chip) => chip.classList.toggle("selected", chip === button));
    renderHuds();
  });
});
document.querySelector("#reset-filters").addEventListener("click", () => {
  searchInput.value = "";
  activeFilter = "All";
  document.querySelectorAll(".filter-chip").forEach((chip) => chip.classList.toggle("selected", chip.dataset.filter === "All"));
  renderHuds();
});

document.querySelector("#share-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const formData = new FormData(form);
  const hud = {
    id: `community-${Date.now()}`,
    name: formData.get("name").trim(),
    player: formData.get("player").trim(),
    style: formData.get("style"),
    code: formData.get("code").trim(),
    rating: "New",
    downloads: 0,
    date: Date.now(),
    layout: formData.get("style").toLowerCase(),
  };
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
    localStorage.setItem(storageKey, JSON.stringify([hud, ...saved]));
  } catch (error) {
    console.error("Could not save this HUD in local storage.", error);
    showToast("Could not save this HUD in this browser");
    return;
  }
  form.reset();
  shareDialog.close();
  activeFilter = "All";
  document.querySelectorAll(".filter-chip").forEach((chip) => chip.classList.toggle("selected", chip.dataset.filter === "All"));
  searchInput.value = "";
  sortSelect.value = "newest";
  renderHuds();
  showToast("Your HUD was added to this browser");
  document.querySelector("#library").scrollIntoView({ behavior: "smooth" });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) {
    event.preventDefault();
    searchInput.focus();
  }
});

renderHuds();
