const ethiopiaItems = [
  // Heritage & History (14)
  { title: "Bete Giyorgis Rock-Hewn Church, Lalibela", query: "Bete Giyorgis Lalibela Ethiopia", category: "heritage" },
  { title: "Fasil Ghebbi Royal Enclosure, Gondar", query: "Fasil Ghebbi Gondar Ethiopia", category: "heritage" },
  { title: "Axum Ancient Obelisks & Stelae", query: "Axum obelisk Ethiopia", category: "heritage" },
  { title: "Debre Berhan Selassie Church, Gondar", query: "Debre Berhan Selassie Gondar", category: "heritage" },
  { title: "Fasilides Bath, Gondar", query: "Fasilides Bath Gondar", category: "heritage" },
  { title: "Bete Medhane Alem, Lalibela", query: "Lalibela rock hewn church Ethiopia", category: "heritage" },
  { title: "Yeha Temple Ancient Ruins", query: "Yeha temple Ethiopia", category: "heritage" },
  { title: "Tiya Carved Stelae Field", query: "Tiya stelae Ethiopia", category: "heritage" },
  { title: "Sof Omar Caves, Bale", query: "Sof Omar caves Ethiopia", category: "heritage" },
  { title: "Harar Jugol Historic Fortified Wall", query: "Harar Jugol Ethiopia", category: "heritage" },
  { title: "Empress Mentewab Palace Ruins", query: "Gondar castle Ethiopia", category: "heritage" },
  { title: "Abuna Yemata Guh Cliff Church", query: "Abuna Yemata Guh Tigray Ethiopia", category: "heritage" },
  { title: "Bete Maryam Courtyard, Lalibela", query: "Lalibela church Ethiopia", category: "heritage" },
  { title: "Gondarine Stone Bridges & Castles", query: "Gondar Ethiopia architecture", category: "heritage" },

  // Highlands & Nature (13)
  { title: "Simien Mountains National Park Escarpment", query: "Simien Mountains National Park Ethiopia", category: "nature" },
  { title: "Blue Nile Falls (Tis Issat), Bahir Dar", query: "Blue Nile Falls Ethiopia", category: "nature" },
  { title: "Lake Tana & Island Monasteries", query: "Lake Tana Ethiopia", category: "nature" },
  { title: "Danakil Depression & Erta Ale", query: "Erta Ale Danakil Ethiopia", category: "nature" },
  { title: "Dallol Sulfur Springs, Afar", query: "Dallol Ethiopia", category: "nature" },
  { title: "Bale Mountains National Park Highlands", query: "Bale Mountains Ethiopia", category: "nature" },
  { title: "Ras Dashen Mountain Peak", query: "Simien Mountains landscape Ethiopia", category: "nature" },
  { title: "Rift Valley Lakes & Escarpment", query: "Ethiopian Rift Valley lake", category: "nature" },
  { title: "Gelada Baboons in Simien Highlands", query: "Gelada baboon Simien Ethiopia", category: "nature" },
  { title: "Jinbar Waterfall Gorge", query: "Simien waterfall Ethiopia", category: "nature" },
  { title: "Wenchi Crater Lake & Forest", query: "Wenchi crater lake Ethiopia", category: "nature" },
  { title: "Omo River Valley Landscapes", query: "Omo valley Ethiopia", category: "nature" },
  { title: "Sunrise Over Ethiopian Highlands", query: "Ethiopian highlands sunrise", category: "nature" },

  // Culture & Coffee (12)
  { title: "Traditional Ethiopian Coffee Ceremony (ቡና)", query: "Ethiopian coffee ceremony", category: "culture" },
  { title: "Freshly Roasted Ethiopian Arabica Beans", query: "roasted coffee beans", category: "culture" },
  { title: "Timkat Epiphany Celebration", query: "Timkat Ethiopia", category: "culture" },
  { title: "Meskel Festival Bonfire & Procession", query: "Meskel Ethiopia", category: "culture" },
  { title: "Habesha Kemis Traditional Attire", query: "Habesha kemis Ethiopia", category: "culture" },
  { title: "Traditional Ethiopian Injera & Feast", query: "Injera Ethiopian food", category: "culture" },
  { title: "Masinko & Krar Traditional Music", query: "Masinko Krar Ethiopian instrument", category: "culture" },
  { title: "Eskista Traditional Dance", query: "Ethiopian traditional dance", category: "culture" },
  { title: "Harari Basketry & Cultural Craft", query: "Harar Ethiopia", category: "culture" },
  { title: "Dorze Bamboo Weaving & Heritage", query: "Dorze Ethiopia", category: "culture" },
  { title: "Ethiopian Silver & Brass Crosses", query: "Ethiopian cross", category: "culture" },
  { title: "Highland Spices & Berbere Market", query: "Berbere Ethiopian spice market", category: "culture" },

  // Cities & Landmarks (11)
  { title: "Addis Ababa Skyline & Entoto Hills", query: "Addis Ababa skyline Ethiopia", category: "cities" },
  { title: "Meskel Square, Addis Ababa", query: "Meskel Square Addis Ababa", category: "cities" },
  { title: "Gondar Piazza & City View", query: "Gondar city Ethiopia", category: "cities" },
  { title: "Bahir Dar Palm-Lined Avenues", query: "Bahir Dar Ethiopia", category: "cities" },
  { title: "Hawassa Lakefront & Promenade", query: "Hawassa Ethiopia", category: "cities" },
  { title: "Arba Minch & Nechisar Viewpoint", query: "Arba Minch Ethiopia", category: "cities" },
  { title: "Dire Dawa Historic Railway Quarter", query: "Dire Dawa Ethiopia", category: "cities" },
  { title: "Mekelle Highland Cityscape", query: "Mekelle Ethiopia", category: "cities" },
  { title: "Adama & Rift Valley Gateway", query: "Adama Ethiopia", category: "cities" },
  { title: "Entoto Observatory & Forest View", query: "Entoto Addis Ababa Ethiopia", category: "cities" },
  { title: "Golden Hour Over Addis Ababa", query: "Addis Ababa Ethiopia", category: "cities" }
];

function createEthiopiaCardSvg(id, title, category) {
  const safeTitle = String(title).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const safeCat = String(category).toUpperCase();
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
      <defs>
        <linearGradient id="ethBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#064e3b"/>
          <stop offset="52%" stop-color="#0f172a"/>
          <stop offset="100%" stop-color="#7f1d1d"/>
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill="url(#ethBg)"/>
      <rect x="0" y="0" width="800" height="10" fill="#16a34a"/>
      <rect x="0" y="10" width="800" height="10" fill="#eab308"/>
      <rect x="0" y="20" width="800" height="10" fill="#dc2626"/>
      <rect x="44" y="54" width="712" height="502" rx="22" fill="rgba(15,23,42,0.55)" stroke="#facc15" stroke-opacity="0.4" stroke-width="2"/>
      <text x="80" y="130" fill="#facc15" font-family="Arial, sans-serif" font-size="22" font-weight="bold" letter-spacing="3">#${id} • ${safeCat} • ETHIOPIA</text>
      <text x="80" y="285" fill="#ffffff" font-family="Arial, sans-serif" font-size="30" font-weight="bold">${safeTitle}</text>
      <text x="80" y="510" fill="#94a3b8" font-family="Arial, sans-serif" font-size="18">CodeAlpha Frontend Task 1 — Ethiopia Gallery</text>
    </svg>
  `.trim();
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

const images = ethiopiaItems.map((item, idx) => {
  const fallback = createEthiopiaCardSvg(idx + 1, item.title, item.category);
  return {
    id: idx + 1,
    title: item.title,
    query: item.query,
    category: item.category,
    src: fallback,
    fallback
  };
});

let activeCategory = "all";
let searchQuery = "";
let visibleImages = [...images];
let currentIndex = 0;
let touchStartX = 0;

// DOM Elements
const galleryGrid = document.getElementById("galleryGrid");
const filterGroup = document.getElementById("filterGroup");
const searchInput = document.getElementById("searchInput");
const resultsCount = document.getElementById("resultsCount");
const emptyState = document.getElementById("emptyState");
const resetFiltersBtn = document.getElementById("resetFiltersBtn");

const themeToggle = document.getElementById("themeToggle");
const themeIcon = document.getElementById("themeIcon");
const themeLabel = document.getElementById("themeLabel");

const lightbox = document.getElementById("lightbox");
const lightboxBackdrop = document.getElementById("lightboxBackdrop");
const lightboxFigure = document.getElementById("lightboxFigure");
const lightboxImg = document.getElementById("lightboxImg");
const lightboxTitle = document.getElementById("lightboxTitle");
const lightboxCategory = document.getElementById("lightboxCategory");
const lightboxCounter = document.getElementById("lightboxCounter");
const closeLightboxBtn = document.getElementById("closeLightbox");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");

// Search Wikimedia Commons automatically for a matching photo URL
async function fetchCommonsPhoto(searchText) {
  const params = new URLSearchParams({
    action: "query",
    generator: "search",
    gsrnamespace: "6", // File namespace
    gsrsearch: `${searchText} filetype:bitmap`,
    gsrlimit: "5",
    prop: "imageinfo",
    iiprop: "url",
    iiurlwidth: "1000",
    format: "json",
    origin: "*"
  });

  const url = `https://commons.wikimedia.org/w/api.php?${params.toString()}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Network error");
  const data = await res.json();

  const pages = data?.query?.pages ? Object.values(data.query.pages) : [];
  for (const page of pages) {
    const info = page?.imageinfo?.[0];
    const candidate = info?.thumburl || info?.url;
    if (candidate && /\.(jpe?g|png|webp)(\?|$)/i.test(candidate)) {
      return candidate;
    }
  }
  return null;
}

// Auto-search photos in background batches so UI stays smooth
async function autoLoadEthiopiaPhotos() {
  const batchSize = 5;
  for (let i = 0; i < images.length; i += batchSize) {
    const batch = images.slice(i, i + batchSize);
    await Promise.all(
      batch.map(async (item) => {
        try {
          const foundUrl = await fetchCommonsPhoto(item.query);
          if (foundUrl) {
            item.src = foundUrl;
            const cardImg = galleryGrid.querySelector(`img[data-id="${item.id}"]`);
            if (cardImg) {
              cardImg.src = foundUrl;
            }
            if (!lightbox.hidden && visibleImages[currentIndex]?.id === item.id) {
              lightboxImg.src = foundUrl;
            }
          }
        } catch {
          // Keep fallback SVG card silently if request fails
        }
      })
    );
  }
}

function filterAndRender() {
  const query = searchQuery.trim().toLowerCase();

  visibleImages = images.filter((item) => {
    const matchesCategory = activeCategory === "all" || item.category === activeCategory;
    const matchesQuery =
      !query ||
      item.title.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query);
    return matchesCategory && matchesQuery;
  });

  renderGallery();
}

function renderGallery() {
  galleryGrid.innerHTML = "";

  if (visibleImages.length === 0) {
    emptyState.hidden = false;
    resultsCount.textContent = "Showing 0 photos";
    return;
  }

  emptyState.hidden = true;
  resultsCount.textContent = `Showing ${visibleImages.length} ${
    visibleImages.length === 1 ? "photo" : "photos"
  }`;

  visibleImages.forEach((item, index) => {
    const card = document.createElement("article");
    card.className = "gallery-card";
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `Open ${item.title} in lightbox`);

    const img = document.createElement("img");
    img.src = item.src;
    img.alt = item.title;
    img.dataset.id = String(item.id);
    img.onerror = () => {
      if (img.src !== item.fallback) {
        img.src = item.fallback;
      }
    };

    const overlay = document.createElement("div");
    overlay.className = "gallery-overlay";
    overlay.innerHTML = `
      <span class="card-category">${item.category}</span>
      <h3 class="card-title">${item.id}. ${item.title}</h3>
    `;

    card.appendChild(img);
    card.appendChild(overlay);

    card.addEventListener("click", () => openLightbox(index));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openLightbox(index);
      }
    });

    galleryGrid.appendChild(card);
  });
}

function openLightbox(index) {
  if (!visibleImages.length) return;
  currentIndex = index;
  updateLightbox();
  lightbox.hidden = false;
  document.body.style.overflow = "hidden";
  closeLightboxBtn.focus();
}

function closeLightbox() {
  lightbox.hidden = true;
  document.body.style.overflow = "";
}

function updateLightbox() {
  const item = visibleImages[currentIndex];
  if (!item) return;

  lightboxImg.onerror = () => {
    if (lightboxImg.src !== item.fallback) {
      lightboxImg.src = item.fallback;
    }
  };
  lightboxImg.src = item.src;
  lightboxImg.alt = item.title;
  lightboxTitle.textContent = `${item.id}. ${item.title}`;
  lightboxCategory.textContent = item.category;
  lightboxCounter.textContent = `${currentIndex + 1} / ${visibleImages.length}`;
}

function showNext() {
  if (!visibleImages.length) return;
  currentIndex = (currentIndex + 1) % visibleImages.length;
  updateLightbox();
}

function showPrev() {
  if (!visibleImages.length) return;
  currentIndex = (currentIndex - 1 + visibleImages.length) % visibleImages.length;
  updateLightbox();
}

// Category filter clicks
filterGroup.addEventListener("click", (e) => {
  const btn = e.target.closest(".filter-btn");
  if (!btn) return;

  activeCategory = btn.dataset.category;
  filterGroup.querySelectorAll(".filter-btn").forEach((b) => {
    const isActive = b === btn;
    b.classList.toggle("active", isActive);
    b.setAttribute("aria-selected", String(isActive));
  });

  filterAndRender();
});

// Search input
searchInput.addEventListener("input", (e) => {
  searchQuery = e.target.value;
  filterAndRender();
});

// Reset filters
resetFiltersBtn.addEventListener("click", () => {
  activeCategory = "all";
  searchQuery = "";
  searchInput.value = "";

  filterGroup.querySelectorAll(".filter-btn").forEach((btn) => {
    const isAll = btn.dataset.category === "all";
    btn.classList.toggle("active", isAll);
    btn.setAttribute("aria-selected", String(isAll));
  });

  filterAndRender();
});

// Theme toggle
themeToggle.addEventListener("click", () => {
  const html = document.documentElement;
  const isLight = html.getAttribute("data-theme") === "light";
  const nextTheme = isLight ? "dark" : "light";

  html.setAttribute("data-theme", nextTheme);
  themeIcon.textContent = nextTheme === "light" ? "🌙" : "☀️";
  themeLabel.textContent = nextTheme === "light" ? "Dark" : "Light";
});

// Lightbox controls
closeLightboxBtn.addEventListener("click", closeLightbox);
lightboxBackdrop.addEventListener("click", closeLightbox);
nextBtn.addEventListener("click", showNext);
prevBtn.addEventListener("click", showPrev);

document.addEventListener("keydown", (e) => {
  if (lightbox.hidden) return;
  if (e.key === "Escape") closeLightbox();
  if (e.key === "ArrowRight") showNext();
  if (e.key === "ArrowLeft") showPrev();
});

// Touch swipe support for mobile lightbox
lightboxFigure.addEventListener(
  "touchstart",
  (e) => {
    touchStartX = e.changedTouches[0].screenX;
  },
  { passive: true }
);

lightboxFigure.addEventListener(
  "touchend",
  (e) => {
    const touchEndX = e.changedTouches[0].screenX;
    const deltaX = touchEndX - touchStartX;
    if (Math.abs(deltaX) > 45) {
      if (deltaX < 0) showNext();
      else showPrev();
    }
  },
  { passive: true }
);

// Initial render + automatic photo lookup
filterAndRender();
autoLoadEthiopiaPhotos();
