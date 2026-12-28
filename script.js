/* ═══════════════════════════════════════════════════
   Devansh Pandey — Kinetic Editorial Interactions
   Scroll-linked parallax, compass emblem physics,
   live SVG diagram hover captions, rolling stats,
   and smooth editorial transitions.
   ═══════════════════════════════════════════════════ */

(() => {
  const html = document.documentElement;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ── 1. Theme toggle ── */
  const themeBtn = document.getElementById("themeBtn");
  const syncTheme = () => {
    if (themeBtn) themeBtn.textContent = html.getAttribute("data-theme") === "dark" ? "Light" : "Dark";
  };
  const saved = localStorage.getItem("dp-editorial-theme");
  if (saved === "dark" || saved === "light") html.setAttribute("data-theme", saved);
  syncTheme();

  themeBtn?.addEventListener("click", () => {
    const next = html.getAttribute("data-theme") === "dark" ? "light" : "dark";
    html.setAttribute("data-theme", next);
    localStorage.setItem("dp-editorial-theme", next);
    syncTheme();
  });

  /* ── 2. Scroll progress, header border, parallax & emblem rotation ── */
  const header = document.getElementById("siteHeader");
  const progressFill = document.getElementById("progressFill");
  const emblem = document.getElementById("heroEmblem");
  const parallaxEls = [...document.querySelectorAll("[data-parallax]")];

  let mouseX = 0;
  let mouseY = 0;
  if (!reduced) {
    window.addEventListener(
      "mousemove",
      (e) => {
        mouseX = (e.clientX / window.innerWidth - 0.5) * 14;
        mouseY = (e.clientY / window.innerHeight - 0.5) * 14;
      },
      { passive: true }
    );
  }

  let ticking = false;
  const updateMotion = () => {
    const y = window.scrollY;
    header?.classList.toggle("is-scrolled", y > 16);

    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (progressFill && max > 0) {
      progressFill.style.width = `${Math.min(100, (y / max) * 100)}%`;
    }

    if (!reduced) {
      if (emblem && y < window.innerHeight * 1.3) {
        emblem.style.transform = `translate(${mouseX * -0.9}px, ${y * 0.14 + mouseY * -0.9}px) rotate(${y * 0.045}deg)`;
      }
      parallaxEls.forEach((el) => {
        const speed = parseFloat(el.dataset.parallax || "0");
        const rect = el.getBoundingClientRect();
        const centerOffset = rect.top + rect.height / 2 - window.innerHeight / 2;
        el.style.transform = `translate3d(0, ${Math.max(-28, Math.min(28, centerOffset * speed))}px, 0)`;
      });
    }
    ticking = false;
  };

  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateMotion);
      }
    },
    { passive: true }
  );
  updateMotion();

  /* ── 3. Kinetic hero role rotator ── */
  const words = [...document.querySelectorAll(".role-word")];
  if (words.length > 1 && !reduced) {
    let i = 0;
    setInterval(() => {
      const cur = words[i];
      cur.classList.remove("is-active");
      cur.classList.add("is-exit");
      setTimeout(() => cur.classList.remove("is-exit"), 680);
      i = (i + 1) % words.length;
      words[i].classList.add("is-active");
    }, 2900);
  }

  /* ── 4. Subtle number roll-up on hero facts ── */
  document.querySelectorAll(".stat-num").forEach((el) => {
    const target = parseFloat(el.dataset.count || "0");
    const decimals = parseInt(el.dataset.decimals || "0", 10);
    if (reduced) {
      el.textContent = target.toFixed(decimals);
      return;
    }
    const start = performance.now() + 380;
    const dur = 1000;
    const step = (now) => {
      if (now < start) return requestAnimationFrame(step);
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = (target * eased).toFixed(decimals);
      if (t < 1) requestAnimationFrame(step);
      else el.textContent = target.toFixed(decimals);
    };
    requestAnimationFrame(step);
  });

  /* ── 5. Scroll reveals & hairline rule draws ── */
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("is-visible");
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -28px 0px" }
  );
  document.querySelectorAll(".reveal, .rule-draw").forEach((el) => io.observe(el));

  /* ── 6. Active nav link + subtle header breadcrumb label ── */
  const navLinks = [...document.querySelectorAll(".nav a")];
  const sections = [...document.querySelectorAll("main section[id]")];
  const crumb = document.getElementById("activeCrumb");
  const LABELS = {
    about: "About",
    experience: "Experience",
    projects: "Projects",
    skills: "Skills",
    publications: "Publications",
    contact: "Contact",
  };

  const navIo = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const id = e.target.id;
        navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === `#${id}`));
        if (crumb) {
          if (LABELS[id]) {
            crumb.textContent = `/ ${LABELS[id]}`;
            crumb.classList.add("show");
          } else {
            crumb.classList.remove("show");
          }
        }
      });
    },
    { rootMargin: "-35% 0px -55% 0px" }
  );
  sections.forEach((s) => navIo.observe(s));

  /* ── 7. Interactive SVG drafting-board captions ── */
  document.querySelectorAll(".drafting-board").forEach((board) => {
    const caption = board.querySelector(".board-caption");
    const defaultText = caption?.dataset.default || "";
    board.querySelectorAll(".svg-node").forEach((node) => {
      const show = () => {
        if (!caption) return;
        caption.textContent = node.dataset.note || defaultText;
        caption.classList.add("is-active");
      };
      const reset = () => {
        if (!caption) return;
        caption.textContent = defaultText;
        caption.classList.remove("is-active");
      };
      node.addEventListener("mouseenter", show);
      node.addEventListener("focus", show);
      node.addEventListener("mouseleave", reset);
      node.addEventListener("blur", reset);
    });
  });

  /* ── 8. Mobile drawer ── */
  const navToggle = document.getElementById("navToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");
  const mobileClose = document.getElementById("mobileClose");
  const setDrawer = (open) => {
    mobileDrawer?.classList.toggle("open", open);
    mobileDrawer?.setAttribute("aria-hidden", String(!open));
    navToggle?.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
  };
  navToggle?.addEventListener("click", () => setDrawer(true));
  mobileClose?.addEventListener("click", () => setDrawer(false));
  mobileDrawer?.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setDrawer(false)));

  /* ── 9. Experience underline tabs + choreographed fade ── */
  const tabs = [...document.querySelectorAll(".filter-tab")];
  const underline = document.getElementById("filterUnderline");
  const entries = [...document.querySelectorAll("#expEntries .entry")];

  const moveUnderline = (btn) => {
    if (!underline || !btn) return;
    underline.style.width = `${btn.offsetWidth}px`;
    underline.style.transform = `translateX(${btn.offsetLeft}px)`;
  };
  const initialTab = tabs.find((t) => t.classList.contains("is-active"));
  if (initialTab) requestAnimationFrame(() => moveUnderline(initialTab));
  window.addEventListener("resize", () => {
    const cur = tabs.find((t) => t.classList.contains("is-active"));
    if (cur) moveUnderline(cur);
  });

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => {
        t.classList.toggle("is-active", t === tab);
        t.setAttribute("aria-selected", String(t === tab));
      });
      moveUnderline(tab);
      const filter = tab.dataset.filter;
      let visibleIdx = 0;
      entries.forEach((entry) => {
        const show = filter === "all" || entry.dataset.cat === filter;
        if (show) {
          entry.classList.remove("is-hidden");
          entry.style.transitionDelay = `${visibleIdx * 55}ms`;
          entry.classList.add("is-visible");
          if (!reduced && entry.animate) {
            entry.animate(
              [
                { opacity: 0, transform: "translateY(10px)" },
                { opacity: 1, transform: "translateY(0)" },
              ],
              { duration: 360, delay: visibleIdx * 50, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "both" }
            );
          }
          visibleIdx++;
        } else {
          entry.classList.add("is-hidden");
        }
      });
    });
  });

  /* ── 10. Toast + copy email ── */
  const toast = document.getElementById("toast");
  let timer = null;
  const showToast = (msg) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(timer);
    timer = setTimeout(() => toast.classList.remove("show"), 2400);
  };

  document.getElementById("copyEmailBtn")?.addEventListener("click", async (e) => {
    const btn = e.currentTarget;
    const email = "devanshpandeyofficial6@gmail.com";
    try {
      await navigator.clipboard.writeText(email);
      btn.textContent = "Email copied";
      showToast("Copied devanshpandeyofficial6@gmail.com");
      setTimeout(() => { btn.textContent = "Copy email"; }, 1800);
    } catch {
      showToast(email);
    }
  });

  /* ── 11. Editorial side-drawer case studies ── */
  const CASES = {
    udecide: {
      eyebrow: "Project 01 / Production Microservices Marketplace (v4)",
      title: "U-decide",
      lead: "Where every price is a conversation. A production-hardened microservices marketplace with gasless EIP-712 blockchain settlement, AI listing assistance, real-time fraud/scam detection, smart search & bargain hints, and live cloud deployment. Evolved from TAGG (v1), Mol Bhaav (v2/v3), and Mercato.",
      flow: "React 19 + Vite (Ethers.js / MetaMask) → Nginx Gateway (Brotli) → User (:3001, PG + Redis) | Listing (:3002, PG + Redis + BullMQ/Sharp + Gemini AI + listingGuard + EIP-712 Indexer) | Chat (:3003, Mongo + scamGuard) → UdecideSettlement.sol (Base Sepolia / Polygon Amoy) + OTel/Prometheus",
      notes: [
        "Implemented gasless EIP-712 blockchain settlement (UdecideSettlement.sol, MockUSDC.sol, Solidity 0.8.24) with atomic multi-seller payBatch() checkout (max 20/tx), replay (usedNonces) & double-sell (settledListings) protection, low-s ECDSA, reentrancy guards, and an on-chain event indexer.",
        "Built an AI Listing Assistant (POST /analyze-photo) using Gemini Vision + Sharp + PostgreSQL median pricing (percentile_cont) to suggest titles, categories, descriptions, and fair INR price bands, plus rule-based fallback.",
        "Engineered Fraud & Scam Detection across chat and listings: real-time OTP/QR/UPI/advance-payment/off-platform warnings (scamGuard.js), Unicode/homoglyph de-obfuscation, perceptual image hashing (pHash Hamming distance) for duplicate detection, and photo-to-listing verification (listingGuard.js).",
        "Added natural-language Smart Search (budget tokens, category filters) and data-backed Bargain Offer Hints (GET /:id/offer-hint) inside isolated MongoDB negotiation threads.",
        "Hardened infrastructure with Argon2id auth, Redis caching/rate limiting, BullMQ + Sharp WebP workers (Cloudinary / AWS S3), optional Stripe Checkout, Circuit Breakers (CLOSED/OPEN/HALF_OPEN), OpenTelemetry + Prometheus alerts, Kubernetes HPA (2–8 pods @ 70% CPU) + backup CronJobs, and GitHub Actions CI/CD.",
      ],
      tech: "React 19, Vite, Tailwind CSS, Node.js, Express, PostgreSQL 16, MongoDB 7, Redis 7, BullMQ, Sharp, Solidity 0.8.24, Ethers.js v6, EIP-712, Base Sepolia / Polygon Amoy, Gemini Vision API, Scam/Fraud Detection, pHash, Argon2id, OpenTelemetry, Prometheus, Docker, Kubernetes (HPA, CronJobs), Nginx (Brotli), AWS S3, Cloudinary, Stripe, GitHub Actions, Render",
      links: [
        { label: "Live App (Render)", url: "https://udecide-frontend.onrender.com" },
        { label: "Current repo (u-decide)", url: "https://github.com/devanshpandeyofficial6-bit/u-decide" },
        { label: "Team build (MOL-BHAAV)", url: "https://github.com/anshhh14/MOL-BHAAV" },
        { label: "v1 prototype (tagg-microservices)", url: "https://github.com/devanshpandeyofficial6-bit/tagg-microservices" },
      ],
    },
    sunwai: {
      eyebrow: "Project 02 / Full-Stack AI Civic Platform",
      title: "SUNWAI",
      lead: "An AI-powered civic grievance redressal, smart triage, and ward accountability platform built to replace opaque complaint queues with transparent, citizen-verified closures across India.",
      flow: "Bilingual Report (EN/हिंदी) + Verhoeff Check (HMAC hashed) → Gemini 3.5 Flash-Lite / CLIP Fallback + All-India Ward Geofencing → 50m Duplicate Clustering → Ward Staff Dispatch → Citizen Photo Trust Loop",
      notes: [
        "Rebuilt the portal in Civic Navy & Municipal Emerald themes (Light/Dark) with full English/Hindi translation and a 16:9 hand-drawn explainer film streamed via HTTP 206 byte ranges.",
        "Added nationwide Nominatim search, reverse geocoding, OpenStreetMap Overpass ward boundary polygons (500m fallback), and permission-based live local civic news (Google News RSS in EN/HI).",
        "Integrated cloud-first Gemini (gemini-3.5-flash-lite) vision triage, handwritten letter OCR (TrOCR + EasyOCR + OpenCV + EXIF rotation correction), translation, and non-civic document rejection, with automatic fallback to a warm local CLIP worker (~0.5–1.5s CPU).",
        "Implemented privacy-safe anti-spam verification using Verhoeff checksum validation, storing only an HMAC-SHA256 hash and masked last 4 digits (zero raw Aadhaar storage).",
        "Hardened with horizontal Node.js clustering (cluster.js), persistent SQLite job queue (retries/backoff), Argon2id, HttpOnly/SameSite/Secure cookies, CSRF, ward RBAC, circuit breakers, OpenTelemetry/Prometheus, automated SQLite gzip backups, 15/15 passing integration tests, and live Render + Railway deployments.",
      ],
      tech: "Node.js 24 (node:sqlite, cluster), Gemini API (gemini-3.5-flash-lite), Python CLIP (ViT-B/32), TrOCR, EasyOCR, OpenCV, Pillow, Leaflet, OpenStreetMap Overpass, Google News RSS, Verhoeff / HMAC-SHA256, Argon2id, OpenTelemetry, Prometheus, Docker, Render, Railway",
      links: [
        { label: "Live App (Render)", url: "https://sunwai-civic-portal.onrender.com" },
        { label: "Live App (Railway)", url: "https://sunwai-web-production.up.railway.app" },
        { label: "GitHub repository (SUNWAI-civic_problems)", url: "https://github.com/devanshpandeyofficial6-bit/SUNWAI-civic_problems" },
      ],
    },
  };

  const backdrop = document.getElementById("sheetBackdrop");
  const openCase = (key) => {
    const c = CASES[key];
    if (!c || !backdrop) return;
    document.getElementById("sheetEyebrow").textContent = c.eyebrow;
    document.getElementById("sheetTitle").textContent = c.title;
    document.getElementById("sheetLead").textContent = c.lead;
    document.getElementById("sheetFlow").textContent = c.flow;
    document.getElementById("sheetList").innerHTML = c.notes.map((n) => `<li>${n}</li>`).join("");
    document.getElementById("sheetTech").textContent = c.tech;
    document.getElementById("sheetLinks").innerHTML = c.links
      .map((l) => `<a href="${l.url}" target="_blank" rel="noopener">${l.label} &rarr;</a>`)
      .join("");
    backdrop.classList.add("open");
    backdrop.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  };
  const closeCase = () => {
    backdrop?.classList.remove("open");
    backdrop?.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  };

  document.querySelectorAll("[data-case]").forEach((btn) => {
    btn.addEventListener("click", () => openCase(btn.dataset.case));
  });
  document.getElementById("sheetClose")?.addEventListener("click", closeCase);
  backdrop?.addEventListener("click", (e) => { if (e.target === backdrop) closeCase(); });
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { closeCase(); setDrawer(false); }
  });

  /* ── 12. Kinetic ribbon velocity skew + Scroll-ink reveal ── */
  const ribbonTrack = document.getElementById("ribbonTrack");
  let lastY = window.scrollY;
  let ribbonSkew = 0;
  if (!reduced && ribbonTrack) {
    window.addEventListener(
      "scroll",
      () => {
        const dy = window.scrollY - lastY;
        lastY = window.scrollY;
        ribbonSkew = Math.max(-5, Math.min(5, dy * 0.14));
        ribbonTrack.style.transform = `skewX(${ribbonSkew}deg)`;
        clearTimeout(ribbonTrack._skewTimer);
        ribbonTrack._skewTimer = setTimeout(() => {
          ribbonTrack.style.transform = "";
        }, 120);
      },
      { passive: true }
    );
  }

  const inkLead = document.getElementById("scrollInkLead");
  if (inkLead) {
    const wordsText = inkLead.textContent.trim().split(/\s+/);
    inkLead.innerHTML = wordsText.map((w) => `<span class="ink-word">${w}</span>`).join(" ");
    const spans = [...inkLead.querySelectorAll(".ink-word")];
    const paintInk = () => {
      if (reduced) {
        spans.forEach((s) => s.classList.add("is-inked"));
        return;
      }
      const rect = inkLead.getBoundingClientRect();
      const start = window.innerHeight * 0.88;
      const end = window.innerHeight * 0.34;
      const pct = Math.max(0, Math.min(1, (start - rect.top) / (start - end)));
      const lit = Math.round(pct * spans.length);
      spans.forEach((s, idx) => s.classList.toggle("is-inked", idx < lit));
    };
    window.addEventListener("scroll", paintInk, { passive: true });
    paintInk();
  }

  /* ── 13. 3D Storyboard Reels (auto-play, pause, tabs, 3D tilt) ── */
  const REEL_MS = 4600;
  document.querySelectorAll(".reel-stage").forEach((stage) => {
    const scenes = [...stage.querySelectorAll(".reel-scene")];
    const tabBtns = [...stage.querySelectorAll(".reel-tab")];
    const barFill = stage.querySelector(".reel-bar-fill");
    const playBtn = stage.querySelector(".reel-play");
    const viewport = stage.querySelector("[data-tilt-stage]");
    const inner3d = stage.querySelector(".reel-3d-inner");

    let current = 0;
    let paused = reduced;
    let elapsed = 0;
    let lastTs = performance.now();
    let inView = true;

    const showScene = (idx) => {
      current = (idx + scenes.length) % scenes.length;
      scenes.forEach((sc, i) => {
        if (i === current) {
          sc.classList.remove("is-active");
          // Reflow so SVG entrance keyframes replay crisply
          void sc.offsetWidth;
          sc.classList.add("is-active");
        } else {
          sc.classList.remove("is-active");
        }
      });
      tabBtns.forEach((b, i) => b.classList.toggle("is-active", i === current));
      elapsed = 0;
      if (barFill) barFill.style.width = "0%";
    };

    tabBtns.forEach((b) => {
      b.addEventListener("click", () => showScene(parseInt(b.dataset.goto || "0", 10)));
    });

    if (playBtn) {
      playBtn.textContent = paused ? "Play" : "Pause";
      playBtn.addEventListener("click", () => {
        paused = !paused;
        playBtn.textContent = paused ? "Play" : "Pause";
        playBtn.setAttribute("aria-label", paused ? "Play reel" : "Pause reel");
        lastTs = performance.now();
      });
    }

    // Auto-pause when off-screen so CPU stays cool
    const visIo = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => { inView = en.isIntersecting; });
      },
      { threshold: 0.25 }
    );
    visIo.observe(stage);

    const loop = (now) => {
      const dt = Math.min(120, now - lastTs);
      lastTs = now;
      if (!paused && inView && !document.hidden) {
        elapsed += dt;
        if (barFill) barFill.style.width = `${Math.min(100, (elapsed / REEL_MS) * 100)}%`;
        if (elapsed >= REEL_MS) showScene(current + 1);
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);

    // Tactile 3D perspective tilt on hover
    if (viewport && inner3d && !reduced && !window.matchMedia("(hover: none)").matches) {
      viewport.addEventListener("mousemove", (e) => {
        const r = viewport.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        const rotY = (px - 0.5) * 9;
        const rotX = (0.5 - py) * 7;
        inner3d.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg) scale(1.012)`;
        viewport.style.setProperty("--rx", `${px * 100}%`);
        viewport.style.setProperty("--ry", `${py * 100}%`);
      });
      viewport.addEventListener("mouseleave", () => {
        inner3d.style.transform = "";
      });
    }
  });

  /* ── 14. Subtle magnetic pull on ink-wipe CTAs ── */
  if (!reduced && !window.matchMedia("(hover: none)").matches) {
    document.querySelectorAll(".btn-wipe").forEach((btn) => {
      btn.addEventListener("mousemove", (e) => {
        const r = btn.getBoundingClientRect();
        const dx = (e.clientX - r.left - r.width / 2) * 0.16;
        const dy = (e.clientY - r.top - r.height / 2) * 0.22;
        btn.style.transform = `translate(${dx}px, ${dy}px)`;
      });
      btn.addEventListener("mouseleave", () => {
        btn.style.transform = "";
      });
    });
  }

  /* ── 15. Persistent Scroll-Following 3D Page Guide ── */
  const pageGuide = document.getElementById("pageGuide");
  const guideSlot = document.getElementById("guideSlot");
  const heroGuide = document.getElementById("heroGuide");
  const guideBubble = document.getElementById("guideBubble");
  const guideGreeting = document.getElementById("guideGreeting");
  const guideStep = document.getElementById("guideStep");
  const guideRingFill = document.getElementById("guideRingFill");
  const guide3d = document.getElementById("guide3d");
  const guideHead = document.getElementById("guideHead");
  const guideEyes = document.getElementById("guideEyes");
  const guideMinBtn = document.getElementById("guideMinBtn");
  const guideRestore = document.getElementById("guideRestore");

  if (pageGuide && guide3d) {
    const RING_CIRC = 2 * Math.PI * 56; // 351.86
    const TOUR = [
      { id: "hero", pose: "wave", next: "about", msg: "Hi! I'm your guide", arrow: "↓" },
      { id: "about", pose: "think", next: "experience", msg: "Clear comms & follow-through", arrow: "↓" },
      { id: "experience", pose: "clipboard", next: "projects", msg: "PA, IBM Cloud & campus ops", arrow: "↓" },
      { id: "projects", pose: "laptop", next: "skills", msg: "Try the 3D project reels", arrow: "↓" },
      { id: "skills", pose: "juggle", next: "publications", msg: "Tech + human craft", arrow: "↓" },
      { id: "publications", pose: "book", next: "contact", msg: "4 published anthologies", arrow: "↓" },
      { id: "contact", pose: "send", next: "top", msg: "Say hello & connect!", arrow: "↑" },
    ];

    let activeSection = "hero";
    let isMinimized = false;
    let peekTimer = null;

    const triggerPeek = () => {
      pageGuide.classList.add("is-peeking");
      clearTimeout(peekTimer);
      peekTimer = setTimeout(() => {
        pageGuide.classList.remove("is-peeking");
      }, 3000);
    };

    const setMessage = (text, arrow) => {
      if (!guideGreeting || guideGreeting.textContent === text) return;
      if (guideBubble) guideBubble.classList.add("is-swap");
      clearTimeout(setMessage._t);
      setMessage._t = setTimeout(() => {
        guideGreeting.textContent = text;
        if (guideStep) guideStep.textContent = arrow;
        if (guideBubble) guideBubble.classList.remove("is-swap");
        triggerPeek();
      }, 110);
    };

    const positionGuide = () => {
      const mobile = window.innerWidth <= 760;
      const scrollY = window.scrollY;
      const shouldDock = mobile || scrollY > 150;

      // Update circular scroll progress ring
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.min(1, Math.max(0, scrollY / maxScroll));
      if (guideRingFill) {
        guideRingFill.style.strokeDashoffset = String(RING_CIRC * (1 - pct));
      }

      if (shouldDock || !guideSlot) {
        pageGuide.classList.remove("is-hero");
        pageGuide.classList.add("is-docked");
        const dockRight = mobile ? 14 : 24;
        const dockBottom = mobile ? 14 : 22;
        const x = window.innerWidth - 196 - dockRight;
        const y = window.innerHeight - 214 - dockBottom;
        pageGuide.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      } else {
        const r = guideSlot.getBoundingClientRect();
        pageGuide.classList.remove("is-docked");
        pageGuide.classList.add("is-hero");
        pageGuide.style.transform = `translate3d(${r.left}px, ${r.top}px, 0)`;
      }
    };

    // Detect active section for live contextual speech bubble
    const pickActiveSection = () => {
      const mid = window.scrollY + window.innerHeight * 0.42;
      let chosen = TOUR[0];
      for (const step of TOUR) {
        const el = document.getElementById(step.id);
        if (el && el.offsetTop <= mid) chosen = step;
      }
      if (chosen.id !== activeSection) {
        activeSection = chosen.id;
        pageGuide.dataset.pose = chosen.pose;
        setMessage(chosen.msg, chosen.arrow);
      }
    };

    let guideTick = false;
    const onGuideScroll = () => {
      if (!guideTick) {
        guideTick = true;
        requestAnimationFrame(() => {
          positionGuide();
          pickActiveSection();
          guideTick = false;
        });
      }
    };

    // Initial placement without jarring fly-in from (0,0)
    pageGuide.classList.add("is-init");
    positionGuide();
    pickActiveSection();
    requestAnimationFrame(() => {
      requestAnimationFrame(() => pageGuide.classList.remove("is-init"));
    });

    window.addEventListener("scroll", onGuideScroll, { passive: true });
    window.addEventListener("resize", () => {
      positionGuide();
      pickActiveSection();
    });

    // Click character OR bubble to jump smoothly to next section
    const advanceTour = () => {
      const current = TOUR.find((t) => t.id === activeSection) || TOUR[0];
      pageGuide.classList.add("is-cheering");
      triggerPeek();
      setTimeout(() => pageGuide.classList.remove("is-cheering"), 850);
      if (current.next === "top") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        document.getElementById(current.next)?.scrollIntoView({ behavior: "smooth" });
      }
    };
    heroGuide?.addEventListener("click", advanceTour);
    guideBubble?.addEventListener("click", advanceTour);

    // Minimize / restore
    guideMinBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      isMinimized = true;
      pageGuide.classList.add("is-hidden");
      guideRestore?.classList.add("show");
    });
    guideRestore?.addEventListener("click", () => {
      isMinimized = false;
      pageGuide.classList.remove("is-hidden");
      guideRestore.classList.remove("show");
      positionGuide();
    });

    // Live 3D tilt & eye tracking everywhere on the page
    if (!reduced) {
      window.addEventListener(
        "mousemove",
        (e) => {
          if (isMinimized) return;
          const rect = pageGuide.getBoundingClientRect();
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;
          const dx = Math.max(-1, Math.min(1, (e.clientX - cx) / 420));
          const dy = Math.max(-1, Math.min(1, (e.clientY - cy) / 340));

          guide3d.style.transform = `rotateY(${dx * 15}deg) rotateX(${-dy * 11}deg)`;
          if (guideHead) {
            guideHead.style.transform = `rotate(${dx * 5}deg) translate(${dx * 2.2}px, ${dy * 1.4}px)`;
          }
          if (guideEyes) {
            guideEyes.style.transform = `translate(${dx * 2.6}px, ${dy * 1.8}px)`;
          }
        },
        { passive: true }
      );
    }
  }

  /* ── 16. Recruiter-Proof Contact Form (supports optional Formspree/Web3Forms endpoint) ── */
  const FORM_ENDPOINT = ""; // Optional: paste your https://formspree.io/f/XXXX endpoint here for direct in-page delivery
  const contactForm = document.getElementById("contactForm");
  const formStatus = document.getElementById("formStatus");
  const formHandoff = document.getElementById("formHandoff");
  const handoffGmail = document.getElementById("handoffGmail");
  const handoffMailto = document.getElementById("handoffMailto");
  const handoffCopy = document.getElementById("handoffCopy");
  let lastDraftText = "";

  contactForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = document.getElementById("fName").value.trim();
    const email = document.getElementById("fEmail").value.trim();
    const role = document.getElementById("fRole").value;
    const msg = document.getElementById("fMsg").value.trim();
    const subjectRaw = `${role} — ${name}`;
    const bodyRaw = `Hi Devansh,\n\n${msg}\n\nBest,\n${name}\n(${email})`;
    lastDraftText = `To: devanshpandeyofficial6@gmail.com\nSubject: ${subjectRaw}\n\n${bodyRaw}`;

    const subject = encodeURIComponent(subjectRaw);
    const body = encodeURIComponent(bodyRaw);
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=devanshpandeyofficial6@gmail.com&su=${subject}&body=${body}`;
    const mailtoUrl = `mailto:devanshpandeyofficial6@gmail.com?subject=${subject}&body=${body}`;

    if (handoffGmail) handoffGmail.href = gmailUrl;
    if (handoffMailto) handoffMailto.href = mailtoUrl;

    if (FORM_ENDPOINT) {
      if (formStatus) formStatus.textContent = "Sending…";
      try {
        const res = await fetch(FORM_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ name, email, role, message: msg }),
        });
        if (res.ok) {
          if (formStatus) formStatus.textContent = "Message sent! I’ll reply shortly.";
          if (formHandoff) formHandoff.hidden = true;
          contactForm.reset();
          showToast("Message sent successfully");
          return;
        }
      } catch {
        // Fall through to instant Gmail / Mail App / Copy options
      }
      if (formStatus) formStatus.textContent = "Use one of the direct send options below:";
    } else {
      if (formStatus) formStatus.textContent = "";
    }

    if (formHandoff) formHandoff.hidden = false;
    showToast("Ready — click Open in Gmail or Copy Message");
  });

  handoffCopy?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(lastDraftText);
      showToast("Message draft copied to clipboard");
    } catch {
      showToast("Copy devanshpandeyofficial6@gmail.com");
    }
  });

  const yr = document.getElementById("year");
  if (yr) yr.textContent = String(new Date().getFullYear());
})();
