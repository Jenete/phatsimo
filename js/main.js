/* ==========================================================================
   PHATSIMO DIGNIFIED FAREWELLS — INTERACTIVE LOGIC, i18n & COGNITIVE CARE
   ========================================================================== */

const TRANSLATIONS = {
  en: {
    heroEyebrow: "FSP 50826 • Underwritten by Rand Mutual Assurance",
    heroTitle: "Honouring Every Life With Grace, Care & Dignity.",
    heroDesc: "From family cover starting at R100 per person to graveside marquees, hearses, and family support across Hammanskraal, Mabopane, and Mamelodi.",
    heroPrimaryCta: "See Funeral Plans",
    heroSecondaryCta: "Find Nearest Office",
    calmSummary: "Quick Guide: Use the language buttons above to read in Setswana, isiXhosa, or isiZulu. Click Calm Mode to reduce visual movement and keep layouts quiet while reading."
  },
  tn: {
    heroEyebrow: "FSP 50826 • E tshegeditswe ke Rand Mutual Assurance",
    heroTitle: "Re Tlotla Botshelo Bongwe le Bongwe ka Botho le Tlhokomelo.",
    heroDesc: "Go simolola ka R100 ka motho a le mongwe go fitlha ka ditente tsa mabitla, dikoloi tsa phitlho, le kemonokeng ya lelapa kwa Hammanskraal, Mabopane le Mamelodi.",
    heroPrimaryCta: "Bona Mefuta ya Phitlho",
    heroSecondaryCta: "Bona Diofisi tsa Rona",
    calmSummary: "Kaedi e Khutshwane: Dirisa dikgogo tsa puo kwa godimo go bala ka Setswana, isiXhosa, kgotsa isiZulu. Tobetsa Calm Mode go fokotsa motsamao le modumo wa matlho."
  },
  xh: {
    heroEyebrow: "FSP 50826 • Ixhaswe yi-Rand Mutual Assurance",
    heroTitle: "Ukuhlonipha Bonke Ubomi Ngembeko, Inkathalo Nesidima.",
    heroDesc: "Ukusuka ku-R100 ngomntu ngamnye ukuya kwii-marquee zasengcwabeni, iimoto zomngcwabo, nenkxaso yosapho e-Hammanskraal, eMabopane naseMamelodi.",
    heroPrimaryCta: "Jonga Izicwangciso",
    heroSecondaryCta: "Fumana I-Ofisi Ekufutshane",
    calmSummary: "Isikhokelo Esifutshane: Sebenzisa amaqhosha olwimi ngentla ukufunda ngesiTswana, ngesiXhosa, okanye ngesiZulu. Cofa i-Calm Mode ukunciphisa intshukumo nokuxakeka kwamehlo."
  },
  zu: {
    heroEyebrow: "FSP 50826 • Ixhasiwe yi-Rand Mutual Assurance",
    heroTitle: "Ukuhlonipha Zonke Izimpilo Ngesithunzi, Ukunakekela Nenhlanhla.",
    heroDesc: "Kusukela ku-R100 umuntu ngamnye kuya ematendeni amathuna, izimoto zomngcwabo, nokwesekwa komndeni eHammanskraal, eMabopane naseMamelodi.",
    heroPrimaryCta: "Buka Izinhlelo Zomngcwabo",
    heroSecondaryCta: "Thola Ihhovisi Eliseduze",
    calmSummary: "Isiqondiso Esifushane: Sebenzisa izinkinobho zolimi ngenhla ukufunda ngesiTswana, isiXhosa, noma isiZulu. Cindezela i-Calm Mode ukunciphisa ukunyakaza nokukhathala kwamehlo."
  }
};

let activeLanguage = "en";

function applyLanguage(lang) {
  const selectedLang = TRANSLATIONS[lang] ? lang : "en";
  activeLanguage = selectedLang;
  const dict = TRANSLATIONS[selectedLang];
  const textDict = window.PHATSIMO_TEXT_TRANSLATIONS?.[selectedLang] || {};

  // Translate complete text nodes from their original English value so switching
  // languages repeatedly never translates an already translated string.
  document.documentElement.lang = selectedLang;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    if (node.parentElement?.closest("button, a, input, select, textarea, [data-i18n], .lang-group")) continue;
    if (!node.parentElement?.closest("p, li, td, .plan-meta, .plan-members-box, .plan-joining, .split-caption, .gallery-tag, .footer-compliance")) continue;
    if (!node.__phatsimoEnglish) node.__phatsimoEnglish = node.nodeValue;
    const original = node.__phatsimoEnglish;
    const trimmed = original.trim();
    const translated = textDict[trimmed] || textDict[trimmed.toLowerCase()];
    node.nodeValue = translated
      ? original.replace(trimmed, translated)
      : original;
  }

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    if (el.matches("button, a") || !el.matches("p")) return;
    const key = el.dataset.i18n;
    if (dict[key]) {
      if (!el.dataset.englishText) el.dataset.englishText = el.textContent;
      el.textContent = selectedLang === "en" ? el.dataset.englishText : dict[key];
    }
  });
  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.lang === selectedLang);
  });
  const lightboxTitle = document.getElementById("lightbox-title");
  if (lightboxTitle?.dataset.englishTitle) {
    const englishTitle = lightboxTitle.dataset.englishTitle;
    lightboxTitle.textContent = selectedLang === "en"
      ? englishTitle
      : (textDict[englishTitle] || textDict[englishTitle.toLowerCase()] || englishTitle);
  }
  try {
    localStorage.setItem("phatsimo_lang", selectedLang);
  } catch (_) {}
}

async function initBranchMap() {
  const mapElement = document.getElementById("branch-map");
  const statusElement = document.getElementById("branch-map-status");
  const fallbackElement = document.getElementById("branch-locations-fallback");
  if (!mapElement || !fallbackElement) return;

  let branches;
  try {
    branches = JSON.parse(fallbackElement.textContent);
  } catch (_) {
    return;
  }

  // Local file previews cannot fetch sibling JSON files in many browsers, so
  // use the embedded copy there and the JSON data file when hosted normally.
  if (window.location.protocol !== "file:") {
    try {
      const dataUrl = new URL("branch-locations.json", document.baseURI);
      const response = await fetch(dataUrl, { cache: "no-cache" });
      if (response.ok) branches = await response.json();
    } catch (_) {}
  }

  const markers = new Map();
  const controls = new Map();
  branches.forEach((branch, index) => {
    const card = Array.from(document.querySelectorAll("[data-map-branch]"))
      .find((element) => element.dataset.mapBranch === branch.id);
    if (!card) return;

    const precision = document.createElement("p");
    precision.className = "branch-map-precision";
    precision.textContent = branch.precision;
    card.appendChild(precision);

    const actions = document.createElement("div");
    actions.className = "branch-map-actions";

    const focusButton = document.createElement("button");
    focusButton.type = "button";
    focusButton.className = "btn btn-outline";
    focusButton.textContent = "Show on map";
    focusButton.dataset.branchIndex = String(index);
    focusButton.setAttribute("aria-label", `Show ${branch.name} on map`);
    actions.appendChild(focusButton);

    const directions = document.createElement("a");
    directions.className = "branch-map-directions";
    directions.href = `https://www.google.com/maps/dir/?api=1&destination=${branch.lat},${branch.lng}`;
    directions.target = "_blank";
    directions.rel = "noopener noreferrer";
    directions.textContent = "Directions";
    actions.appendChild(directions);
    card.appendChild(actions);
    controls.set(index, { button: focusButton, branch });
  });

  if (!window.L) {
    controls.forEach(({ button }) => {
      button.disabled = true;
      button.textContent = "Map unavailable";
    });
    mapElement.textContent = "The interactive map could not load.";
    if (statusElement) statusElement.textContent = "The interactive map could not load. Use a branch’s Directions link to open it in Google Maps.";
    return;
  }

  const map = window.L.map(mapElement, { scrollWheelZoom: false });
  window.branchMapInstance = map;
  const baseMap = window.L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}", {
    maxZoom: 19,
    attribution: 'Sources: <a href="https://www.esri.com/">Esri</a>, DeLorme, HERE, USGS, Intermap, iPC, NRCAN, Esri Japan, METI, Esri China (Hong Kong), Esri (Thailand), and TomTom'
  }).addTo(map);
  baseMap.on("tileerror", () => {
    if (statusElement) statusElement.textContent = "Map tiles are unavailable on this connection. Use a branch’s Directions link to open it in Google Maps.";
  });

  const bounds = [];
  branches.forEach((branch, index) => {
    const point = [branch.lat, branch.lng];
    bounds.push(point);
    const marker = window.L.circleMarker(point, {
      radius: 9,
      color: "#FFFFFF",
      weight: 3,
      fillColor: "#E85D22",
      fillOpacity: 1
    }).addTo(map);

    const popup = document.createElement("div");
    const title = document.createElement("strong");
    title.textContent = branch.name;
    popup.appendChild(title);
    const address = document.createElement("p");
    address.textContent = branch.address;
    popup.appendChild(address);
    const note = document.createElement("small");
    note.textContent = branch.precision;
    popup.appendChild(note);
    marker.bindPopup(popup);
    markers.set(index, marker);
  });

  controls.forEach(({ button, branch }, index) => {
    button.addEventListener("click", () => {
      const marker = markers.get(index);
      if (marker && window.branchMapInstance) {
        window.branchMapInstance.setView([branch.lat, branch.lng], 15);
        marker.openPopup();
        mapElement.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    });
  });

  map.fitBounds(bounds, { padding: [28, 28] });
  const refreshMapSize = () => window.requestAnimationFrame(() => map.invalidateSize({ pan: false }));
  window.addEventListener("resize", refreshMapSize, { passive: true });
  window.addEventListener("orientationchange", refreshMapSize, { passive: true });
  if ("ResizeObserver" in window) {
    new ResizeObserver(refreshMapSize).observe(mapElement);
  }
  refreshMapSize();
  if (statusElement) statusElement.textContent = "Map tiles © Esri and its data providers. Approximate locations are identified above.";
}

document.addEventListener("DOMContentLoaded", () => {
  // 1. Mobile Navigation Toggle
  const mobileToggle = document.getElementById("mobile-toggle");
  const navLinks = document.getElementById("nav-links");
  if (mobileToggle && navLinks) {
    mobileToggle.addEventListener("click", () => {
      navLinks.classList.toggle("open");
    });
  }

  // 2. Language Switcher
  let savedLang = "en";
  try {
    savedLang = localStorage.getItem("phatsimo_lang") || "en";
  } catch (_) {}
  applyLanguage(savedLang);

  void initBranchMap();

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => applyLanguage(btn.dataset.lang));
  });

  // 3. Plan Casket Tier Switcher (Flatlid vs Dutch Casket)
  const planSwitchers = document.querySelectorAll("[data-plan-switcher]");
  planSwitchers.forEach((switcher) => {
    const buttons = switcher.querySelectorAll("button[data-mode][data-price]");
    const card = switcher.closest(".plan-card");
    const priceEl = card.querySelector("[data-price-display]");
    const casketEl = card.querySelector("[data-casket]");
    const carsEl = card.querySelector("[data-cars]");
    const programmesEl = card.querySelector("[data-programmes]");
    const airtimeEl = card.querySelector("[data-airtime]");
    const noServiceEl = card.querySelector("[data-noservice]");
    const graveboardEl = card.querySelector("[data-graveboard]");
    const casketImage = card.querySelector("[data-casket-image]");

    const setDescription = (element, englishText) => {
      if (!element) return;
      const textNode = document.createTextNode(englishText);
      textNode.__phatsimoEnglish = englishText;
      const translations = window.PHATSIMO_TEXT_TRANSLATIONS?.[activeLanguage] || {};
      textNode.nodeValue = translations[englishText] || translations[englishText.toLowerCase()] || englishText;
      element.replaceChildren(textNode);
    };

    switcher.addEventListener("click", (event) => {
        const btn = event.target.closest("button[data-mode][data-price]");
        if (!btn || !switcher.contains(btn)) return;
        buttons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");

        const mode = btn.dataset.mode;
        if (priceEl) priceEl.textContent = btn.dataset.price;
        setDescription(casketEl, mode === "dutch" ? "Dutch Casket" : "Flatlid Coffin");
        if (casketImage) {
          casketImage.src = mode === "dutch" ? "images/dutch-casket.png" : "images/flatlid-coffin.png";
          casketImage.alt = mode === "dutch" ? "Dutch casket option" : "Flatlid coffin option";
        }
        setDescription(carsEl, mode === "dutch" ? "Hearse + 2 Family Cars" : "Hearse + 1 Family Car");
        setDescription(programmesEl, mode === "dutch" ? "100 Colour Programmes" : "50 Black & White Programmes");
        setDescription(airtimeEl, mode === "dutch" ? "R150 Airtime" : "R100 Airtime");
        setDescription(noServiceEl, mode === "dutch"
          ? "No-service cash payout: R2 500.00"
          : "No-service cash payout: R1 500.00");
        if (graveboardEl) {
          graveboardEl.style.display = mode === "dutch" ? "flex" : "none";
        }
    });
  });

  // 5. All 14 Gallery Items from images.json
  const galleryGrid = document.getElementById("gallery-grid");
  const galleryItems = [
    {
      file: "images/mourners-seated-marquee.jpg",
      title: "Mourners Seated Under Marquee",
      alt: "Family and guests seated under a black-draped marquee, with white floral arrangements on stands.",
      category: "ceremony",
      label: "Ceremony"
    },
    {
      file: "images/casket-lowering.jpg",
      title: "Casket Lowering at Graveside",
      alt: "Men in suits kneeling beside the lowering device as the casket, topped with flowers, is lowered.",
      category: "ceremony",
      label: "Ceremony"
    },
    {
      file: "images/graveside-setup-01.jpg",
      title: "Graveside Setup With Marquees",
      alt: "Graveside venue dressed with black and gold marquees, artificial grass and a black carpet walkway.",
      category: "venue-setup",
      label: "Graveside Setup"
    },
    {
      file: "images/graveside-setup-02.jpg",
      title: "Graveside Setup, Second Angle",
      alt: "Alternate view of the decorated graveside: marquees, seating, artificial grass and black carpet paths.",
      category: "venue-setup",
      label: "Graveside Setup"
    },
    {
      file: "images/graveside-seating-red-carpet.jpg",
      title: "Prepared Seating Area With Red Carpet",
      alt: "Empty seating area under marquees beside the grave, with a red carpet and branded signage, ready for guests.",
      category: "venue-setup",
      label: "Graveside Setup"
    },
    {
      file: "images/casket-in-hearse.jpg",
      title: "White Casket in Hearse",
      alt: "White casket inside the open hearse, with two staff members in suits standing beside it.",
      category: "fleet",
      label: "Fleet"
    },
    {
      file: "images/pallbearers-carrying-casket.jpg",
      title: "Pallbearers Carrying Casket",
      alt: "Pallbearers carrying a white casket from the hearse through the gathered mourners.",
      category: "ceremony",
      label: "Ceremony"
    },
    {
      file: "images/mourners-laying-flowers.jpg",
      title: "Mourners Laying Flowers on Grave",
      alt: "Mourners placing floral tributes on the grave after burial.",
      category: "ceremony",
      label: "Ceremony"
    },
    {
      file: "images/branded-hummer-suv.jpg",
      title: "Branded Hummer SUV",
      alt: "Black Hummer SUV with the company logo on the side, parked at the cemetery.",
      category: "fleet",
      label: "Fleet"
    },
    {
      file: "images/branded-mercedes-vans.jpg",
      title: "Two Branded Mercedes Vans",
      alt: "Two white Mercedes-Benz vans with company branding, parked side by side.",
      category: "fleet",
      label: "Fleet"
    },
    {
      file: "images/mourners-walking-graveside.jpg",
      title: "Mourners Walking at Graveside",
      alt: "Two women in black holding hands as they walk on the artificial grass at the graveside, one carrying flowers.",
      category: "ceremony",
      label: "Ceremony"
    },
    {
      file: "images/branded-umbrellas.jpg",
      title: "Branded Umbrellas at Graveside",
      alt: "Black umbrellas printed with the company logo and contact number, held over guests at the graveside.",
      category: "branding",
      label: "Hospitality & Shade"
    },
    {
      file: "images/mourner-with-wreath.jpg",
      title: "Staff Member Holding White Wreath",
      alt: "Woman in sunglasses holding a large white floral wreath at the graveside.",
      category: "ceremony",
      label: "Ceremony"
    },
    {
      file: "images/mourner-carrying-flowers.jpg",
      title: "Staff Member Carrying Floral Arrangement",
      alt: "Woman in black carrying a white floral arrangement along the artificial grass path.",
      category: "ceremony",
      label: "Ceremony"
    }
  ];

  if (galleryGrid) {
    const isPreview = galleryGrid.dataset.limit === "6";
    const itemsToShow = isPreview ? galleryItems.slice(0, 6) : galleryItems;

    const renderGallery = (filter = "all") => {
      galleryGrid.innerHTML = "";
      const filtered = filter === "all"
        ? itemsToShow
        : itemsToShow.filter((item) => item.category === filter);

      filtered.forEach((item) => {
        const card = document.createElement("div");
        card.className = "gallery-card";
        card.innerHTML = `
          <img src="${item.file}" alt="${item.alt}" loading="lazy">
          <div class="gallery-card-overlay">
            <span class="gallery-tag">${item.label}</span>
          </div>
        `;
        card.addEventListener("click", () => openLightbox(item));
        galleryGrid.appendChild(card);
      });
      applyLanguage(activeLanguage);
    };

    renderGallery();

    const filterButtons = document.querySelectorAll(".filter-btn");
    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        filterButtons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderGallery(btn.dataset.filter);
      });
    });
  }

  // 6. Lightbox Viewer
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxTitle = document.getElementById("lightbox-title");
  const lightboxClose = document.getElementById("lightbox-close");

  function openLightbox(item) {
    if (!lightbox) return;
    const textDict = window.PHATSIMO_TEXT_TRANSLATIONS?.[activeLanguage] || {};
    lightboxImg.src = item.file;
    lightboxImg.alt = item.alt;
    lightboxTitle.dataset.englishTitle = item.title;
    lightboxTitle.textContent = textDict[item.title] || textDict[item.title.toLowerCase()] || item.title;
    lightbox.classList.add("open");
  }

  if (lightboxClose && lightbox) {
    lightboxClose.addEventListener("click", () => lightbox.classList.remove("open"));
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) lightbox.classList.remove("open");
    });
  }

  // 7. Inquiry / Policy Join Form Handler
  const inquiryForm = document.getElementById("inquiry-form");
  if (inquiryForm) {
    const params = new URLSearchParams(window.location.search);
    const selectedPlan = params.get("plan");
    const planSelect = document.getElementById("plan-select");
    if (selectedPlan && planSelect) {
      planSelect.value = selectedPlan;
    }

    inquiryForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const office = document.getElementById("office-select").value;
      const branchNumbers = {
        "Majaneng": "27817233050",
        "Kopanong Mall": "27750524094",
        "Mabopane": "27712900361",
        "Mamelodi East": "27674537314"
      };
      const phone = branchNumbers[office];
      if (!phone) return;

      const name = document.getElementById("full-name").value.trim();
      const customerPhone = document.getElementById("phone").value.trim();
      const selectedPlan = planSelect?.value || "Not specified";
      const details = document.getElementById("message").value.trim();
      const message = [
        "Phatsimo callback / cover request",
        `Name: ${name}`,
        `My phone / WhatsApp: ${customerPhone}`,
        `Preferred branch: ${office}`,
        `Interested plan / service: ${selectedPlan}`,
        `Additional details: ${details || "None"}`
      ].join("\n");

      window.location.assign(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`);
    });
  }
});
