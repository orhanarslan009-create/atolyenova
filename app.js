(function () {
  const STORAGE_KEY = "sitekur_cfg_atolyenova";

  // Mobile drawer menu
  const menuBtn = document.querySelector(".menu-btn");
  const navLinks = document.querySelector(".nav-links");
  if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", () => {
      navLinks.classList.toggle("open");
    });
  }

  // Pricing monthly/yearly toggle
  const billingBtns = document.querySelectorAll("[data-billing]");
  billingBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const mode = btn.getAttribute("data-billing");
      billingBtns.forEach((b) => b.classList.toggle("active", b === btn));
      document.querySelectorAll("[data-price-monthly]").forEach((el) => {
        const monthly = el.getAttribute("data-price-monthly") || "";
        const yearly = el.getAttribute("data-price-yearly") || monthly;
        el.textContent = mode === "yearly" ? yearly : monthly;
      });
    });
  });

  // FAQ accordion
  document.querySelectorAll(".faq-q").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".faq-item");
      if (item) item.classList.toggle("open");
    });
  });

  // Live Contact Form confirmation
  const contactForm = document.getElementById("publicContactForm");
  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const status = document.getElementById("contactStatus");
      if (status) {
        status.style.display = "block";
        status.className = "alert-box alert-ok";
        status.textContent = "Mesajınız alındı! En kısa sürede size dönüş yapacağız.";
      }
      contactForm.reset();
    });
  }

  // Hydrate overrides written by admin.html
  function applyConfig(cfg) {
    if (!cfg || typeof cfg !== "object") return;
    if (cfg.accentHex && /^#[0-9A-Fa-f]{6}$/.test(cfg.accentHex)) {
      document.documentElement.style.setProperty("--accent", cfg.accentHex);
    }
    document.querySelectorAll("[data-bind]").forEach((el) => {
      const path = el.getAttribute("data-bind");
      if (!path) return;
      const val = path.split(".").reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), cfg);
      if (typeof val === "string" && val.length > 0) {
        el.textContent = val;
      }
    });
    const domainBanner = document.getElementById("liveDomainBadge");
    if (domainBanner && cfg.customDomain) {
      domainBanner.textContent = cfg.customDomain;
    }
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) applyConfig(JSON.parse(raw));
  } catch (_) {}
})();