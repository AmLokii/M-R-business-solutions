/* ════════════════════════════════════════════════════════════
   0.  SIGNATURE BACKGROUND — "Live Circuit"
       Original animated node network (not a stock effect):
       - Nodes drift slowly in random directions
       - Lines connect nodes within a distance threshold
       - Line opacity fades with distance (closer = brighter)
       - Occasional "pulse" travels along a connection
   ════════════════════════════════════════════════════════════ */
(function initCircuitBackground() {
  const canvas = document.getElementById("circuitCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  let w, h, nodes, pulses;
  const NODE_COUNT_BASE = 60;     // scales with screen area
  const LINK_DIST       = 150;
  const NODE_COLOR      = "96,165,250";   // brand blue (matches new logo accent)
  const PULSE_COLOR     = "244,114,182";   // pink-400

  function resize() {
    w = canvas.width  = canvas.offsetWidth;
    h = canvas.height = canvas.offsetHeight;
  }

  function makeNodes() {
    const area  = w * h;
    const count = Math.max(28, Math.min(90, Math.round(area / 22000)));
    nodes = [];
    for (let i = 0; i < count; i++) {
      nodes.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.12,
        vy: (Math.random() - 0.5) * 0.12,
        r: Math.random() * 1.4 + 0.6
      });
    }
    pulses = [];
  }

  function maybeSpawnPulse() {
    // Rarely send a traveling light pulse along a random close link
    if (Math.random() > 0.985 && nodes.length > 1) {
      const a = nodes[Math.floor(Math.random() * nodes.length)];
      let nearest = null, nearestD = Infinity;
      nodes.forEach(function (b) {
        if (b === a) return;
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < LINK_DIST && d < nearestD) { nearestD = d; nearest = b; }
      });
      if (nearest) pulses.push({ a: a, b: nearest, t: 0 });
    }
  }

  function step() {
    ctx.clearRect(0, 0, w, h);

    // Move nodes, wrap around edges
    nodes.forEach(function (n) {
      n.x += n.vx; n.y += n.vy;
      if (n.x < -20) n.x = w + 20; if (n.x > w + 20) n.x = -20;
      if (n.y < -20) n.y = h + 20; if (n.y > h + 20) n.y = -20;
    });

    // Draw links
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < LINK_DIST) {
          const alpha = (1 - d / LINK_DIST) * 0.35;
          ctx.strokeStyle = "rgba(" + NODE_COLOR + "," + alpha.toFixed(3) + ")";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }

    // Draw nodes
    nodes.forEach(function (n) {
      ctx.beginPath();
      ctx.fillStyle = "rgba(" + NODE_COLOR + ",0.55)";
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Traveling pulses
    maybeSpawnPulse();
    pulses = pulses.filter(function (p) { return p.t <= 1; });
    pulses.forEach(function (p) {
      p.t += 0.02;
      const x = p.a.x + (p.b.x - p.a.x) * p.t;
      const y = p.a.y + (p.b.y - p.a.y) * p.t;
      ctx.beginPath();
      ctx.fillStyle = "rgba(" + PULSE_COLOR + "," + (1 - p.t) + ")";
      ctx.arc(x, y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    });

    requestAnimationFrame(step);
  }

  function init() {
    resize();
    makeNodes();
  }

  let resizeTimer;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(init, 200);
  });

  init();
  requestAnimationFrame(step);
})();



/* ─── CONFIG ────────────────────────────────────────────────
   ⚠️ IMPORTANT — Google Sheet will NOT receive data until you
   replace the line below with YOUR real Apps Script Web App URL.
   See GOOGLE_SHEET_SETUP.md for the full step-by-step guide.

   It must look like:
   const SHEET_URL = "https://script.google.com/macros/s/AKfycb.../exec";
   ─────────────────────────────────────────────────────────── */
const SHEET_URL = "https://script.google.com/macros/s/AKfycbyJ_067vWs6Uslw87kedAuva1iScMZYsaZg_kDtgSZPLsuI4a-mc9oZ_1YvxDvIKl-z/exec";
const WA_NUMBER = "918497022162";


/* ════════════════════════════════════════════════════════════
   1.  NAVIGATION
       - All [data-nav] clicks scroll to section, never leave page
       - Active link highlight on scroll
       - Hamburger + mobile drawer
   ════════════════════════════════════════════════════════════ */
(function initNav() {
  const hamburger = document.getElementById("hamburger");
  const drawer    = document.getElementById("mobDrawer");

  /* Intercept ALL anchor clicks that have data-nav (but not external links) */
  document.addEventListener("click", function (e) {
    const link = e.target.closest("[data-nav]");
    if (!link) return;
    if (link.hasAttribute("data-nav-external")) return; // let it navigate normally

    const href = link.getAttribute("href");
    if (!href || !href.startsWith("#")) return;

    e.preventDefault();   // ← prevents page navigation / redirect

    const targetEl = document.getElementById(href.slice(1));
    if (!targetEl) return;

    // Close mobile drawer if open
    closeMobileMenu();

    // Offset for the fixed nav height
    const offset = 90;
    const top    = targetEl.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: "smooth" });
  });

  /* Hamburger toggle */
  hamburger.addEventListener("click", function () {
    const open = drawer.classList.toggle("open");
    hamburger.classList.toggle("open", open);
    hamburger.setAttribute("aria-expanded", String(open));
  });

  /* Close on outside click */
  document.addEventListener("click", function (e) {
    if (!drawer.contains(e.target) && !hamburger.contains(e.target)) {
      closeMobileMenu();
    }
  });

  function closeMobileMenu() {
    drawer.classList.remove("open");
    hamburger.classList.remove("open");
    hamburger.setAttribute("aria-expanded", "false");
  }

  /* Active nav highlight */
  const SECTIONS = ["home","services","portfolio","process","about","contact"];
  const navLinks  = document.querySelectorAll(".nav-link");

  function highlightActive() {
    let current = "home";
    SECTIONS.forEach(function (id) {
      const el = document.getElementById(id);
      if (el && window.scrollY >= el.offsetTop - 120) current = id;
    });
    navLinks.forEach(function (a) {
      a.classList.toggle("active", a.getAttribute("href") === "#" + current);
    });
  }

  window.addEventListener("scroll", highlightActive, { passive: true });
  highlightActive();
})();


/* ════════════════════════════════════════════════════════════
   2.  TYPEWRITER
   ════════════════════════════════════════════════════════════ */
(function initTypewriter() {
  const el = document.getElementById("typewriter");
  if (!el) return;

  const WORDS = ["Websites", "Landing Pages", "Online Stores", "Mobile Apps", "Web Applications"];
  let wi = 0, ci = 0, deleting = false;

  (function tick() {
    const word = WORDS[wi];
    el.textContent = deleting ? word.slice(0, ci - 1) : word.slice(0, ci + 1);
    deleting ? ci-- : ci++;

    if (!deleting && ci === word.length) {
      setTimeout(function () { deleting = true; tick(); }, 1900);
      return;
    }
    if (deleting && ci === 0) {
      deleting = false;
      wi = (wi + 1) % WORDS.length;
    }
    setTimeout(tick, deleting ? 55 : 85);
  })();
})();


/* ════════════════════════════════════════════════════════════
   3.  SCROLL REVEAL
   ════════════════════════════════════════════════════════════ */
(function initReveal() {
  const io = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); }
      });
    },
    { threshold: 0.1 }
  );
  document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });
})();


/* ════════════════════════════════════════════════════════════
   4.  CONTACT FORM
       ✅ Checkbox ON  → Google Sheet + WhatsApp
       ☐  Checkbox OFF → Google Sheet only
   ════════════════════════════════════════════════════════════ */
(function initForm() {
  const btn      = document.getElementById("submitBtn");
  const btnLabel = document.getElementById("btn-label");
  const toast    = document.getElementById("formToast");
  if (!btn) return;

  btn.addEventListener("click", async function () {

    /* Read values */
    const name    = val("f-name");
    const phone   = val("f-phone");
    const email   = val("f-email");
    const service = val("f-service");
    const budget  = val("f-budget");
    const message = val("f-message");
    const sendWA  = document.getElementById("wa-check").checked;

    /* Validate */
    if (!name)                  return showToast("error", "⚠️ Please enter your name.");
    if (!phone || phone.length < 7) return showToast("error", "⚠️ Please enter a valid phone number.");

    /* Loading state */
    btn.disabled       = true;
    btnLabel.textContent = "Sending…";
    clearToast();

    const payload = {
      name, phone, email, service, budget, message,
      timestamp: new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }),
      source: "mrbissolution.com"
    };

    /* Send to Google Sheet */
    try {
      if (SHEET_URL === "YOUR_GOOGLE_APPS_SCRIPT_URL_HERE") {
        console.warn(
          "⚠️ M&R Website: SHEET_URL is not configured yet.\n" +
          "Your form data is NOT being saved to Google Sheets.\n" +
          "See GOOGLE_SHEET_SETUP.md to fix this."
        );
      } else {
        await fetch(SHEET_URL, {
          method:  "POST",
          mode:    "no-cors",          // required for Apps Script
          headers: { "Content-Type": "application/json" },
          body:    JSON.stringify(payload)
        });
      }

      showToast("success", "✅ Enquiry sent! Lokesh will reply to you shortly.");
      resetForm();

      /* WhatsApp — only if checkbox is ON */
      if (sendWA) {
        const msg =
          "Hi Lokesh! I'm " + name + ".\n" +
          "Phone: " + phone + "." +
          (service ? "\nService: " + service + "." : "") +
          (budget  ? "\nBudget: "  + budget  + "." : "") +
          (message ? "\nMessage: " + message       : "") +
          "\n\n(Sent from mrbissolution.com)";

        setTimeout(function () {
          window.open("https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(msg), "_blank");
        }, 700);
      }

    } catch (err) {
      showToast("error", "⚠️ Could not send right now. Please WhatsApp us at +91 84970 22162.");
      console.error("Form error:", err);
    }

    btn.disabled       = false;
    btnLabel.textContent = "📩 Send Enquiry";
  });

  function val(id) { const e = document.getElementById(id); return e ? e.value.trim() : ""; }

  function resetForm() {
    ["f-name","f-phone","f-email","f-message"].forEach(function (id) {
      const e = document.getElementById(id); if (e) e.value = "";
    });
    ["f-service","f-budget"].forEach(function (id) {
      const e = document.getElementById(id); if (e) e.value = "";
    });
  }

  function showToast(type, msg) { toast.className = "form-toast " + type; toast.textContent = msg; }
  function clearToast()         { toast.className = "form-toast"; toast.textContent = ""; }
})();


/* ════════════════════════════════════════════════════════════
   5.  CUBE — pause on hover
   ════════════════════════════════════════════════════════════ */
(function initCube() {
  const cube = document.getElementById("cube");
  if (!cube) return;
  cube.addEventListener("mouseenter", function () { cube.style.animationPlayState = "paused";  });
  cube.addEventListener("mouseleave", function () { cube.style.animationPlayState = "running"; });
})();


/* ════════════════════════════════════════════════════════════
   6.  PORTFOLIO FILTER TABS
   ════════════════════════════════════════════════════════════ */
(function initPortfolioFilter() {
  const btns  = document.querySelectorAll(".pf-btn");
  const cards = document.querySelectorAll(".port-card[data-cat]");
  if (!btns.length) return;

  btns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      const filter = btn.getAttribute("data-filter");

      // update active button
      btns.forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active");

      // show/hide cards
      cards.forEach(function (card) {
        const cat = card.getAttribute("data-cat");
        const show = filter === "all" || cat === filter;
        card.classList.toggle("hidden", !show);

        // reset animation so cards re-reveal on filter
        if (show) {
          card.classList.remove("visible");
          setTimeout(function () { card.classList.add("visible"); }, 30);
        }
      });
    });
  });
})();


/* ════════════════════════════════════════════════════════════
   7.  FAQ ACCORDION (Tally Services page)
   ════════════════════════════════════════════════════════════ */
(function initFaqAccordion() {
  const questions = document.querySelectorAll("[data-faq]");
  if (!questions.length) return;

  questions.forEach(function (q) {
    q.addEventListener("click", function () {
      const item = q.closest(".faq-item");
      const wasOpen = item.classList.contains("open");

      // close all
      document.querySelectorAll(".faq-item.open").forEach(function (el) {
        el.classList.remove("open");
      });

      // open clicked one (unless it was already open → toggle closed)
      if (!wasOpen) item.classList.add("open");
    });
  });
})();

/* ════════════════════════════════════════════════════════════
   FOOTER YEAR — keeps copyright year current automatically
   ════════════════════════════════════════════════════════════ */
(function setFooterYear() {
  const el = document.getElementById("footer-year");
  if (el) el.textContent = new Date().getFullYear();
})();
