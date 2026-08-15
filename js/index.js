(function scrollSpy() {
  const header = document.getElementById("header");
  const navLinks = document.querySelectorAll(".nav-links a[href^='#']");

  const INACTIVE_CLASSES = ["text-slate-600", "dark:text-slate-300"];
  const ACTIVE_CLASSES = ["text-primary", "font-bold"];

  const sections = [];
  navLinks.forEach((link) => {
    const id = link.getAttribute("href").replace("#", "");
    const section = document.getElementById(id);
    if (section) sections.push(section);
  });

  function setActiveLink(activeId) {
    navLinks.forEach((link) => {
      const isActive = link.getAttribute("href") === `#${activeId}`;
      if (isActive) {
        link.classList.remove(...INACTIVE_CLASSES);
        link.classList.add(...ACTIVE_CLASSES, "active");
        link.setAttribute("aria-current", "page");
      } else {
        link.classList.remove(...ACTIVE_CLASSES, "active");
        link.classList.add(...INACTIVE_CLASSES);
        link.removeAttribute("aria-current");
      }
    });
  }

  function handleScroll() {
    const headerHeight = header ? header.offsetHeight : 0;
    const scrollPosition = window.scrollY + headerHeight + 40;

    let currentSectionId = null;

    sections.forEach((section) => {
      const sectionTop = section.offsetTop;
      const sectionBottom = sectionTop + section.offsetHeight;
      if (scrollPosition >= sectionTop && scrollPosition < sectionBottom) {
        currentSectionId = section.id;
      }
    });

    if (
      window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 5
    ) {
      currentSectionId = sections[sections.length - 1]?.id;
    }

    if (currentSectionId) setActiveLink(currentSectionId);
  }

  window.addEventListener("scroll", handleScroll, { passive: true });
  window.addEventListener("load", handleScroll);
})();

(function themeToggle() {
  const toggleBtn = document.getElementById("theme-toggle-button");
  const htmlTag = document.documentElement;

  const savedTheme = localStorage.getItem("theme");
  if (savedTheme === "light") {
    htmlTag.classList.remove("dark");
  } else if (savedTheme === "dark") {
    htmlTag.classList.add("dark");
  }

  updateAriaState();

  toggleBtn.addEventListener("click", () => {
    htmlTag.classList.toggle("dark");
    const isDark = htmlTag.classList.contains("dark");
    localStorage.setItem("theme", isDark ? "dark" : "light");
    updateAriaState();
  });

  function updateAriaState() {
    const isDark = htmlTag.classList.contains("dark");
    toggleBtn.setAttribute("aria-pressed", isDark ? "true" : "false");
  }
})();

(function portfolioTabs() {
  const filterButtons = document.querySelectorAll(".portfolio-filter");
  const portfolioItems = document.querySelectorAll(".portfolio-item");

  const ACTIVE_BTN_CLASSES = [
    "bg-linear-to-r",
    "from-primary",
    "to-secondary",
    "text-white",
  ];
  const INACTIVE_BTN_CLASSES = [
    "bg-white",
    "dark:bg-slate-800",
    "text-slate-600",
    "dark:text-slate-300",
    "border",
    "border-slate-300",
    "dark:border-slate-700",
  ];

  function setActiveButton(clickedBtn) {
    filterButtons.forEach((btn) => {
      if (btn === clickedBtn) {
        btn.classList.remove(...INACTIVE_BTN_CLASSES);
        btn.classList.add(...ACTIVE_BTN_CLASSES, "active");
        btn.setAttribute("aria-pressed", "true");
      } else {
        btn.classList.remove(...ACTIVE_BTN_CLASSES, "active");
        btn.classList.add(...INACTIVE_BTN_CLASSES);
        btn.setAttribute("aria-pressed", "false");
      }
    });
  }

  function filterItems(filterValue) {
    portfolioItems.forEach((item) => {
      const category = item.getAttribute("data-category");
      const shouldShow = filterValue === "all" || category === filterValue;

      if (shouldShow) {
        item.style.display = "";
        item.style.opacity = "0";
        requestAnimationFrame(() => {
          item.style.transition = "opacity 0.35s ease";
          item.style.opacity = "1";
        });
      } else {
        item.style.display = "none";
      }
    });
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filterValue = btn.getAttribute("data-filter");
      setActiveButton(btn);
      filterItems(filterValue);
    });
  });
})();

(function testimonialsCarousel() {
  const track = document.getElementById("testimonials-carousel");
  const cards = document.querySelectorAll(".testimonial-card");
  const nextBtn = document.getElementById("next-testimonial");
  const prevBtn = document.getElementById("prev-testimonial");
  const indicators = document.querySelectorAll(".carousel-indicator");

  if (!track || cards.length === 0) return;

  const totalCards = cards.length;
  let currentIndex = 0;
  let autoplayTimer = null;

  function getCardsPerView() {
    if (window.innerWidth >= 1024) return 3;
    if (window.innerWidth >= 640) return 2;
    return 1;
  }

  function getMaxIndex() {
    return Math.max(0, totalCards - getCardsPerView());
  }

  function updateIndicators() {
    indicators.forEach((dot, i) => {
      const isActive = i === currentIndex;
      dot.classList.remove("bg-accent", "bg-slate-400", "dark:bg-slate-600");
      if (isActive) {
        dot.classList.add("bg-accent");
        dot.setAttribute("aria-selected", "true");
      } else {
        dot.classList.add("bg-slate-400", "dark:bg-slate-600");
        dot.setAttribute("aria-selected", "false");
      }
    });
  }

  function goToSlide(index) {
    const maxIndex = getMaxIndex();
    if (index > maxIndex) index = 0;
    if (index < 0) index = maxIndex;

    currentIndex = index;

    const cardsPerView = getCardsPerView();
    const percentPerCard = 100 / cardsPerView;

    track.style.transform = `translateX(${currentIndex * percentPerCard}%)`;

    updateIndicators();
  }

  function nextSlide() {
    goToSlide(currentIndex + 1);
  }

  function prevSlide() {
    goToSlide(currentIndex - 1);
  }

  function startAutoplay() {
    stopAutoplay();
    autoplayTimer = setInterval(nextSlide, 5000);
  }

  function stopAutoplay() {
    if (autoplayTimer) clearInterval(autoplayTimer);
  }

  nextBtn?.addEventListener("click", () => {
    nextSlide();
    startAutoplay();
  });

  prevBtn?.addEventListener("click", () => {
    prevSlide();
    startAutoplay();
  });

  indicators.forEach((dot) => {
    dot.addEventListener("click", () => {
      const index = parseInt(dot.getAttribute("data-index"), 10);
      goToSlide(index);
      startAutoplay();
    });
  });

  const carouselWrapper = track.closest(".relative");
  carouselWrapper?.addEventListener("mouseenter", stopAutoplay);
  carouselWrapper?.addEventListener("mouseleave", startAutoplay);

  window.addEventListener("resize", () => goToSlide(currentIndex));

  goToSlide(0);
  startAutoplay();
})();

(function settingsSidebar() {
  const toggleBtn = document.getElementById("settings-toggle");
  const sidebar = document.getElementById("settings-sidebar");
  const closeBtn = document.getElementById("close-settings");
  const resetBtn = document.getElementById("reset-settings");
  const fontOptions = document.querySelectorAll(".font-option");
  const colorsGrid = document.getElementById("theme-colors-grid");

  if (!toggleBtn || !sidebar) return;

  function openSidebar() {
    sidebar.classList.remove("translate-x-full");
    sidebar.setAttribute("aria-hidden", "false");
    toggleBtn.setAttribute("aria-expanded", "true");
  }

  function closeSidebar() {
    sidebar.classList.add("translate-x-full");
    sidebar.setAttribute("aria-hidden", "true");
    toggleBtn.setAttribute("aria-expanded", "false");
  }

  toggleBtn.addEventListener("click", () => {
    const isOpen = !sidebar.classList.contains("translate-x-full");
    isOpen ? closeSidebar() : openSidebar();
  });

  closeBtn?.addEventListener("click", closeSidebar);

  document.addEventListener("click", (e) => {
    const clickedOutside =
      !sidebar.contains(e.target) && !toggleBtn.contains(e.target);
    const isOpen = !sidebar.classList.contains("translate-x-full");
    if (clickedOutside && isOpen) closeSidebar();
  });

  const FONT_CLASSES = ["font-alexandria", "font-tajawal", "font-cairo"];
  const DEFAULT_FONT = "tajawal";

  function applyFont(fontName) {
    document.body.classList.remove(...FONT_CLASSES);
    document.body.classList.add(`font-${fontName}`);

    fontOptions.forEach((btn) => {
      const isSelected = btn.getAttribute("data-font") === fontName;
      btn.classList.toggle("active", isSelected);
      btn.setAttribute("aria-checked", isSelected ? "true" : "false");
    });

    localStorage.setItem("selectedFont", fontName);
  }

  fontOptions.forEach((btn) => {
    btn.addEventListener("click", () => {
      applyFont(btn.getAttribute("data-font"));
    });
  });

  const DEFAULT_COLORS = {
    primary: "#8b5cf6",
    secondary: "#7c3aed",
    accent: "#a855f7",
  };

  const COLOR_PRESETS = [
    { primary: "#8b5cf6", secondary: "#7c3aed", accent: "#a855f7" },
    { primary: "#0ea5e9", secondary: "#0284c7", accent: "#38bdf8" },
    { primary: "#10b981", secondary: "#059669", accent: "#34d399" },
    { primary: "#f43f5e", secondary: "#e11d48", accent: "#fb7185" },
    { primary: "#f59e0b", secondary: "#d97706", accent: "#fbbf24" },
    { primary: "#ef4444", secondary: "#dc2626", accent: "#f87171" },
  ];

  function applyColors(colors, presetIndex) {
    const root = document.documentElement;
    root.style.setProperty("--color-primary", colors.primary);
    root.style.setProperty("--color-secondary", colors.secondary);
    root.style.setProperty("--color-accent", colors.accent);

    document
      .querySelectorAll(".theme-color-option")
      .forEach((swatch) => {
        const isSelected =
          swatch.getAttribute("data-preset-index") === String(presetIndex);
        swatch.style.boxShadow = isSelected
          ? `0 0 0 2px var(--tw-ring-offset-color, #fff), 0 0 0 4px ${colors.primary}`
          : "none";
        swatch.setAttribute("aria-pressed", isSelected ? "true" : "false");
      });

    localStorage.setItem("selectedColorPreset", String(presetIndex));
  }

  function buildColorsGrid() {
    if (!colorsGrid) return;
    colorsGrid.innerHTML = "";

    COLOR_PRESETS.forEach((preset, index) => {
      const swatch = document.createElement("button");
      swatch.type = "button";
      swatch.className = "theme-color-option cursor-pointer";
      swatch.style.width = "36px";
      swatch.style.height = "36px";
      swatch.style.borderRadius = "9999px";
      swatch.style.border = "none";
      swatch.style.padding = "0";
      swatch.style.background = preset.primary;
      swatch.style.transition = "transform 0.3s ease, box-shadow 0.3s ease";
      swatch.setAttribute("data-preset-index", String(index));
      swatch.setAttribute("aria-label", `تطبيق مجموعة ألوان رقم ${index + 1}`);
      swatch.setAttribute("aria-pressed", index === 0 ? "true" : "false");

      swatch.addEventListener("mouseenter", () => {
        swatch.style.transform = "scale(1.1)";
      });
      swatch.addEventListener("mouseleave", () => {
        swatch.style.transform = "scale(1)";
      });

      swatch.addEventListener("click", () => applyColors(preset, index));
      colorsGrid.appendChild(swatch);
    });
  }

  resetBtn?.addEventListener("click", () => {
    applyFont(DEFAULT_FONT);
    applyColors(DEFAULT_COLORS, 0);
  });

  buildColorsGrid();

  const savedFont = localStorage.getItem("selectedFont") || DEFAULT_FONT;
  applyFont(savedFont);

  const savedPresetIndex = parseInt(
    localStorage.getItem("selectedColorPreset") ?? "0",
    10
  );
  applyColors(
    COLOR_PRESETS[savedPresetIndex] || DEFAULT_COLORS,
    savedPresetIndex
  );
})();

(function customSelects() {
  const wrappers = document.querySelectorAll(".custom-select-wrapper");
  if (!wrappers.length) return;

  function closeAll(exceptWrapper) {
    wrappers.forEach((wrapper) => {
      if (wrapper === exceptWrapper) return;
      const select = wrapper.querySelector(".custom-select");
      const options = wrapper.querySelector(".custom-options");
      const chevron = wrapper.querySelector(".fa-chevron-down");
      if (options) options.style.display = "none";
      select?.setAttribute("aria-expanded", "false");
      if (chevron) chevron.style.transform = "rotate(0deg)";
    });
  }

  wrappers.forEach((wrapper) => {
    const select = wrapper.querySelector(".custom-select");
    const options = wrapper.querySelector(".custom-options");
    const chevron = wrapper.querySelector(".fa-chevron-down");
    const selectedText = wrapper.querySelector(".selected-text");
    const optionEls = wrapper.querySelectorAll(".custom-option");
    const fieldName = select?.getAttribute("data-name");

    if (!select || !options) return;

    options.style.display = "none";

    function openDropdown() {
      closeAll(wrapper);
      options.style.display = "block";
      select.setAttribute("aria-expanded", "true");
      if (chevron) chevron.style.transform = "rotate(180deg)";
    }

    function closeDropdown() {
      options.style.display = "none";
      select.setAttribute("aria-expanded", "false");
      if (chevron) chevron.style.transform = "rotate(0deg)";
    }

    function toggleDropdown() {
      const isOpen = options.style.display === "block";
      isOpen ? closeDropdown() : openDropdown();
    }

    select.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleDropdown();
    });

    select.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggleDropdown();
      } else if (e.key === "Escape") {
        closeDropdown();
      }
    });

    optionEls.forEach((option) => {
      option.addEventListener("click", (e) => {
        e.stopPropagation();
        const value = option.getAttribute("data-value");
        if (selectedText) {
          selectedText.textContent = value;
          selectedText.classList.remove("text-slate-500", "dark:text-slate-400");
          selectedText.classList.add("text-slate-800", "dark:text-white");
        }
        if (fieldName) {
          wrapper.setAttribute("data-value", value);
        }
        closeDropdown();
      });
    });
  });

  document.addEventListener("click", () => closeAll(null));
})();

(function scrollToTop() {
  const button = document.getElementById("scroll-to-top");
  if (!button) return;

  const SHOW_CLASSES = ["opacity-100", "visible"];
  const HIDE_CLASSES = ["opacity-0", "invisible"];
  const SCROLL_THRESHOLD = 400;

  function handleScroll() {
    if (window.scrollY > SCROLL_THRESHOLD) {
      button.classList.remove(...HIDE_CLASSES);
      button.classList.add(...SHOW_CLASSES);
    } else {
      button.classList.remove(...SHOW_CLASSES);
      button.classList.add(...HIDE_CLASSES);
    }
  }

  button.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();
})();