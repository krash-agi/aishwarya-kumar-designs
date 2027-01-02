/* Aishwarya Kumar Designs — site behaviour (no build step, no dependencies) */
(function () {
  "use strict";

  var CONTACT_EMAIL = "aishwaryamallick4@gmail.com";
  // Contact form → Google Form. Map each website field name to its Google Form "entry.<id>".
  var GOOGLE_FORM = {
    action: "https://docs.google.com/forms/d/e/1FAIpQLSeL-1SwJFDh-xn66ytvUazmqwAp49yReIp5qg3G6zoW3Ugv7w/formResponse",
    fields: {
      name: "entry.364764779",
      email: "entry.1639270382",
      phone: "entry.1560087274",
      location: "entry.117853294",
      project_type: "entry.1477105923",
      size: "entry.337709197",
      timeline: "entry.1905818704",
      budget: "entry.35084928",
      preferred_contact: "entry.1502878032",
      message: "entry.306554294"
    }
  };
  var projects = window.PROJECTS || [];
  var page = document.body.getAttribute("data-page");

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) { return String(s || "").replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function pad(n) { return n < 10 ? "0" + n : String(n); }

  // Best cover: highest-resolution landscape image in a project
  function coverOf(p) {
    var land = p.images.filter(function (i) { return i.w >= i.h; });
    var pool = land.length ? land : p.images;
    return pool.slice().sort(function (a, b) { return b.orig - a.orig; })[0];
  }
  function bestImages(p, n) {
    return p.images.filter(function (i) { return i.w >= i.h; })
      .sort(function (a, b) { return b.orig - a.orig; }).slice(0, n);
  }
  function findProject(slug) { return projects.filter(function (p) { return p.slug === slug; })[0]; }
  function captionFor(p, img) { return p.title + (img.caption ? " — " + img.caption : ""); }

  /* ---------- Header & menu ---------- */
  var header = $(".site-header");
  function onScroll() {
    if (header && !header.classList.contains("solid")) header.classList.toggle("scrolled", window.scrollY > 60);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  var toggle = $(".menu-toggle");
  if (toggle) {
    toggle.addEventListener("click", function () {
      var open = document.body.classList.toggle("menu-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    $all(".nav a").forEach(function (a) { a.addEventListener("click", function () { document.body.classList.remove("menu-open"); }); });
  }
  var yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Lightbox ---------- */
  var lb, lbImg, lbCap, lbList = [], lbIdx = 0;
  function buildLightbox() {
    lb = document.createElement("div");
    lb.className = "lightbox";
    lb.setAttribute("role", "dialog");
    lb.setAttribute("aria-modal", "true");
    lb.innerHTML = '<button class="lb-close" aria-label="Close">&times;</button>' +
      '<button class="lb-prev" aria-label="Previous">&#8592;</button>' +
      '<img alt="">' +
      '<button class="lb-next" aria-label="Next">&#8594;</button>' +
      '<div class="lb-cap"></div>';
    document.body.appendChild(lb);
    lbImg = $("img", lb); lbCap = $(".lb-cap", lb);
    $(".lb-close", lb).onclick = closeLb;
    $(".lb-prev", lb).onclick = function () { showLb(lbIdx - 1); };
    $(".lb-next", lb).onclick = function () { showLb(lbIdx + 1); };
    lb.addEventListener("click", function (e) { if (e.target === lb) closeLb(); });
    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") closeLb();
      if (e.key === "ArrowLeft") showLb(lbIdx - 1);
      if (e.key === "ArrowRight") showLb(lbIdx + 1);
    });
  }
  function showLb(i) {
    lbIdx = (i + lbList.length) % lbList.length;
    var it = lbList[lbIdx];
    lbImg.style.animation = "none"; void lbImg.offsetWidth; lbImg.style.animation = "";
    lbImg.src = it.src; lbImg.alt = it.caption;
    lbCap.textContent = it.caption + "   ·   " + (lbIdx + 1) + " / " + lbList.length;
  }
  function openLb(list, i) {
    if (!lb) buildLightbox();
    lbList = list; lb.classList.add("open"); document.body.style.overflow = "hidden"; showLb(i || 0);
  }
  function closeLb() { lb.classList.remove("open"); document.body.style.overflow = ""; }
  function projectList(p) { return p.images.map(function (img) { return { src: img.src, caption: captionFor(p, img) }; }); }

  /* ---------- Reveal on scroll ---------- */
  function initReveal() {
    var els = $all(".reveal:not(.in)");
    if (!("IntersectionObserver" in window)) { els.forEach(function (el) { el.classList.add("in"); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Home ---------- */
  function initHero() {
    var slides = $all(".hero-slide");
    if (slides.length < 2) return;
    var dotsWrap = $(".slide-dots"), cap = $(".slide-caption"), cur = 0, timer;
    slides.forEach(function (s, i) {
      var b = document.createElement("button");
      b.setAttribute("aria-label", "Show slide " + (i + 1));
      b.onclick = function () { go(i); restart(); };
      dotsWrap.appendChild(b);
    });
    var dots = $all("button", dotsWrap);
    function go(i) {
      slides[cur].classList.remove("active"); dots[cur].classList.remove("active");
      cur = (i + slides.length) % slides.length;
      slides[cur].classList.add("active"); dots[cur].classList.add("active");
      if (cap) cap.textContent = slides[cur].getAttribute("data-caption") || "";
    }
    function restart() { clearInterval(timer); timer = setInterval(function () { go(cur + 1); }, 6500); }
    dots[0].classList.add("active");
    if (cap) cap.textContent = slides[0].getAttribute("data-caption") || "";
    restart();
  }

  function renderFeatured() {
    var host = $("#featured-list");
    if (!host) return;
    var picks = (host.getAttribute("data-projects") || "").split(",");
    host.innerHTML = picks.map(function (slug, k) {
      var p = findProject(slug.trim());
      if (!p) return "";
      var c = coverOf(p), extra = bestImages(p, 4).filter(function (i) { return i !== c; }).slice(0, 3);
      return '<article class="feature">' +
        '<div class="feature-media reveal" data-open="' + p.slug + '" data-idx="' + p.images.indexOf(c) + '">' +
        '<img src="' + c.src + '" alt="' + esc(captionFor(p, c)) + '" loading="lazy">' +
        '<span class="count">' + p.images.length + ' images</span></div>' +
        '<div class="feature-text reveal reveal-delay-1">' +
        '<div class="feature-index">' + pad(k + 1) + '</div>' +
        '<h3>' + esc(p.title) + '</h3>' +
        '<div class="meta">' + esc(p.type) + ' &nbsp;·&nbsp; ' + esc(p.location) + '</div>' +
        '<div class="thumbs">' + extra.map(function (i) {
          return '<img src="' + i.thumb + '" alt="' + esc(captionFor(p, i)) + '" loading="lazy" data-open="' + p.slug + '" data-idx="' + p.images.indexOf(i) + '">';
        }).join("") + '</div>' +
        '<a class="link-line" href="projects.html#' + p.slug + '">Explore the project <span aria-hidden="true">&rarr;</span></a>' +
        '</div></article>';
    }).join("");
  }

  function renderMosaic() {
    var host = $("#mosaic");
    if (!host) return;
    var items = [];
    projects.forEach(function (p) {
      bestImages(p, 2).forEach(function (img) { items.push({ p: p, img: img }); });
    });
    items = items.slice(0, 16);
    host.innerHTML = items.map(function (it) {
      return '<figure class="reveal" data-open="' + it.p.slug + '" data-idx="' + it.p.images.indexOf(it.img) + '">' +
        '<img src="' + it.img.thumb + '" width="' + it.img.w + '" height="' + it.img.h + '" style="height:auto" alt="' + esc(captionFor(it.p, it.img)) + '" loading="lazy">' +
        '<figcaption>' + esc(it.p.title) + '</figcaption></figure>';
    }).join("");
  }

  function renderStats() {
    var pc = $("#stat-projects"), ic = $("#stat-images");
    if (pc) pc.textContent = projects.length;
    if (ic) ic.textContent = projects.reduce(function (n, p) { return n + p.images.length; }, 0) + "+";
  }

  /* ---------- Projects page ---------- */
  function renderProjectsPage() {
    var idx = $("#project-index"), details = $("#project-details");
    if (!idx || !details) return;
    var types = [];
    projects.forEach(function (p) { if (types.indexOf(p.type) < 0) types.push(p.type); });
    var filters = $("#filters");
    filters.innerHTML = '<button class="active" data-filter="*">All projects</button>' +
      types.map(function (t) { return '<button data-filter="' + esc(t) + '">' + esc(t) + '</button>'; }).join("");

    idx.innerHTML = projects.map(function (p, k) {
      var c = coverOf(p);
      return '<a class="project-card reveal" href="#' + p.slug + '" data-type="' + esc(p.type) + '">' +
        '<div class="media"><img src="' + c.thumb + '" alt="' + esc(p.title) + '" loading="lazy"><span class="tag">' + esc(p.type) + '</span></div>' +
        '<div class="info"><div><h3>' + esc(p.title) + '</h3><div class="loc">' + esc(p.location) + ' · ' + p.images.length + ' images</div></div>' +
        '<span class="num">' + pad(k + 1) + '</span></div></a>';
    }).join("");

    details.innerHTML = projects.map(function (p, k) {
      return '<section class="project-detail" id="' + p.slug + '" data-type="' + esc(p.type) + '"><div class="wrap">' +
        '<div class="head reveal"><div><span class="eyebrow">Project ' + pad(k + 1) + '</span>' +
        '<h2>' + esc(p.title) + '</h2><div class="meta">' + esc(p.type) + ' &nbsp;·&nbsp; ' + esc(p.location) + ' &nbsp;·&nbsp; ' + p.images.length + ' images</div></div>' +
        '<div class="actions">' +
        '<button class="btn btn-dark" data-open="' + p.slug + '" data-idx="0">View gallery <span class="arrow"></span></button>' +
        '<a class="btn btn-solid" href="' + esc(p.oneDrive) + '" target="_blank" rel="noopener">Open in OneDrive <span class="arrow"></span></a>' +
        '</div></div>' +
        '<div class="gallery reveal">' + p.images.map(function (img, i) {
          return '<button data-open="' + p.slug + '" data-idx="' + i + '" aria-label="Open ' + esc(captionFor(p, img)) + '">' +
            '<img src="' + (i === 0 ? img.src : img.thumb) + '" alt="' + esc(captionFor(p, img)) + '" loading="lazy"></button>';
        }).join("") + '</div></div></section>';
    }).join("");

    filters.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      $all("button", filters).forEach(function (x) { x.classList.toggle("active", x === b); });
      var f = b.getAttribute("data-filter");
      $all("[data-type]").forEach(function (el) {
        if (el.tagName === "BUTTON") return;
        el.style.display = (f === "*" || el.getAttribute("data-type") === f) ? "" : "none";
      });
    });

    if (window.location.hash) {
      var target = document.getElementById(window.location.hash.slice(1));
      if (target) setTimeout(function () { target.scrollIntoView(); }, 50);
    }
  }

  /* ---------- Contact form ---------- */
  function initContact() {
    var form = $("#contact-form");
    if (!form) return;
    var status = $("#form-status"), btn = $("button[type=submit]", form);
    var params = new URLSearchParams(window.location.search);
    if (params.get("type")) {
      var opt = $('input[name="project_type"][value="' + params.get("type") + '"]', form);
      if (opt) opt.checked = true;
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      status.className = "form-status"; status.textContent = "";
      if (!form.checkValidity()) { form.reportValidity(); return; }
      if (form.elements._honey.value) return;

      var fd = new FormData(form), data = {};
      fd.forEach(function (v, k) { data[k] = data[k] ? data[k] + ", " + v : v; });

      var body = new URLSearchParams();
      Object.keys(GOOGLE_FORM.fields).forEach(function (k) {
        if (data[k]) body.append(GOOGLE_FORM.fields[k], data[k]);
      });

      btn.disabled = true; btn.firstChild.textContent = "Sending… ";
      // Google Forms sends no CORS headers, so the response is opaque; a resolved fetch means it was delivered.
      fetch(GOOGLE_FORM.action, { method: "POST", mode: "no-cors", body: body })
        .then(function () {
          form.reset();
          status.className = "form-status ok";
          status.textContent = "Thank you, " + data.name.split(" ")[0] + "! Your message has been sent. We'll be in touch within 1–2 working days.";
        })
        .catch(function (err) {
          status.className = "form-status err";
          status.innerHTML = "Sorry, we couldn't send your message right now (" + esc(err.message) + "). Please try again, or email us directly at <a href=\"mailto:" + CONTACT_EMAIL + "\" style=\"text-decoration:underline\">" + CONTACT_EMAIL + "</a>.";
        })
        .then(function () { btn.disabled = false; btn.firstChild.textContent = "Send enquiry "; });
    });
  }

  /* ---------- Global click → lightbox ---------- */
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-open]");
    if (!t) return;
    var p = findProject(t.getAttribute("data-open"));
    if (!p) return;
    e.preventDefault();
    openLb(projectList(p), parseInt(t.getAttribute("data-idx"), 10) || 0);
  });

  if (page === "home") { initHero(); renderFeatured(); renderMosaic(); renderStats(); }
  if (page === "projects") renderProjectsPage();
  if (page === "contact") initContact();
  initReveal();
})();
