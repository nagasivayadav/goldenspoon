/* =========================================================
   GOLDEN SPOON — shared app logic
   Menu data lives in localStorage so the Manage page works
   with no backend. Swap Store functions for real API calls
   when you add one.
   ========================================================= */

const Store = (() => {
  const KEYS = { items: "gs_items_v1" };

  const DEFAULT_ITEMS = [
    { id: "bf-idli",     category: "Breakfast", name: "Idli Sambar",              desc: "Steamed rice cakes, hot sambar, coconut and allam chutney.", price: 70, unit: "/ plate" },
    { id: "bf-dosa",     category: "Breakfast", name: "Masala Dosa",              desc: "Crisp rice-and-lentil crepe with a spiced potato filling.", price: 90, unit: "/ plate" },
    { id: "bf-pesarattu",category: "Breakfast", name: "Pesarattu",                desc: "Green-gram crepe served with ginger and allam chutney.", price: 85, unit: "/ plate" },
    { id: "ml-chicken",  category: "Meals",     name: "Chicken Curry Meal",       desc: "Home-style chicken curry, rice, rasam and a side curry.", price: 260, unit: "/ plate" },
    { id: "ml-veg",      category: "Meals",     name: "Veg Thali",                desc: "Unlimited thali — two curries, dal, curd, papad and rice.", price: 190, unit: "/ plate" },
    { id: "ml-mutton",   category: "Meals",     name: "Mutton Curry Meal",        desc: "Slow-cooked mutton curry served with rice and pickle.", price: 340, unit: "/ plate" },
    { id: "bv-coffee",   category: "Beverages", name: "Filter Coffee",            desc: "Ground and brewed fresh through the day.", price: 40, unit: "/ cup" },
    { id: "bv-majjiga",  category: "Beverages", name: "Spiced Majjiga",           desc: "Chilled buttermilk tempered with curry leaf and green chilli.", price: 35, unit: "/ glass" },
    { id: "bv-limesoda", category: "Beverages", name: "Fresh Lime Soda",          desc: "Sweet, salted, or mixed — made to order at the counter.", price: 50, unit: "/ glass" },
    { id: "ds-bobbatlu", category: "Desserts",  name: "Bobbatlu",                 desc: "Sweet lentil-stuffed flatbread, served warm with ghee.", price: 60, unit: "/ piece" },
    { id: "ds-payasam",  category: "Desserts",  name: "Semiya Payasam",           desc: "Vermicelli simmered in milk with cashew and cardamom.", price: 55, unit: "/ bowl" },
    { id: "ds-kova",     category: "Desserts",  name: "Kova Sweet",               desc: "Milk-solid sweet from the local dairy.", price: 45, unit: "/ piece" }
  ];

  function ensureSeed() {
    if (!localStorage.getItem(KEYS.items)) {
      localStorage.setItem(KEYS.items, JSON.stringify(DEFAULT_ITEMS));
    }
  }

  function getItems() { return JSON.parse(localStorage.getItem(KEYS.items) || "[]"); }
  function saveItems(items) { localStorage.setItem(KEYS.items, JSON.stringify(items)); }

  return { ensureSeed, getItems, saveItems };
})();

/* ---------------------------------------------------------
   Header: mobile nav toggle
   --------------------------------------------------------- */
function initHeader() {
  const toggle = document.querySelector(".nav-toggle");
  const links = document.querySelector(".nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", () => {
      const open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.textContent = open ? "Close" : "Menu";
    });
    links.querySelectorAll("a").forEach(a =>
      a.addEventListener("click", () => {
        links.classList.remove("open");
        toggle.textContent = "Menu";
      })
    );
  }
}

/* ---------------------------------------------------------
   Toast helper
   --------------------------------------------------------- */
let toastTimer = null;
function showToast(message) {
  let el = document.querySelector(".toast");
  if (!el) {
    el = document.createElement("div");
    el.className = "toast";
    document.body.appendChild(el);
  }
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}

function formatINR(n) {
  return "₹" + Number(n).toLocaleString("en-IN");
}

/* ---------------------------------------------------------
   Page transitions: fade out before navigating internally,
   fade in on load, so page changes feel intentional instead
   of an abrupt jump.
   --------------------------------------------------------- */
function initPageTransitions() {
  requestAnimationFrame(() => document.body.classList.add("page-visible"));

  document.querySelectorAll('a[href$=".html"]').forEach(a => {
    if (a.target === "_blank") return;
    a.addEventListener("click", (e) => {
      const href = a.getAttribute("href");
      if (!href || href.startsWith("http") || href.startsWith("#")) return;
      e.preventDefault();
      document.body.classList.remove("page-visible");
      document.body.classList.add("page-leaving");
      setTimeout(() => { window.location.href = href; }, 220);
    });
  });
}

/* ---------------------------------------------------------
   Subtle 3D tilt on cards, following the cursor.
   --------------------------------------------------------- */
function initTilt() {
  const els = document.querySelectorAll(".feature, .item-card, .stat-card");
  els.forEach(el => {
    if (el.dataset.tiltReady) return;
    el.dataset.tiltReady = "1";
    el.classList.add("tilt");
    el.addEventListener("mousemove", (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(700px) rotateX(${(-py * 6).toFixed(2)}deg) rotateY(${(px * 6).toFixed(2)}deg) translateY(-3px)`;
    });
    el.addEventListener("mouseleave", () => { el.style.transform = ""; });
  });
}

/* ---------------------------------------------------------
   Fade sections in as they scroll into view.
   --------------------------------------------------------- */
function initScrollReveal() {
  const targets = document.querySelectorAll(
    ".feature, .item-card, .panel, .stat-card, .quote, .section-head"
  );
  const io = window.__srIO || (window.__srIO = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in-view");
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 }));
  targets.forEach(el => {
    if (el.dataset.revealReady) return;
    el.dataset.revealReady = "1";
    el.classList.add("reveal");
    io.observe(el);
  });

  /* Safety net: never leave content permanently invisible */
  clearTimeout(window.__srFallback);
  window.__srFallback = setTimeout(() => {
    document.querySelectorAll(".reveal:not(.in-view)").forEach(el => el.classList.add("in-view"));
  }, 1200);
}

document.addEventListener("DOMContentLoaded", () => {
  Store.ensureSeed();
  initHeader();
  initPageTransitions();
  initScrollReveal();
  initTilt();
});
