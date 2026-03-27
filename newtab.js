// Colors sourced from Chromium's selected_colors_info.h & customize_chrome_colors.cc
const COLORS = [
  { name: "Default",       bg: null },
  { name: "Blue",          bg: "#14539A" },
  { name: "Light Blue",    bg: "#5D93E4" },
  { name: "Dark Blue",     bg: "#1565C0" },
  { name: "Cool Grey",     bg: "#787F91" },
  { name: "Midnight Blue", bg: "#37474F" },
  { name: "Teal",          bg: "#199DA9" },
  { name: "Dark Teal",     bg: "#006E78" },
  { name: "Green",         bg: "#275D2B" },
  { name: "Purple",        bg: "#5B3689" },
  { name: "Pink",          bg: "#A0144F" },
  { name: "Red",           bg: "#B71C1C" },
];

// --- Favicon ---
function getChromeFaviconUrl(pageUrl) {
  const url = new URL(chrome.runtime.getURL("/_favicon/"));
  url.searchParams.set("pageUrl", pageUrl);
  url.searchParams.set("size", "128");
  return url.toString();
}

function getGoogleFaviconUrl(pageUrl) {
  const domain = new URL(pageUrl).hostname;
  return `https://www.google.com/s2/favicons?domain=${domain}&sz=128`;
}

function setFavicon(img, pageUrl) {
  img.src = getChromeFaviconUrl(pageUrl);
  img.addEventListener("load", () => {
    // Chrome returns a 16x16 globe for missing favicons — fall back to Google's service
    if (img.naturalWidth <= 16) {
      img.src = getGoogleFaviconUrl(pageUrl);
    }
  }, { once: true });
}

// --- Bookmarks ---
function renderBookmarks(bookmarks) {
  const container = document.getElementById("shortcuts");
  container.innerHTML = "";
  for (const bm of bookmarks) {
    if (!bm.url) continue;
    const a = document.createElement("a");
    a.className = "shortcut";
    a.href = bm.url;

    const iconWrap = document.createElement("div");
    iconWrap.className = "icon-wrapper";
    const img = document.createElement("img");
    setFavicon(img, bm.url);
    img.alt = "";
    iconWrap.appendChild(img);

    const label = document.createElement("span");
    label.className = "shortcut-label";
    label.textContent = bm.title || new URL(bm.url).hostname;

    a.appendChild(iconWrap);
    a.appendChild(label);
    container.appendChild(a);
  }
}

chrome.bookmarks.getChildren("1", (children) => {
  renderBookmarks(children);
});

// --- Color / theme logic ---
function isColorDark(hex) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 < 140;
}

function applyColor(hex) {
  if (hex) {
    document.body.setAttribute("data-bg", "");
    document.body.style.setProperty("--bg", hex);
    document.body.classList.toggle("dark-bg", isColorDark(hex));
  } else {
    document.body.removeAttribute("data-bg");
    document.body.style.removeProperty("--bg");
    document.body.classList.remove("dark-bg");
  }
}

// Load saved color
chrome.storage.local.get("bgColor", ({ bgColor }) => {
  applyColor(bgColor || null);
  buildColorGrid(bgColor || null);
});

// --- Color picker panel ---
const panel = document.getElementById("color-panel");
const btn = document.getElementById("customize-btn");

btn.addEventListener("click", (e) => {
  e.stopPropagation();
  panel.classList.toggle("hidden");
});

document.addEventListener("click", (e) => {
  if (!panel.contains(e.target)) {
    panel.classList.add("hidden");
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") panel.classList.add("hidden");
});

function buildColorGrid(activeColor) {
  const grid = document.getElementById("color-grid");
  grid.innerHTML = "";

  for (const c of COLORS) {
    const swatch = document.createElement("button");
    swatch.className = "color-swatch";
    swatch.title = c.name;

    if (c.bg === null) {
      swatch.classList.add("default-swatch");
    } else {
      swatch.style.backgroundColor = c.bg;
    }

    if (c.bg === activeColor) {
      swatch.classList.add("active");
    }

    swatch.addEventListener("click", () => {
      grid.querySelectorAll(".color-swatch").forEach((s) => s.classList.remove("active"));
      swatch.classList.add("active");
      applyColor(c.bg);
      chrome.storage.local.set({ bgColor: c.bg || "" });
    });

    grid.appendChild(swatch);
  }
}
