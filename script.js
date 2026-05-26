(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Parallax — mountains only (viewport-relative, no layout overlap) */
  function initParallax() {
    const mountains = document.querySelectorAll(".mountains");
    const layers = document.querySelectorAll("[data-parallax]");

    if (prefersReducedMotion) return;

    let ticking = false;

    function update() {
      const scrollY = window.scrollY;
      const vh = window.innerHeight;

      mountains.forEach((el) => {
        const speed = parseFloat(el.dataset.parallax) || 0.2;
        const offset = scrollY * speed * 0.25;
        el.style.transform = `translate3d(0, ${offset}px, 0)`;
      });

      layers.forEach((el) => {
        const speed = parseFloat(el.dataset.parallax) || 0.15;
        const rect = el.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > vh) {
          el.style.transform = "";
          return;
        }
        const progress = (vh - rect.top) / (vh + rect.height);
        const offset = (progress - 0.5) * 60 * speed;
        el.style.transform = `translate3d(0, ${offset}px, 0)`;
      });

      ticking = false;
    }

    function onScroll() {
      if (!ticking) {
        requestAnimationFrame(update);
        ticking = true;
      }
    }

    if (mountains.length || layers.length) {
      update();
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", update);
    }
  }

  /* Scroll reveal */
  function initReveal() {
    const items = document.querySelectorAll(".reveal");
    if (!items.length) return;

    if (prefersReducedMotion) {
      items.forEach((el) => el.classList.add("visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.06 }
    );

    items.forEach((el, i) => {
      el.style.transitionDelay = `${Math.min(i % 5, 4) * 0.07}s`;
      observer.observe(el);
    });
  }

  /* Header scroll */
  function initHeader() {
    const header = document.querySelector(".site-header");
    if (!header) return;

    const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* Mobile nav */
  function initNav() {
    const toggle = document.querySelector(".nav-toggle");
    const links = document.querySelectorAll(".nav-links a");
    if (!toggle) return;

    toggle.addEventListener("click", () => {
      const open = document.body.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", open);
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });

    links.forEach((link) => {
      link.addEventListener("click", () => {
        document.body.classList.remove("nav-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* Magnetic hover on primary buttons (subtle) */
  function initButtonHover() {
    if (prefersReducedMotion || window.matchMedia("(max-width: 960px)").matches) return;

    document.querySelectorAll(".btn-primary").forEach((btn) => {
      btn.addEventListener("mousemove", (e) => {
        const rect = btn.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width - 0.5) * 8;
        const y = ((e.clientY - rect.top) / rect.height - 0.5) * 8;
        btn.style.transform = `translate(${x}px, ${y - 3}px)`;
      });
      btn.addEventListener("mouseleave", () => {
        btn.style.transform = "";
      });
    });
  }

  /* Testimonials */
  function initTestimonials() {
    const quotes = document.querySelectorAll(".testimonial");
    const dots = document.querySelectorAll(".testimonial-dots .dot");
    if (!quotes.length || !dots.length) return;

    let index = 0;
    let timer = 0;

    function show(i) {
      index = (i + quotes.length) % quotes.length;
      quotes.forEach((q, j) => q.classList.toggle("active", j === index));
      dots.forEach((d, j) => {
        d.classList.toggle("active", j === index);
        d.setAttribute("aria-selected", j === index ? "true" : "false");
      });
    }

    function startAutoplay() {
      if (prefersReducedMotion) return;
      clearInterval(timer);
      timer = setInterval(() => show(index + 1), 6000);
    }

    dots.forEach((dot, i) => {
      dot.addEventListener("click", () => {
        show(i);
        startAutoplay();
      });
    });

    show(0);
    startAutoplay();
  }

  /* Contact form */
  function initForm() {
    const form = document.getElementById("contact-form");
    const status = document.getElementById("form-status");
    if (!form) return;

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      if (status) {
        status.textContent = "Thanks! Blue Peak Digital will be in touch within one business day.";
      }
      form.reset();
    });
  }

  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  initParallax();
  initReveal();
  initHeader();
  initNav();
  initButtonHover();
  initTestimonials();
  initForm();
})();
