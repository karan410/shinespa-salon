/**
 * Shine Unisex Spa & Salon — Shared Multipage Interactions & WhatsApp Enquiry Engine
 * All enquiries route directly to WhatsApp: +91 82358 91155
 */

(() => {
  const WHATSAPP_NUMBER = "918235891155";
  const THEME_STORAGE_KEY = "shine-hero-theme";

  /* ------------------------------------------------------------------------
     1. Dual Reference Theme Toggle (Obsidian Luméra <-> Warm Sand Glowmuse)
     ------------------------------------------------------------------------ */
  const applyHeroTheme = (theme) => {
    const resolved = theme === "sand" ? "sand" : "dark";
    document.documentElement.setAttribute("data-hero-theme", resolved);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, resolved);
    } catch {
      /* Ignore storage restrictions */
    }
    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      const nextLabel = resolved === "sand" ? "Obsidian Mode" : "Sand Mode";
      const labelSpan = btn.querySelector("[data-theme-label]");
      if (labelSpan) labelSpan.textContent = nextLabel;
      btn.setAttribute("aria-pressed", String(resolved === "sand"));
    });
  };

  try {
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    if (savedTheme) applyHeroTheme(savedTheme);
  } catch {
    /* Default dark obsidian hero */
  }

  document.addEventListener("click", (event) => {
    const toggleBtn = event.target.closest("[data-theme-toggle]");
    if (!toggleBtn) return;
    const current = document.documentElement.getAttribute("data-hero-theme");
    applyHeroTheme(current === "sand" ? "dark" : "sand");
  });

  /* ------------------------------------------------------------------------
     2. WhatsApp URL Builder & Quick Enquiry Modal (<dialog closedby="any">)
     ------------------------------------------------------------------------ */
  const buildWhatsAppUrl = (message) => {
    const encoded = encodeURIComponent(message.trim());
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encoded}`;
  };

  const openWhatsAppWithFallback = (url, statusBox) => {
    const popup = window.open(url, "_blank", "noopener,noreferrer");
    if (statusBox) {
      statusBox.hidden = false;
      statusBox.innerHTML = popup
        ? `Opening WhatsApp chat with Shine Unisex Spa & Salon (+91 82358 91155). <a href="${url}" target="_blank" rel="noopener noreferrer">Click here if WhatsApp did not open</a>.`
        : `Your enquiry is ready! <a href="${url}" target="_blank" rel="noopener noreferrer">Tap here to send on WhatsApp (+91 82358 91155)</a>.`;
    }
  };

  // Fallback for browsers without <dialog closedby="any"> support
  const attachDialogLightDismissFallback = (dialog) => {
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;
    dialog.addEventListener("click", (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const inside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!inside) dialog.close();
    });
  };

  document.querySelectorAll("dialog").forEach(attachDialogLightDismissFallback);

  // Mobile navigation drawer
  const mobileNavDialog = document.getElementById("mobileNavDialog");
  const mobileNavTrigger = document.getElementById("mobileNavTrigger");
  if (mobileNavDialog && mobileNavTrigger) {
    mobileNavTrigger.addEventListener("click", () => mobileNavDialog.showModal());
    mobileNavDialog.querySelectorAll("[data-close-dialog]").forEach((btn) => {
      btn.addEventListener("click", () => mobileNavDialog.close());
    });
  }

  // Quick WhatsApp Enquiry Dialog
  const enquiryDialog = document.getElementById("quickEnquiryDialog");
  const quickServiceInput = document.getElementById("quickService");
  const quickForm = document.getElementById("quickEnquiryForm");
  const quickStatus = document.getElementById("quickEnquiryStatus");

  document.addEventListener("click", (event) => {
    const trigger = event.target.closest("[data-enquire-service]");
    if (!trigger) return;
    const serviceName = trigger.getAttribute("data-enquire-service") || "General Salon & Spa Enquiry";

    if (enquiryDialog && quickServiceInput) {
      quickServiceInput.value = serviceName;
      if (quickStatus) quickStatus.hidden = true;
      enquiryDialog.showModal();
    } else {
      const url = buildWhatsAppUrl(
        `Hello Shine Unisex Spa & Salon,\nI would like to enquire about: ${serviceName}.`
      );
      window.open(url, "_blank", "noopener,noreferrer");
    }
  });

  if (enquiryDialog) {
    enquiryDialog.querySelectorAll("[data-close-dialog]").forEach((btn) => {
      btn.addEventListener("click", () => enquiryDialog.close());
    });
  }

  /* ------------------------------------------------------------------------
     3. Accessible Form Validation & WhatsApp Submission
     ------------------------------------------------------------------------ */
  const setupWhatsAppForm = (form, statusEl, formatter) => {
    if (!form) return;
    const controls = Array.from(form.querySelectorAll("input, select, textarea"));

    const validateControl = (control) => {
      const errorEl = form.querySelector(`[data-error-for="${control.id}"]`);
      if (control.checkValidity()) {
        control.removeAttribute("aria-invalid");
        if (errorEl) errorEl.textContent = "";
        return true;
      }
      control.setAttribute("aria-invalid", "true");
      if (errorEl) {
        errorEl.textContent = control.validationMessage || "Please check this field.";
      }
      return false;
    };

    controls.forEach((control) => {
      control.addEventListener("blur", () => {
        if (control.value.trim() !== "" || control.required) {
          validateControl(control);
        }
      });
      control.addEventListener("input", () => {
        if (control.getAttribute("aria-invalid") === "true" && control.checkValidity()) {
          control.removeAttribute("aria-invalid");
          const errorEl = form.querySelector(`[data-error-for="${control.id}"]`);
          if (errorEl) errorEl.textContent = "";
        }
      });
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      let firstInvalid = null;
      controls.forEach((control) => {
        if (!validateControl(control) && !firstInvalid) {
          firstInvalid = control;
        }
      });
      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      const data = new FormData(form);
      const message = formatter(data);
      const waUrl = buildWhatsAppUrl(message);
      openWhatsAppWithFallback(waUrl, statusEl);
    });
  };

  setupWhatsAppForm(quickForm, quickStatus, (data) => {
    return [
      "Hello Shine Unisex Spa & Salon,",
      `I would like to enquire about: ${data.get("service") || "Salon & Spa Services"}`,
      `Name: ${data.get("name")}`,
      `Phone: ${data.get("phone")}`,
      `Preferred Branch: ${data.get("branch") || "RPS More (Pillar No. 156)"}`,
      data.get("notes") ? `Preferred Time / Notes: ${data.get("notes")}` : ""
    ]
      .filter(Boolean)
      .join("\n");
  });

  // Contact page full enquiry form
  const contactForm = document.getElementById("contactEnquiryForm");
  const contactStatus = document.getElementById("contactEnquiryStatus");
  setupWhatsAppForm(contactForm, contactStatus, (data) => {
    return [
      "Hello Shine Unisex Spa & Salon,",
      "New Website Enquiry:",
      `Name: ${data.get("fullName")}`,
      `Phone: ${data.get("phone")}`,
      `Service Category: ${data.get("category")}`,
      `Branch: ${data.get("branch")}`,
      data.get("preferredDate") ? `Preferred Date: ${data.get("preferredDate")}` : "",
      data.get("message") ? `Notes: ${data.get("message")}` : ""
    ]
      .filter(Boolean)
      .join("\n");
  });

  // Spa customizer form (spa.html)
  const spaForm = document.getElementById("spaEnquiryForm");
  const spaStatus = document.getElementById("spaEnquiryStatus");
  setupWhatsAppForm(spaForm, spaStatus, (data) => {
    return [
      "Hello Shine Unisex Spa & Salon (The Relaxing Zone),",
      "I would like to enquire about a Spa & Body Massage session:",
      `Therapy: ${data.get("therapy")}`,
      `Duration: ${data.get("duration")}`,
      `Branch: ${data.get("branch")}`,
      `Name: ${data.get("name")}`,
      `Phone: ${data.get("phone")}`,
      data.get("preferredSlot") ? `Preferred Slot: ${data.get("preferredSlot")}` : ""
    ]
      .filter(Boolean)
      .join("\n");
  });

  /* ------------------------------------------------------------------------
     4. Home Page Experts Showcase Carousel
     ------------------------------------------------------------------------ */
  const expertsCarousel = document.querySelector("[data-experts-carousel]");
  if (expertsCarousel) {
    const slides = [
      {
        name: "Senior Skin & Glow Specialist",
        role: "Facials, De-Tan & Skin Rejuvenation",
        img: "assets/images/skin-facial.jpg",
        alt: "Shine Unisex Salon skincare specialist applying a luminous facial treatment"
      },
      {
        name: "Lead Hair & Bridal Stylist",
        role: "Precision Cuts, Keratin & Styling",
        img: "assets/images/hair-styling.jpg",
        alt: "Glossy hair styling session inside Shine Unisex Salon"
      },
      {
        name: "Holistic Spa & Wellness Therapist",
        role: "Aroma Body Massage & Stress Relief",
        img: "assets/images/spa-massage.jpg",
        alt: "Calming candlelit spa wellness suite at Shine Unisex Spa & Salon"
      },
      {
        name: "Men's Grooming Director",
        role: "Tailored Cuts, Beard & Facial Care",
        img: "assets/images/mens-grooming.jpg",
        alt: "Refined men's grooming portrait at Shine Unisex Salon"
      }
    ];

    let index = 0;
    const imgEl = expertsCarousel.querySelector("[data-expert-img]");
    const nameEl = expertsCarousel.querySelector("[data-expert-name]");
    const roleEl = expertsCarousel.querySelector("[data-expert-role]");
    const dots = Array.from(expertsCarousel.querySelectorAll("[data-expert-dot]"));
    const prevBtn = expertsCarousel.querySelector("[data-expert-prev]");
    const nextBtn = expertsCarousel.querySelector("[data-expert-next]");

    const renderSlide = (nextIdx) => {
      index = (nextIdx + slides.length) % slides.length;
      const slide = slides[index];
      if (imgEl) {
        imgEl.src = slide.img;
        imgEl.alt = slide.alt;
      }
      if (nameEl) nameEl.textContent = slide.name;
      if (roleEl) roleEl.textContent = slide.role;
      dots.forEach((dot, i) => {
        dot.setAttribute("aria-current", i === index ? "true" : "false");
      });
    };

    prevBtn?.addEventListener("click", () => renderSlide(index - 1));
    nextBtn?.addEventListener("click", () => renderSlide(index + 1));
    dots.forEach((dot, i) => dot.addEventListener("click", () => renderSlide(i)));
  }

  /* ------------------------------------------------------------------------
     5. Category Filtering (Services & Gallery Pages)
     ------------------------------------------------------------------------ */
  const filterGroup = document.querySelector("[data-filter-group]");
  if (filterGroup) {
    const buttons = Array.from(filterGroup.querySelectorAll("[data-filter]"));
    const targets = Array.from(document.querySelectorAll("[data-category]"));

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const selected = btn.getAttribute("data-filter");
        buttons.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        targets.forEach((item) => {
          const cats = (item.getAttribute("data-category") || "").split(",");
          const match = selected === "all" || cats.includes(selected);
          item.hidden = !match;
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. Gallery Lightbox (<dialog closedby="any">)
     ------------------------------------------------------------------------ */
  const lightboxDialog = document.getElementById("galleryLightbox");
  if (lightboxDialog) {
    const lbImg = lightboxDialog.querySelector("[data-lb-img]");
    const lbTitle = lightboxDialog.querySelector("[data-lb-title]");
    const lbSub = lightboxDialog.querySelector("[data-lb-sub]");
    const lbWaBtn = lightboxDialog.querySelector("[data-lb-wa]");

    document.querySelectorAll("[data-gallery-card]").forEach((card) => {
      card.addEventListener("click", () => {
        const src = card.getAttribute("data-img") || "";
        const title = card.getAttribute("data-title") || "";
        const sub = card.getAttribute("data-sub") || "";
        if (lbImg) {
          lbImg.src = src;
          lbImg.alt = title;
        }
        if (lbTitle) lbTitle.textContent = title;
        if (lbSub) lbSub.textContent = sub;
        if (lbWaBtn) {
          lbWaBtn.href = buildWhatsAppUrl(
            `Hello Shine Unisex Spa & Salon, I saw "${title}" in your gallery and would like to enquire about booking this service.`
          );
        }
        lightboxDialog.showModal();
      });
    });

    lightboxDialog.querySelectorAll("[data-close-dialog]").forEach((btn) => {
      btn.addEventListener("click", () => lightboxDialog.close());
    });
  }
})();
