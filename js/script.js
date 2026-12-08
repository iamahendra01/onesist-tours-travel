/* =========================================================
   Onesist Travel & Tour — plain JavaScript (no libraries)
   Multi-page version: hero slideshow, auto booking popup, forms, menu.
   ========================================================= */
(function () {
  "use strict";

  var WA_NUMBER = "919862106224";
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function waLink(msg) { return "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(msg); }

  var toastEl = $("#toast"), toastTimer;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 3200);
  }

  var yr = $("#year");
  if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- Active nav link: based on the current page ---------- */
  var page = document.body.getAttribute("data-page") || "home";
  $$("[data-spy]").forEach(function (a) {
    a.classList.toggle("active", a.getAttribute("data-spy") === page);
  });

  /* ---------- Mobile menu ---------- */
  var menu = $("#menu"), menuBtn = $("#menuOpen");
  function lockCheck() {
    var anyOpen = (menu && menu.classList.contains("open")) || $(".bk.open") || $(".lb.open");
    document.body.classList.toggle("lock", !!anyOpen);
  }
  function openMenu() {
    menu.classList.add("open");
    menu.setAttribute("aria-hidden", "false");
    menuBtn.setAttribute("aria-expanded", "true");
    lockCheck();
  }
  function closeMenu() {
    if (!menu) return;
    menu.classList.remove("open");
    menu.setAttribute("aria-hidden", "true");
    if (menuBtn) menuBtn.setAttribute("aria-expanded", "false");
    lockCheck();
  }
  if (menu && menuBtn) {
    menuBtn.addEventListener("click", openMenu);
    $$("[data-close-menu]").forEach(function (el) { el.addEventListener("click", closeMenu); });
    window.addEventListener("resize", function () { if (window.innerWidth >= 1024) closeMenu(); });
  }

  /* ---------- Date fields: no past dates ---------- */
  function todayISO() {
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  var dateInputs = $$("input[type=date][data-future]");
  function applyMinDate() { var t = todayISO(); dateInputs.forEach(function (i) { i.min = t; }); }
  applyMinDate();
  dateInputs.forEach(function (inp) {
    inp.addEventListener("change", function () {
      if (inp.value && inp.value < todayISO()) { inp.value = ""; toast("Please choose today or a future date."); }
    });
    inp.addEventListener("focus", applyMinDate);
  });
  function datePast(inp) { return inp && inp.value && inp.value < todayISO(); }

  /* ---------- Hero search form -> WhatsApp ---------- */
  var heroForm = $("#heroForm");
  if (heroForm) {
    heroForm.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var f = heroForm.elements;
      if (datePast(f.date)) { f.date.value = ""; toast("Please choose today or a future date."); return; }
      window.open(waLink("Hi Onesist! I'm looking for a trip.\nDestination: " + f.destination.value + "\nDate: " + (f.date.value || "Not decided") + "\nPeople: " + f.people.value + "\nVehicle: " + f.vehicle.value), "_blank", "noopener");
    });
  }

  /* ---------- Plan My Trip form -> WhatsApp ---------- */
  var planForm = $("#planForm");
  if (planForm) {
    $$(".pill", planForm).forEach(function (p) { p.addEventListener("click", function () { p.classList.toggle("on"); }); });
    planForm.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var f = planForm.elements;
      var name = f.name.value.trim(), phone = f.phone.value.replace(/\D/g, "");
      if (!name) { toast("Please enter your name."); f.name.focus(); return; }
      if (phone.length !== 10) { toast("Please enter a valid 10-digit mobile number."); f.phone.focus(); return; }
      if (datePast(f.date)) { f.date.value = ""; toast("Please choose today or a future date."); return; }
      var places = $$(".pill.on", planForm).map(function (p) { return p.getAttribute("data-place"); });
      window.open(waLink("Hi Onesist! I want a custom trip quote.\nName: " + name + "\nMobile: " + phone + "\nStart date: " + (f.date.value || "Not decided") + "\nDays: " + f.days.value + "\nPeople: " + f.people.value + "\nBudget: " + f.budget.value + "\nPlaces: " + (places.length ? places.join(", ") : "Not decided") + "\nNotes: " + (f.notes.value.trim() || "-")), "_blank", "noopener");
    });
  }

  /* ---------- Contact page quick message -> WhatsApp ---------- */
  var contactForm = $("#contactForm");
  if (contactForm) {
    contactForm.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var f = contactForm.elements;
      var name = f.name.value.trim(), phone = f.phone.value.replace(/\D/g, ""), msg = f.message.value.trim();
      if (!name) { toast("Please enter your name."); f.name.focus(); return; }
      if (phone.length !== 10) { toast("Please enter a valid 10-digit mobile number."); f.phone.focus(); return; }
      if (!msg) { toast("Please write a short message."); f.message.focus(); return; }
      window.open(waLink("Hi Onesist!\nName: " + name + "\nMobile: " + phone + "\nMessage: " + msg), "_blank", "noopener");
      contactForm.reset();
    });
  }

  /* ---------- Hero slideshow: image changes automatically ---------- */
  var slides = $$("#heroSlides .slide");
  if (slides.length > 1) {
    var cur = 0;
    setInterval(function () {
      if (document.hidden) return;
      slides[cur].classList.remove("active");
      cur = (cur + 1) % slides.length;
      slides[cur].classList.add("active");
    }, 4500);
  }

  /* ---------- Booking popup (opens automatically on the home page) ---------- */
  var bk = $("#bookingPopup"), bkForm = $("#bookingForm"), bkLast = null;
  function openBooking(pkg) {
    if (!bk) return;
    bkLast = document.activeElement;
    if (pkg && bkForm.elements["package"]) bkForm.elements["package"].value = pkg;
    bk.classList.add("open");
    bk.setAttribute("aria-hidden", "false");
    lockCheck();
    var first = bkForm.elements.name;
    if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, 60);
  }
  function closeBooking() {
    if (!bk) return;
    bk.classList.remove("open");
    bk.setAttribute("aria-hidden", "true");
    lockCheck();
    if (bkLast && bkLast.focus) bkLast.focus();
  }
  if (bk) {
    $$("[data-close-bk]").forEach(function (el) { el.addEventListener("click", closeBooking); });
    $$("[data-open-booking]").forEach(function (el) {
      el.addEventListener("click", function (ev) {
        ev.preventDefault();
        closeMenu();
        openBooking(el.getAttribute("data-pkg"));
      });
    });
    bkForm.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var f = bkForm.elements;
      var name = f.name.value.trim(), phone = f.phone.value.replace(/\D/g, "");
      if (!name) { toast("Please enter your full name."); f.name.focus(); return; }
      if (phone.length !== 10) { toast("Please enter a valid 10-digit phone number."); f.phone.focus(); return; }
      if (!f["package"].value) { toast("Please select a package."); f["package"].focus(); return; }
      if (!f.date.value) { toast("Please select your travel date."); f.date.focus(); return; }
      if (datePast(f.date)) { f.date.value = ""; toast("Please choose today or a future date."); return; }
      var m = parseInt(f.members.value, 10);
      if (!m || m < 1) { toast("Please enter the number of members."); f.members.focus(); return; }
      var d = new Date(f.date.value + "T00:00:00");
      var pretty = d.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
      var msg = "*New Booking Inquiry*\n\nFull Name: " + name + "\nPhone: " + phone + "\nPackage: " + f["package"].value + "\nTravel Date: " + pretty + "\nTotal Members: " + m + "\n\nSent from Onesist website";
      window.open(waLink(msg), "_blank", "noopener");
      closeBooking();
      bkForm.reset();
    });
    /* auto-open a few seconds after the home page loads; it can be closed with X, Esc or a tap outside */
    if (page === "home") setTimeout(function () { if (!$(".bk.open") && !(menu && menu.classList.contains("open"))) openBooking(); }, 5000);
  }

  /* ---------- Gallery lightbox ---------- */
  var lb = $("#lightbox");
  if (lb) {
    var lbImg = $("img", lb), lbCap = $("figcaption", lb);
    $$(".shot").forEach(function (s) {
      s.addEventListener("click", function () {
        var im = $("img", s), cap = $("figcaption", s);
        lbImg.src = im.src; lbImg.alt = im.alt; lbCap.textContent = cap ? cap.textContent : "";
        lb.classList.add("open"); lockCheck();
      });
    });
    lb.addEventListener("click", function (ev) {
      if (ev.target === lb || ev.target.closest("[data-close-lb]")) { lb.classList.remove("open"); lockCheck(); }
    });
  }

  document.addEventListener("keydown", function (ev) {
    if (ev.key !== "Escape") return;
    if ($(".bk.open")) closeBooking();
    else if ($(".lb.open")) { lb.classList.remove("open"); lockCheck(); }
    else if (menu && menu.classList.contains("open")) closeMenu();
  });

  /* ---------- FAQ: one open at a time ---------- */
  var faq = $$("#faqList details");
  faq.forEach(function (d) {
    d.addEventListener("toggle", function () { if (d.open) faq.forEach(function (o) { if (o !== d) o.open = false; }); });
  });

  /* ---------- Scroll reveal ---------- */
  var reveals = $$(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }
})();
