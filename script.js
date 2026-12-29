(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePtr = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  // ---------- 0) RETRO ARCHIVAL PRELOADER (Preloads all page images cleanly) ----------
  const loader = document.getElementById("rkLoader");
  const ldBar = document.getElementById("ldBar");
  const ldSub = document.getElementById("ldSub");
  const ldCount = document.getElementById("ldCount");
  const kpiEls = document.querySelectorAll(".kpi-num[data-count]");
  let kpiStarted = false;
  const runKpiCount = () => {
    if (kpiStarted || reduced) return;
    kpiStarted = true;
    kpiEls.forEach(el => {
      const target = Number(el.dataset.count) || 0;
      const dur = target < 20 ? 550 : 1200;
      el.textContent = "0";
      const start = performance.now();
      const step = now => {
        const p = Math.min(1, (now - start) / dur);
        el.textContent = String(Math.round(target * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  };
  if (loader && !reduced) {
    // Hold KPIs at 0 until the loading screen reveals the page
    kpiEls.forEach(el => { el.textContent = "0"; });
    const repeat = sessionStorage.getItem("rk_seen") === "1";
    const imgs = Array.from(document.querySelectorAll("img[src]"));
    let loaded = 0;
    let finished = false;
    const total = Math.max(1, imgs.length);
    const STAGE = p => p < 30 ? "MOUNTING ICONS.PAK" : p < 60 ? "LOADING BRICKWAY.BIN" : p < 90 ? "WAKING KELA-OS" : "READY";
    if (ldCount) ldCount.textContent = `0 / ${total}`;
    const finish = () => {
      if (finished) return;
      finished = true;
      sessionStorage.setItem("rk_seen", "1");
      if (ldBar) ldBar.style.width = "100%";
      if (ldSub) ldSub.textContent = "READY · 100%";
      if (ldCount) ldCount.textContent = `${total} / ${total}`;
      setTimeout(() => {
        loader.classList.add("done");
        runKpiCount();
      }, repeat ? 150 : 300);
      setTimeout(() => loader.remove(), repeat ? 620 : 820);
    };
    const tick = () => {
      loaded++;
      const pct = Math.min(100, Math.round((loaded / total) * 100));
      if (ldBar) ldBar.style.width = pct + "%";
      if (ldSub) ldSub.textContent = `${STAGE(pct)} · ${pct}%`;
      if (ldCount) ldCount.textContent = `${Math.min(loaded, total)} / ${total}`;
      if (loaded >= total) finish();
    };
    imgs.forEach(im => {
      if (im.complete) tick();
      else {
        im.addEventListener("load", tick, { once: true });
        im.addEventListener("error", tick, { once: true });
      }
    });
    // Safety cap so nobody ever waits long (instant feel on repeat visits)
    setTimeout(finish, repeat ? 420 : 1500);
  } else if (loader) {
    loader.remove();
  }

  // ---------- PROJECT DEEP-DIVE DATA ----------
  const PROJECTS = {
    brickway: {
      title: "BRICKWAY",
      badges: [["TOP FLAGSHIP", "copper"], ["VIBE CODED", "soft"], ["v0.227 | Gate 19", ""]],
      tagline: "Hackathon-born 3D browser open-world driving & adventure game — vibe coded with AI tools across 10–12 hour sessions.",
      stats: [
        { k: "239", l: "Commits" },
        { k: "227", l: "Version Tags" },
        { k: "24", l: "Releases" },
        { k: "15+", l: "Headless .cjs Tests" }
      ],
      desc: "BRICKWAY started at a hackathon and grew into my longest-running project — a playable, offline-capable 3D world with zero install needed. Honesty first: I am a vibe coder with very minimal programming knowledge. The code was generated with AI coding tools while I drove the concept, world direction, visual/gameplay feedback, bug hunting, and 10–12 hour iteration sessions.",
      highlights: [
        "<strong>Continuous Airport Journey (Gate 19):</strong> Travel seamlessly with Emette & Eliza as a passenger on flight BW019 to FUNLUND, with wider roads, traffic signals, four new vehicles, and a walk-in Pit Stop with 3D shop items.",
        "<strong>Tigger 95 Flip-Phone &amp; World Systems:</strong> In-game clamshell phone with live clock, Messages with live pin sharing, Triple Crown arcade rivalry, and a 110.5-second voiced Midtown opening.",
        "<strong>Iterative QA &amp; Testing:</strong> Tracked across GitHub Milestones & Issues (v0.227–v0.240), regression scripts (f1core.test.js, presentation.test.js, competitive-regression.js), and local v0.238–v0.239 builds verified by 15+ automated .cjs suites (airTest, airportTest, circuitTest, coastTest, metroTest, pitTest, regionsTest).",
        "<strong>Handheld Port Experiment (Local):</strong> AI-assisted C++17 + SDL3 + OpenGL R36S port built with CMake (atlas, world, game, audio, gl_renderer)."
      ],
      stack: ["HTML5", "JavaScript", "Three.js", "WebGL 2", "C++17 / SDL3 Port", "OpenGL", "CMake", "AI-Assisted / Vibe Coded"],
      links: [
        { label: "Play Game Live ↗", href: "https://brickway.embarko.app/", kind: "copper", cur: "play" },
        { label: "GitHub Repo ↗", href: "https://github.com/Ryan-Khan/BRICKWAY", kind: "ghost", cur: "open" },
        { label: "Releases (v0.227) ↗", href: "https://github.com/Ryan-Khan/BRICKWAY/releases/latest", kind: "outline", cur: "open" }
      ],
      note: "Built via vibe coding / AI-assisted workflows (very minimal programming knowledge). Play directly in your browser at brickway.embarko.app, or download the offline HTML release from GitHub. Originally made for a hackathon (event name/certificate not recorded)."
    },
    "kela-os": {
      title: "Kela-OS",
      badges: [["EMBEDDED HARDWARE", "copper"], ["VIBE CODED", "soft"], ["Nokia 2660 Flip (TA-1480)", ""]],
      tagline: "AI-assisted, vibe-coded dual-display keypad operating interface for Unisoc T107 (UMS9117) / SC2720 PMIC.",
      stats: [
        { k: "720.6 KB", l: "C Source" },
        { k: "240×320", l: "Inner GC9307" },
        { k: "128×160", l: "Cover GC9104" },
        { k: "661 ops", l: "VFPv4 Survived" }
      ],
      desc: "Kela-OS is an AI-assisted, vibe-coded experiment that runs purely from RAM on a commercial Nokia 2660 Flip feature phone while leaving the factory S30+ firmware completely untouched. To be fully transparent: I have very minimal programming knowledge and did not hand-write the low-level C/ARMv7 code from scratch — I directed AI coding tools, specified the UI/features, referenced real hardware behavior, and iterated through testing.",
      highlights: [
        "<strong>Zero-Flash Dual SPI Display Switching:</strong> Drives both GC9307 (inner) and GC9104 (outer) panels with SLPOUT wait, current-before-enable backlight, SPI drain, and hardcoded GPIO 45 lid polarity.",
        "<strong>PD_CA7_TOP Deep Sleep Design:</strong> Saves & restores VFPv4 registers (FPEXC / FPSCR / d8–d15) so MP3 decoding in minimp3 survives sleep/wake cleanly, plus dual SC2720 RTC (1 s) + EIC1 Power-button wake & ARMv7 WFI idle (GIC IRQ 60).",
        "<strong>Class-D Speaker PA Brownout Protection:</strong> Drives GPIO 114 speaker PA with ~600 Hz high-pass filter, stereo-linked AGC loudness maximizer, and soft-knee ceiling to prevent battery brownouts — plus full-scale AUX & Bluetooth A2DP source.",
        "<strong>Apps, Media &amp; Soft Restart:</strong> Win95 × macOS UI across Phone, Messages, Clock, Calculator, Settings, Games95 (Snake, Tic Tac Toe, 2048), MicroSD FAT16/32 (CMD25), hysteresis battery meter, and a 5-second soft restart preserving RAM state."
      ],
      stack: ["Embedded C", "C++", "Python Preview", "ARMv7", "SC2720 PMIC", "SPI / GPIO", "VFPv4", "FAT16/32", "AI-Assisted / Vibe Coded"],
      links: [
        { label: "Explore GitHub & Galleries ↗", href: "https://github.com/Ryan-Khan/Kela-OS", kind: "copper", cur: "open" },
        { label: "Hardware Modules (src/ta1480) ↗", href: "https://github.com/Ryan-Khan/Kela-OS/tree/main/src/ta1480", kind: "ghost", cur: "open" }
      ],
      note: "Built via vibe coding / AI-assisted workflows (very minimal programming knowledge). Private USB loaders, firmware/calibration dumps, private audio files, and device backups are intentionally excluded."
    },
    "reel-lens": {
      title: "reel-lens",
      badges: [["v6.0.0", "copper"], ["VIBE CODED", "soft"], ["6-ENGINE POLYGLOT", ""]],
      tagline: "AI-assisted, vibe-coded local video analysis studio assigning different languages to different workloads.",
      stats: [
        { k: "6", l: "Active Engines" },
        { k: "12 Threads", l: "Rust Release DSP" },
        { k: "20 KB", l: "C11 -O3 .so" },
        { k: "10 Agents", l: "Parallel Fan-Out" }
      ],
      desc: "Supports public YouTube videos, YouTube Shorts, public Instagram Reels, and local MP4 files with zero paid API keys. Created via vibe coding (very minimal programming knowledge): I asked AI tools to build a faster, deeper video analyzer using whichever language best fits each task, then tested and iterated on the outputs.",
      highlights: [
        "<strong>Rust 1.101 Multi-Core DSP (--release, LTO):</strong> Parallel full-video RGB motion curve, Rec.709 luma/fade dips, edge sharpness, HSV saturation, dHash dedup, χ² color-histogram scene cuts, ZCR, 1 s RMS consistency &amp; 3-band (bass/mid/high) audio crossover.",
        "<strong>Go 1.27 Concurrent I/O &amp; Frame Pool:</strong> Connection-pooled HTTP/2 parallel storyboard sprite downloads + bounded goroutine ffmpeg keyframe extraction.",
        "<strong>C11 (-O3) Hot Path + FFmpeg 8:</strong> Zero-spawn in-process ctypes dHash64 + hardware popcount deduplication, container probing, ebur128 LUFS, and silencedetect.",
        "<strong>Python 3 + Node.js 22 Dashboard:</strong> 24-hour versioned cache, measured 0–100 Hook Score, FFT spectral-flux BPM &amp; Cut-on-Beat sync ratio, automatic fallbacks if native binaries aren't compiled, and a zero-CDN offline dashboard.html."
      ],
      stack: ["Rust 1.101", "Go 1.27", "C11", "FFmpeg 8", "Python 3", "NumPy", "Node.js 22", "AI-Assisted / Vibe Coded"],
      links: [
        { label: "GitHub Repo ↗", href: "https://github.com/Ryan-Khan/reel-lens", kind: "copper", cur: "open" },
        { label: "Release v6.0.0 ↗", href: "https://github.com/Ryan-Khan/reel-lens/releases/latest", kind: "ghost", cur: "open" }
      ],
      note: "Built via vibe coding / AI-assisted workflows (very minimal programming knowledge). Includes automatic Python/NumPy/Pillow fallbacks on machines without Rust/Go/GCC installed. Login/rate-limit gated platforms are never bypassed."
    },
    aharvana: {
      title: "aharvana-website",
      badges: [["FIRST CLIENT PROJECT", "copper"], ["VIBE CODED", "soft"], ["v1.33.0", ""]],
      tagline: "Vibe-coded bilingual English/Tamil storefront redesign for an FSSAI-licensed South Indian whole-foods brand.",
      stats: [
        { k: "40", l: "Releases" },
        { k: "62", l: "Commits" },
        { k: "−53.3%", l: "index.html Saved" },
        { k: "14/14", l: "Device Audit Pass" }
      ],
      desc: "My first real client engagement — transforming a static brochure into a smooth, bilingual storefront with WhatsApp Enquiry Bag ordering and a 3D cooking animation. Built via vibe coding with AI tools (very minimal programming knowledge): I directed the look, feel, animations, and Tamil/English polish, tested on real phones (including an iPhone XR), caught lag in the map, and kept iterating until it ran smoothly.",
      highlights: [
        "<strong>4-Tier Adaptive Device Engine:</strong> Profiles micro (2 GB Android Go), lite (iPhone XR), balanced, and ultra (desktop) using GPU strings, RAM, cores, and Save-Data/2G signals — backed by a live FPS thermal downshift governor &amp; Python 14-device auditor.",
        "<strong>Pure-GPU Baked WebP Map Atlas (v1.33.0):</strong> Replaced a 73 KB, 4,999-vertex live SVG map (40 non-scaling-stroke paths + 5 hidden infinite SMIL loops) with 3 flat GPU-composited WebP layers &amp; crisp HTML pins — cutting index.html by 71.1 KB.",
        "<strong>Load-Speed Overhaul:</strong> Deferred Three.js (−654 KB initial JS), WebP emblem swap (−225 KB), content-visibility: auto, and 0 ms repeat-visit preloader reveal.",
        "<strong>Bilingual EN ↔ தமிழ் + Web Audio:</strong> Complete Tamil localization (Anek/Noto Serif/Noto Sans Tamil), custom desktop cursor, organic touch ripples, and installable PWA."
      ],
      stack: ["Vanilla JS", "HTML5", "CSS3", "Three.js", "PWA / SW", "Python Audit", "Web Audio", "AI-Assisted / Vibe Coded"],
      links: [
        { label: "Open Live Site ↗", href: "https://ryan-khan.github.io/aharvana-website/", kind: "copper", cur: "open" },
        { label: "GitHub Repo ↗", href: "https://github.com/Ryan-Khan/aharvana-website", kind: "ghost", cur: "open" },
        { label: "Map Demo ↗", href: "https://ryan-khan.github.io/aharvana-website/map-demo.html", kind: "outline", cur: "open" },
        { label: "Release v1.33.0 ↗", href: "https://github.com/Ryan-Khan/aharvana-website/releases/latest", kind: "outline", cur: "open" }
      ],
      note: "Built via vibe coding / AI-assisted workflows (very minimal programming knowledge). Real FSSAI-licensed brand (Lic. No. 22425374000354), Villupuram, Tamil Nadu."
    },
    r36s: {
      title: "R36S (ry@nOS 4.1)",
      badges: [["EMBEDDED LINUX", "copper"], ["VIBE CODED", "soft"], ["C++17 / SDL3", ""]],
      tagline: "AI-assisted, vibe-coded 640×480 handheld game launcher, theme gallery & control center.",
      stats: [
        { k: "246.6 KB", l: "C++17 Source" },
        { k: "640×480", l: "Target Display" },
        { k: "45 / 45", l: "Host Checks Pass" },
        { k: "armhf", l: "Cross-Compiled" }
      ],
      desc: "A clean handheld launcher bringing together a multi-theme gallery, game library catalog, and control center designed for the R36S retro handheld's 640×480 screen. Built via vibe coding with AI tools (very minimal programming knowledge) — directing design, themes, and workflow.",
      highlights: [
        "<strong>Cross-Compilation Setup:</strong> AI-configured CMake toolchain (cmake/armhf-linux.cmake) targeting ARM hard-float (armhf) Linux via Clang + LLD against an isolated sysroot.",
        "<strong>Automated Host Verification:</strong> Standalone unit test suite (tests/test_ryanos.cpp) passes all 45 catalog &amp; geometry checks cleanly.",
        "<strong>Modular Layout:</strong> C++17 codebase separating catalog parsing, layout geometry, rendering, and SDL3 / SDL3_ttf / zlib integration."
      ],
      stack: ["C++17", "SDL3", "SDL3_ttf", "zlib", "CMake", "Clang", "LLD", "AI-Assisted / Vibe Coded"],
      links: [
        { label: "GitHub Repo & Renders ↗", href: "https://github.com/Ryan-Khan/R36S", kind: "copper", cur: "open" }
      ],
      note: "Built via vibe coding / AI-assisted workflows (very minimal programming knowledge). ARMhf cross-compiled build and all 45 host checks pass. Target hardware testing on physical R36S is explicitly pending."
    },
    jeedex: {
      title: "JEEdex",
      badges: [["EDTECH PWA", "copper"], ["VIBE CODED", "soft"], ["v8.8", ""]],
      tagline: "Vibe-coded mobile-first React study planner, focus timer & pixel-art companion built for friends.",
      stats: [
        { k: "38", l: "Releases" },
        { k: "183", l: "Indexed Papers" },
        { k: "196", l: "Topics Studied" },
        { k: "PWA", l: "Offline Ready" }
      ],
      desc: "A practical study companion built for students preparing for JEE Main — used directly by friends. Created via vibe coding with AI tools (very minimal programming knowledge): I shaped the study workflow, UI feel, and features based on what friends actually needed.",
      highlights: [
        "<strong>Dedicated Web Worker Timers:</strong> Runs both Countdown and Endless modes off the main UI thread (countdown-worker.js) with pause check-ins, topic reviews, and reminders.",
        "<strong>Offline-First PWA:</strong> Split static architecture with service worker shell, offline.html fallback, and home-screen install support via Vercel.",
        "<strong>Documented Research Coverage:</strong> Includes a transparent 2002–2026 AIEEE/JEE Main marks research report referencing 183 indexed Paper 1 entries and a 196-topic / 108-shift study — explicitly disclaiming scope and optional-question limitations."
      ],
      stack: ["React", "JavaScript", "CSS3", "Web Workers", "Service Worker", "Vercel", "AI-Assisted / Vibe Coded"],
      links: [
        { label: "Launch Study App ↗", href: "https://jeedex.vercel.app", kind: "copper", cur: "open" },
        { label: "GitHub Repo ↗", href: "https://github.com/Ryan-Khan/JEEdex", kind: "ghost", cur: "open" },
        { label: "Releases (v8.8) ↗", href: "https://github.com/Ryan-Khan/JEEdex/releases", kind: "outline", cur: "open" }
      ],
      note: "Built via vibe coding / AI-assisted workflows (very minimal programming knowledge). Marks research report explicitly notes that it does not certify recovery of every official sitting or direct question tagging inside the app."
    }
  };

  // ---------- MODAL LOGIC ----------
  const backdrop = document.getElementById("projModalBackdrop");
  const pmTitle = document.getElementById("pmTitle");
  const pmBadges = document.getElementById("pmBadges");
  const pmTagline = document.getElementById("pmTagline");
  const pmActions = document.getElementById("pmActions");
  const pmStats = document.getElementById("pmStats");
  const pmDesc = document.getElementById("pmDesc");
  const pmHighlights = document.getElementById("pmHighlights");
  const pmStack = document.getElementById("pmStack");
  const pmNote = document.getElementById("pmNote");
  const pmCloseBtn = document.getElementById("pmCloseBtn");
  let lastTrigger = null;

  const openProject = (id, triggerEl) => {
    const p = PROJECTS[id];
    if (!p || !backdrop) return;
    lastTrigger = triggerEl || null;
    pmTitle.textContent = p.title;
    pmBadges.innerHTML = p.badges.map(([txt, cls]) => `<span class="badge ${cls}">${txt}</span>`).join("");
    pmTagline.textContent = p.tagline;
    pmActions.innerHTML = p.links.map(l =>
      `<a href="${l.href}" target="_blank" rel="noopener" class="btn btn-${l.kind}" data-cursor="${l.cur || "open"}">${l.label}</a>`
    ).join("");
    pmStats.innerHTML = p.stats.map(s => `<div class="pm-stat"><strong>${s.k}</strong><span>${s.l}</span></div>`).join("");
    pmDesc.textContent = p.desc;
    pmHighlights.innerHTML = p.highlights.map(h => `<li>${h}</li>`).join("");
    pmStack.innerHTML = p.stack.map(s => `<span>${s}</span>`).join("");
    pmNote.textContent = p.note || "";
    pmNote.style.display = p.note ? "block" : "none";

    backdrop.classList.add("open");
    backdrop.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    const pmBodyEl = document.querySelector("#projModal .pm-body");
    if (pmBodyEl) pmBodyEl.scrollTop = 0;
    pmCloseBtn?.focus({ preventScroll: true });
  };

  const closeProject = () => {
    if (!backdrop || !backdrop.classList.contains("open")) return;
    backdrop.classList.remove("open");
    backdrop.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    lastTrigger?.focus?.({ preventScroll: true });
  };

  document.querySelectorAll(".card[data-project]").forEach(card => {
    const footLinks = card.querySelector(".links");
    if (footLinks) {
      const hint = document.createElement("span");
      hint.className = "card-more";
      hint.textContent = "Details ↗";
      footLinks.prepend(hint);
    }
    card.addEventListener("click", e => {
      if (e.target.closest("a, button")) return;
      openProject(card.dataset.project, card);
    });
    card.addEventListener("keydown", e => {
      if (e.target.closest("a, button")) return;
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openProject(card.dataset.project, card);
      }
    });
  });

  pmCloseBtn?.addEventListener("click", closeProject);
  backdrop?.addEventListener("click", e => { if (e.target === backdrop) closeProject(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeProject(); });

  // Retro Icon Dock tiles open their matching project modal
  document.querySelectorAll("[data-open-project]").forEach(btn => {
    btn.addEventListener("click", () => openProject(btn.dataset.openProject, btn));
  });

  // Open deep-dive modal directly if visited with #brickway, #kela-os, etc.
  const initHash = location.hash.replace(/^#/, "").toLowerCase();
  if (PROJECTS[initHash]) setTimeout(() => openProject(initHash, null), 220);

  // ---------- 1) Toast ----------
  const toast = document.getElementById("toast");
  let toastTimer = null;
  const showToast = msg => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2000);
  };

  // ---------- 3) Copy Email ----------
  document.getElementById("copyEmailBtn")?.addEventListener("click", async () => {
    const email = "ryanromiet@gmail.com";
    try { await navigator.clipboard.writeText(email); showToast("COPIED: " + email); }
    catch { showToast(email); }
  });

  // ---------- 4) Filter Tabs ----------
  const pills = document.querySelectorAll(".pill[data-filter]");
  const cards = document.querySelectorAll(".card[data-cat]");
  pills.forEach(btn => {
    btn.addEventListener("click", () => {
      const f = btn.dataset.filter;
      pills.forEach(p => p.classList.toggle("active", p === btn));
      cards.forEach(c => c.classList.toggle("is-hidden", f !== "all" && c.dataset.cat !== f));
    });
  });

  // ---------- 5) Staggered Scroll Reveals ----------
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduced) {
    const obs = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          en.target.classList.add("in-view");
          obs.unobserve(en.target);
        }
      });
    }, { threshold: 0.06, rootMargin: "0px 0px -24px 0px" });
    reveals.forEach(el => obs.observe(el));
  } else {
    reveals.forEach(el => el.classList.add("in-view"));
  }

  // ---------- 6) KPI Count-Up (fires cleanly when loader exits) ----------
  if (!loader && !reduced) {
    runKpiCount();
  }

  // ---------- 7) AHARVANA-Grade Adaptive Scroll Engine (Pure GPU transform/opacity) ----------
  const scrollLine = document.getElementById("scrollLine");
  const scrollRing = document.getElementById("scrollRing");
  const toTopBtn = document.getElementById("toTopBtn");
  const topbar = document.getElementById("topbar");
  const heroEl = document.getElementById("hero");
  const heroCopy = document.querySelector(".hero-copy-wide");
  const heroStickers = Array.from(document.querySelectorAll(".hero-stickers .stk"));
  const marginDoodles = Array.from(document.querySelectorAll(".sec-doodles .sd"));
  const sbDoodles = Array.from(document.querySelectorAll(".sports-banner .sb-doodle"));
  const sportsBanner = document.querySelector(".sports-banner");
  const tlWrap = document.getElementById("journeyTimeline");
  const tlRailFill = document.getElementById("tlRailFill");
  const tlItems = tlWrap ? Array.from(tlWrap.querySelectorAll(".tl-item")) : [];
  const navLinks = Array.from(document.querySelectorAll(".nav a[href^='#']"));
  const navSections = navLinks.map(a => document.querySelector(a.getAttribute("href"))).filter(Boolean);
  const marqueeTrack = document.querySelector(".marquee-track");
  const marqueeBand = document.querySelector(".marquee-band");

  // Lightweight AHARVANA-style device tier profiling (keeps iPhone XR & 2 GB Android silky!)
  const mem = navigator.deviceMemory || 8;
  const cores = navigator.hardwareConcurrency || 8;
  const isLite = !finePtr || mem <= 4 || cores <= 4;
  document.documentElement.dataset.tier = reduced ? "reduced" : (isLite ? "lite" : "full");

  const RING_CIRC = 119.38;
  let lastY = window.scrollY;
  let scrollVel = 0;
  let marqueeX = 0;
  let marqueePaused = false;
  let scrollQueued = false;

  marqueeBand?.addEventListener("pointerenter", () => { marqueePaused = true; });
  marqueeBand?.addEventListener("pointerleave", () => { marqueePaused = false; });

  // Pre-assign deterministic parallax depth weights so zero DOM reads happen in scroll tick
  const stkSpeed = heroStickers.map((_, i) => 0.12 + ((i * 37) % 10) * 0.032);
  const stkRot = heroStickers.map((_, i) => ((i % 2 === 0 ? 1 : -1) * (4 + (i % 5) * 2)));
  const ddSpeed = marginDoodles.map((_, i) => (i % 2 === 0 ? -1 : 1) * (18 + (i % 4) * 9));
  const ddRot = marginDoodles.map((_, i) => (i % 2 === 0 ? 1 : -1) * (5 + (i % 3) * 3));

  const syncScroll = () => {
    scrollQueued = false;
    const y = window.scrollY;
    const dy = y - lastY;
    lastY = y;
    scrollVel = Math.max(-42, Math.min(42, scrollVel * 0.45 + dy * 0.72));

    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const p = Math.min(1, Math.max(0, y / max));
    const vh = window.innerHeight;

    // 1) Progress hairline + circular back-to-top ring + sticky topbar morph
    if (scrollLine) scrollLine.style.transform = `scaleX(${p.toFixed(4)})`;
    if (scrollRing) scrollRing.style.strokeDashoffset = (RING_CIRC * (1 - p)).toFixed(2);
    if (toTopBtn) toTopBtn.classList.toggle("show", y > 320);
    if (topbar) topbar.classList.toggle("scrolled", y > 64);

    // 2) Active Nav Spy (copper underline glides to current section)
    if (navSections.length) {
      let activeIdx = -1;
      const probe = vh * 0.34;
      for (let i = 0; i < navSections.length; i++) {
        const top = navSections[i].getBoundingClientRect().top;
        if (top <= probe) activeIdx = i;
      }
      navLinks.forEach((a, i) => a.classList.toggle("active", i === activeIdx));
    }

    if (reduced) return;

    // 3) Hero multi-depth scroll parallax + smooth copy lift/fade
    if (heroEl && y < vh * 1.15) {
      const hp = Math.min(1, Math.max(0, y / (heroEl.offsetHeight || 600)));
      if (heroCopy && !isLite) {
        heroCopy.style.transform = `translate3d(0, ${(y * 0.14).toFixed(1)}px, 0)`;
        heroCopy.style.opacity = String(Math.max(0.18, 1 - hp * 0.92).toFixed(3));
      }
      if (!isLite) {
        for (let i = 0; i < heroStickers.length; i++) {
          heroStickers[i].style.setProperty("--sy", `${(y * stkSpeed[i]).toFixed(1)}px`);
          heroStickers[i].style.setProperty("--sr", `${(hp * stkRot[i]).toFixed(1)}deg`);
        }
      }
    }

    // 4) Interactive Copper Timeline Spine (03 // How It Started)
    if (tlWrap && tlRailFill) {
      const r = tlWrap.getBoundingClientRect();
      const total = Math.max(1, r.height - 40);
      const passed = Math.max(0, Math.min(total, vh * 0.62 - r.top));
      const tp = passed / total;
      tlRailFill.style.transform = `scaleY(${tp.toFixed(4)})`;
      tlItems.forEach((item, i) => {
        const threshold = (i + 0.15) / tlItems.length;
        item.classList.toggle("lit", tp >= threshold);
      });
    }

    // 5) Margin Doodle Scroll-Linked Drift (desktop only for locked 60 FPS on phones)
    if (!isLite && window.innerWidth > 1220) {
      for (let i = 0; i < marginDoodles.length; i++) {
        const el = marginDoodles[i];
        const sec = el.closest("section");
        if (!sec) continue;
        const sr = sec.getBoundingClientRect();
        if (sr.bottom < -100 || sr.top > vh + 100) continue;
        const sp = Math.max(-1, Math.min(1, (vh * 0.5 - (sr.top + sr.height * 0.5)) / (vh + sr.height)));
        el.style.setProperty("--dy", `${(sp * ddSpeed[i]).toFixed(1)}px`);
        el.style.setProperty("--dr", `${(sp * ddRot[i]).toFixed(1)}deg`);
      }
    }

    // 6) Sports Banner corner doodle counter-drift
    if (sportsBanner && sbDoodles.length && !isLite) {
      const sr = sportsBanner.getBoundingClientRect();
      if (sr.bottom > 0 && sr.top < vh) {
        const sp = (vh * 0.5 - (sr.top + sr.height * 0.5)) / vh;
        sbDoodles.forEach((d, i) => {
          d.style.setProperty("--sby", `${(sp * (i % 2 === 0 ? -18 : 14)).toFixed(1)}px`);
        });
      }
    }
  };

  window.addEventListener("scroll", () => {
    if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(syncScroll); }
  }, { passive: true });
  syncScroll();
  toTopBtn?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" }));

  // 7) Kinetic Marquee with Smooth Scroll Velocity Boost (GPU translate3d loop)
  if (marqueeTrack && !reduced) {
    let prevT = performance.now();
    const baseSpeed = isLite ? 38 : 48;
    const marqueeLoop = now => {
      const dt = Math.min(0.05, Math.max(0.001, (now - prevT) * 0.001));
      prevT = now;
      scrollVel *= Math.pow(0.04, dt);
      if (!marqueePaused) {
        marqueeX -= (baseSpeed + scrollVel * 11) * dt;
        const half = marqueeTrack.scrollWidth * 0.5;
        if (half > 0) {
          if (marqueeX <= -half) marqueeX += half;
          if (marqueeX > 0) marqueeX -= half;
        }
        marqueeTrack.style.transform = `translate3d(${marqueeX.toFixed(1)}px, 0, 0)`;
      }
      requestAnimationFrame(marqueeLoop);
    };
    requestAnimationFrame(marqueeLoop);
  }

  // ---------- 8) AHARVANA-style Custom Desktop Cursor ----------
  if (finePtr && !reduced) {
    const dot = document.querySelector(".cursor-dot");
    const fol = document.querySelector(".cursor-follower");
    const lbl = document.querySelector(".cursor-label");
    let tx = -100, ty = -100, fx = -100, fy = -100, running = false, prev = performance.now();
    const LABELS = { open: "OPEN", view: "VIEW", play: "PLAY", copy: "COPY" };

    const tick = now => {
      const dt = Math.min(0.05, Math.max(0.001, (now - prev) * 0.001));
      prev = now;
      const k = 1 - Math.exp(-dt * 14);
      fx += (tx - fx) * k;
      fy += (ty - fy) * k;
      fol.style.transform = `translate3d(${fx.toFixed(1)}px, ${fy.toFixed(1)}px, 0) translate(-50%, -50%)`;
      if (Math.abs(tx - fx) > 0.2 || Math.abs(ty - fy) > 0.2) requestAnimationFrame(tick);
      else running = false;
    };
    const wake = () => { if (!running) { running = true; prev = performance.now(); requestAnimationFrame(tick); } };

    window.addEventListener("pointermove", e => {
      tx = e.clientX; ty = e.clientY;
      dot.style.transform = `translate3d(${tx}px, ${ty}px, 0) translate(-50%, -50%)`;
      const tgt = e.target.closest("[data-cursor], a, button");
      const kind = tgt?.dataset?.cursor || (tgt ? "action" : "");
      fol.dataset.kind = kind;
      const txt = LABELS[kind] || "";
      lbl.textContent = txt;
      const hideDot = Boolean(txt);
      dot.style.opacity = hideDot ? "0" : "1";
      fol.style.opacity = "1";
      document.body.classList.toggle("cursor-hide-dot", hideDot);
      wake();
    }, { passive: true });
    window.addEventListener("pointerdown", () => fol.classList.add("pressed"), { passive: true });
    window.addEventListener("pointerup", () => fol.classList.remove("pressed"), { passive: true });
    document.addEventListener("mouseleave", () => { dot.style.opacity = "0"; fol.style.opacity = "0"; });

    const hero = document.getElementById("hero");
    hero?.addEventListener("pointermove", e => {
      const r = hero.getBoundingClientRect();
      hero.style.setProperty("--px", `${((e.clientX - r.left) / r.width * 100).toFixed(1)}%`);
      hero.style.setProperty("--py", `${((e.clientY - r.top) / r.height * 100).toFixed(1)}%`);
    }, { passive: true });

    document.querySelectorAll(".tilt-card").forEach(card => {
      card.addEventListener("pointermove", e => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        card.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
        card.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
        const rx = (0.5 - py) * 3.2;
        const ry = (px - 0.5) * 3.2;
        card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-3px)`;
      }, { passive: true });
      card.addEventListener("pointerleave", () => { card.style.transform = ""; });
    });
  }

  // ---------- 9) Organic Touch Pointer + Ripple ----------
  if (!finePtr && !reduced) {
    const tp = document.createElement("div");
    tp.className = "touch-pointer";
    tp.innerHTML = `<span class="tp-ring"></span><span class="tp-dot"></span>`;
    document.body.appendChild(tp);
    let hideT = null;
    const ripple = (x, y) => {
      const r = document.createElement("span");
      r.className = "touch-ripple";
      r.style.left = `${x}px`; r.style.top = `${y}px`;
      document.body.appendChild(r);
      setTimeout(() => r.remove(), 580);
    };
    window.addEventListener("pointerdown", e => {
      if (e.pointerType !== "touch") return;
      clearTimeout(hideT);
      tp.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      tp.classList.add("active", "pressed");
      ripple(e.clientX, e.clientY);
    }, { passive: true });
    window.addEventListener("pointermove", e => {
      if (e.pointerType !== "touch") return;
      tp.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
    }, { passive: true });
    const end = () => {
      tp.classList.remove("pressed");
      hideT = setTimeout(() => tp.classList.remove("active"), 180);
    };
    window.addEventListener("pointerup", end, { passive: true });
    window.addEventListener("pointercancel", end, { passive: true });
  }
})();
