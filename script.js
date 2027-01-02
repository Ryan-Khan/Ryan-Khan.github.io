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
    // Only track eager / above-the-fold images + fonts so lazy images never stall the bar
    const imgs = Array.from(document.querySelectorAll("img[src]")).filter(im => im.getAttribute("loading") !== "lazy");
    let loaded = 0;
    let finished = false;
    const total = Math.max(1, imgs.length + 1); // +1 for webfonts
    const STAGE = p => p < 25 ? "LOADING FONTS" : p < 55 ? "MOUNTING ICONS.PAK" : p < 85 ? "RENDERING HERO" : "READY";
    if (ldCount) ldCount.textContent = `0 / ${total}`;
    const finish = () => {
      if (finished) return;
      finished = true;
      sessionStorage.setItem("rk_seen", "1");
      if (ldBar) ldBar.style.width = "100%";
      if (ldSub) ldSub.textContent = "READY · 100%";
      if (ldCount) ldCount.textContent = `${total} / ${total}`;
      document.body.classList.add("is-loaded");
      requestAnimationFrame(() => {
        setTimeout(() => {
          loader.classList.add("done");
          runKpiCount();
        }, repeat ? 100 : 200);
        setTimeout(() => loader.remove(), repeat ? 520 : 720);
      });
    };
    const tick = () => {
      if (finished) return;
      loaded++;
      const pct = Math.min(100, Math.round((loaded / total) * 100));
      if (ldBar) ldBar.style.width = pct + "%";
      if (ldSub) ldSub.textContent = `${STAGE(pct)} · ${pct}%`;
      if (ldCount) ldCount.textContent = `${Math.min(loaded, total)} / ${total}`;
      if (loaded >= total) finish();
    };
    // Track fonts first
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(tick, tick);
    } else {
      tick();
    }
    imgs.forEach(im => {
      if (im.complete) tick();
      else {
        im.addEventListener("load", tick, { once: true });
        im.addEventListener("error", tick, { once: true });
      }
    });
    // Generous safety cap so slow networks still finish cleanly
    setTimeout(finish, repeat ? 900 : 2600);
  } else if (loader) {
    document.body.classList.add("is-loaded");
    loader.remove();
  }

  // ---------- PROJECT DEEP-DIVE DATA ----------
  const PROJECTS = {
    brickway: {
      title: "BRICKWAY",
      badges: [["TOP FLAGSHIP", "copper"], ["VIBE CODED", "soft"], ["v0.230 | v16", ""]],
      tagline: "Hackathon-born 3D browser open-world driving & adventure game — vibe coded with AI tools across 10–12 hour sessions.",
      stats: [
        { k: "266", l: "Commits" },
        { k: "241", l: "Version Tags" },
        { k: "38", l: "Releases" },
        { k: "15+", l: "Headless .cjs Tests" }
      ],
      desc: "BRICKWAY started at a hackathon and grew into my longest-running project — a playable, offline-capable 3D world with zero install needed. Honesty first: I am a vibe coder with very minimal programming knowledge. The code was generated with AI coding tools while I drove the concept, world direction, visual/gameplay feedback, bug hunting, and 10–12 hour iteration sessions.",
      highlights: [
        "<strong>Continuous Airport Journey (Gate 19):</strong> Travel seamlessly with Emette & Eliza as a passenger on flight BW019 to FUNLUND, with wider roads, traffic signals, four new vehicles, and a walk-in Pit Stop with 3D shop items.",
        "<strong>Tigger 95 Flip-Phone &amp; World Systems:</strong> In-game clamshell phone with live clock, Messages with live pin sharing, Triple Crown arcade rivalry, and a 110.5-second voiced Midtown opening.",
        "<strong>Iterative QA &amp; Latest v12–v16:</strong> Tracked across 241 tags, 38 releases, GitHub Milestones & Issues, and 15+ automated .cjs suites. Latest v12–v16 adds 723 split voice MP3s (4.9× faster load), 24H shops &amp; LEGO Tokyo neon blades, MotoGP/street bike physics overhaul, iOS Safari &lt;16 polyfills, and extended first chase escape.",
        "<strong>Handheld Port Experiment (Local):</strong> AI-assisted C++17 + SDL3 + OpenGL R36S port built with CMake (atlas, world, game, audio, gl_renderer)."
      ],
      stack: ["HTML5", "JavaScript", "Three.js", "WebGL 2", "C++17 / SDL3 Port", "OpenGL", "CMake", "AI-Assisted / Vibe Coded"],
      links: [
        { label: "Play Game Live ↗", href: "https://brickway.embarko.app/", kind: "copper", cur: "play" },
        { label: "GitHub Repo ↗", href: "https://github.com/Ryan-Khan/BRICKWAY", kind: "ghost", cur: "open" },
        { label: "Releases (v0.230) ↗", href: "https://github.com/Ryan-Khan/BRICKWAY/releases/latest", kind: "outline", cur: "open" }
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
      title: "Reel Lens v6 — Video Intelligence Studio",
      badges: [["MIT LICENSE", "copper"], ["v6.0.0", ""], ["6-ENGINE POLYGLOT", ""], ["VIBE CODED", "soft"]],
      tagline: "Open-source (MIT), zero-API-key polyglot video analyzer assigning six languages to the exact workloads they win.",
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
      note: "MIT-licensed open source — free to use, fork, and build on. Built via vibe coding / AI-assisted workflows (very minimal programming knowledge). Includes automatic Python/NumPy/Pillow fallbacks on machines without Rust/Go/GCC installed. Login/rate-limit gated platforms are never bypassed."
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
    tiggerkatv: {
      title: "TIGGER का टीवी (TiggerKaTV)",
      badges: [["ANDROID TV", "copper"], ["FIRE OS 6", "soft"], ["v3.4 LIVE", ""]],
      tagline: "Native ad-free Fire TV Stick 4K launcher with pixel-art icons, frosted bokeh scroll blur & 7-tab Control Center.",
      stats: [
        { k: "3.7 MB", l: "Signed APK" },
        { k: "13", l: "Pixel Banners" },
        { k: "7 Tabs", l: "Control Center" },
        { k: "4", l: "Live Themes" }
      ],
      desc: "Built for an Amazon Fire TV Stick 4K (1st Gen, mantis / Fire OS 6.7.1.1) to replace the sluggish, ad-heavy stock UI with a fast Apple TV-inspired archival pixel launcher. Zero external dependencies, zero telemetry, zero paywalls.",
      highlights: [
        "<strong>Bilingual Archival UI:</strong> <code>TIGGER</code> in <code>Monocraft</code> + <code>का टीवी</code> in <code>Noto Sans Devanagari Bold</code> over 4 borderless wallpapers (CREAM, DARK, MONO BLK, MONO WHT) with smooth frosted bokeh scroll blur.",
        "<strong>Full 7-Tab Control Center:</strong> In-app Appearance switcher, live Display &amp; Motion toggles, <strong>in-app Wi-Fi scan + password connect</strong>, <strong>Bluetooth radio &amp; paired devices</strong>, Installed Apps launcher, System telemetry, and OLED black Sleep standby.",
        "<strong>Fire TV Remote Ready:</strong> Auto-heals Bluetooth on launch, preserves focus on every toggle, and maps remote media keys to Theme, Control Center, Apps, and Sleep."
      ],
      stack: ["Java", "Android SDK 25", "Monocraft", "Devanagari", "Wi-Fi/BT APIs", "ADB"],
      links: [
        { label: "GitHub Repo & APK ↗", href: "https://github.com/Ryan-Khan/TiggerKaTV", kind: "copper", cur: "open" },
        { label: "Download APK ↗", href: "https://github.com/Ryan-Khan/TiggerKaTV/raw/main/TiggerKaTV.apk", kind: "ghost", cur: "open" }
      ],
      note: "Auto-synced live from github.com/Ryan-Khan/TiggerKaTV on every page load."
    },
    tiggerrgb: {
      title: "TiggerRGB Studio",
      badges: [["HARDWARE UTILITY", "copper"], ["UNIVERSAL ARGB", "soft"], ["v4.1 PUBLIC", ""]],
      tagline: "Universal cross-platform (Linux & Windows) PC case, motherboard & fan hub RGB sync studio — zero pip dependencies.",
      stats: [
        { k: "500+", l: "OpenRGB Devices" },
        { k: "19", l: "Vendor Profiles" },
        { k: "24", l: "Eye-Safe Presets" },
        { k: "0", l: "Pip Deps" }
      ],
      desc: "Minimal archival desktop GUI & CLI (tkinter stdlib only) that auto-discovers and broadcasts RGB colors across all connected PC cases, motherboards, fan hubs, RAM, and GPUs via OpenRGB.",
      highlights: [
        "<strong>Universal Multi-Vendor Support:</strong> Built-in profiles for MSI Mystic Light (with automatic <code>JRAINBOW1/2</code> zone-size fix), ASUS Aura Sync, Gigabyte RGB Fusion, ASRock Polychrome, Corsair iCUE, NZXT Hue, Lian Li Uni Hub, Cooler Master, Thermaltake, Razer Chroma, Phanteks, DeepCool, Fractal, Montech, HYTE, Antec, be quiet!, Zebronics &amp; Ant Esports.",
        "<strong>Smart Per-Device Mode Mapping:</strong> Automatically translates <code>Static</code>, <code>Breathing</code>, <code>Color wave</code>, and <code>Rainbow wave</code> to each controller's native mode name (<code>Direct</code>, <code>Solid</code>, <code>Pulse</code>, <code>Spectrum Cycle</code>, etc.) using <code>shlex</code> parsing.",
        "<strong>Universal CLI &amp; Boot Restore:</strong> <code>--list-devices</code>, <code>--list-supported</code>, <code>--set \"#B8683C\" --device all</code>, and headless <code>--restore</code> on Linux &amp; Windows login."
      ],
      stack: ["Python 3", "tkinter", "OpenRGB", "Linux & Windows", "MIT License"],
      links: [
        { label: "GitHub Repo ↗", href: "https://github.com/Ryan-Khan/TiggerRGB", kind: "copper", cur: "open" }
      ],
      note: "Zero external Python packages required. Works on Ubuntu/Linux and Windows 10/11 via OpenRGB."
    },
    echofern: {
      title: "Echofern for Linux",
      badges: [["NATIVE RUST", "copper"], ["SPOTIFY + YT", "soft"], ["v0.11.2 RELEASE", ""]],
      tagline: "Native GPU-rendered Rust music player for Linux with pixel art, Studio 95 & glass themes, and read-only YouTube playlist matching.",
      stats: [
        { k: "v0.11.2", l: "Latest Release" },
        { k: ".deb", l: "Linux Package" },
        { k: "wgpu", l: "GPU Rendered" },
        { k: "Ctrl+K", l: "Quick Search" }
      ],
      desc: "An independent Linux fork of Mystify (v0.10.6) built in native Rust — zero Electron or Chromium. Combines Spotify library, catalog search, queue & playback controls with a local YouTube playlist library and custom archival pixel aesthetics.",
      highlights: [
        "<strong>Spotify + YouTube Matching:</strong> Sign in to Spotify for library, queue &amp; local audio playback alongside read-only YouTube playlist matching.",
        "<strong>Studio 95 &amp; Glass Themes:</strong> Ships with custom pixel art, downloadable <code>Echofern-icons.zip</code> pixel icon pack, glass themes &amp; classic player layout.",
        "<strong>Packaged for Ubuntu/Debian:</strong> Prebuilt <code>echofern_0.11.2_amd64.deb</code> and portable Linux archive with published performance measurements."
      ],
      stack: ["Rust", "wgpu", "Linux", "Spotify", "YouTube Sync", "Pixel UI"],
      links: [
        { label: "GitHub Repo ↗", href: "https://github.com/Ryan-Khan/Echofern", kind: "copper", cur: "open" },
        { label: "Download (.deb) ↗", href: "https://github.com/Ryan-Khan/Echofern/releases/latest", kind: "ghost", cur: "open" }
      ],
      note: "Independent Linux fork of Angelydapeely56/Mystify v0.10.6. Unaffiliated with Spotify, Google, or YouTube."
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
    },
    "ryanka-os": {
      title: "ryanka-os & goodluckos",
      badges: [["LOCAL LAB", ""], ["VIBE CODED", "soft"], ["ALLWINNER A33", "copper"]],
      tagline: "AI-assisted handheld Linux rootfs overlays, C /dev/fb0 framebuffer boot splash & dual-panel tools for GA36-MB-A33.",
      stats: [
        { k: "A33", l: "Allwinner SoC" },
        { k: "/dev/fb0", l: "C Boot Splash" },
        { k: "Dual", l: "Panel Support" },
        { k: "N64", l: "32-bit Core" }
      ],
      desc: "Local experimental handheld OS builds targeting the Allwinner A33 (GA36-MB-A33) board. Built via vibe coding (very minimal programming knowledge) — directing AI tools to customize boot splash graphics, rootfs overlays, input checks, and emulator testing.",
      highlights: [
        "<strong>ryanka-splash.c:</strong> Tiny zero-dependency C utility writing directly to <code>/dev/fb0</code>; reads <code>loading_empty.{bgra,rgb565}</code> once and smoothly animates an orange-to-gold progressive boot bar.",
        "<strong>Image Builder &amp; Overlays:</strong> <code>build_ryanka_os_img.sh</code>, <code>deploy_ryanka_os.sh</code>, <code>flash_os_only.sh</code>, and custom <code>overlay_rootfs/etc/{issue,os-release,init.d,hostname}</code>.",
        "<strong>goodluckos Companion:</strong> <code>test_controls.py</code> hardware control test, <code>copy_og_games.sh</code>, <code>deploy_pending_fixes.sh</code>, and local <code>parallel_n64_32b_libretro.so</code> build."
      ],
      stack: ["C (/dev/fb0)", "Allwinner A33", "Bash", "Python", "Linux Rootfs", "AI-Assisted / Vibe Coded"],
      links: [
        { label: "See R36S Public Repo ↗", href: "https://github.com/Ryan-Khan/R36S", kind: "copper", cur: "open" }
      ],
      note: "Local experimental build (private disk images and game backups excluded from GitHub). Created via vibe coding with very minimal programming knowledge."
    },
    "tigger-refs": {
      title: "tigger-refs",
      badges: [["DRIVER STUDY", ""], ["REFERENCE ONLY", "soft"], ["SC2720 / UMS9117", "copper"]],
      tagline: "Collected upstream Linux kernel driver sources & patches referenced during Kela-OS iterations.",
      stats: [
        { k: "7", l: "Reference Files" },
        { k: "SC2720", l: "PMIC / Codec" },
        { k: "UMS9117", l: "Unisoc T107" },
        { k: "2", l: "Kernel Patches" }
      ],
      desc: "A local reference folder of real upstream Linux/hardware driver sources gathered while working with AI tools on Kela-OS for the Nokia 2660 Flip (TA-1480) — so iterations stayed grounded against real chip documentation rather than guesses.",
      highlights: [
        "<strong>Power &amp; Fuel Gauge:</strong> <code>sc2720-charger-ums9117.c</code> and <code>fgu.yaml</code> device-tree binding.",
        "<strong>Audio &amp; Efuse:</strong> <code>ums9117-sc2720-codec.c/.h</code> and <code>sc27xx-efuse.c</code>.",
        "<strong>RTC &amp; Vibrator Patches:</strong> <code>0007-sc27xx-rtc.patch</code> and <code>0033-sc2720-rtc-vibrator.patch</code>."
      ],
      stack: ["SC2720 PMIC", "UMS9117", "Linux Drivers", "YAML DT", "Reference Only"],
      links: [
        { label: "Open Kela-OS Repo ↗", href: "https://github.com/Ryan-Khan/Kela-OS", kind: "copper", cur: "open" }
      ],
      note: "Collected upstream open-source reference files only — NOT authored by me. Used as context when directing AI tools on Kela-OS."
    },
    "r36s-arkos": {
      title: "r36s-arkos",
      badges: [["LOCAL LAB", ""], ["VIBE CODED", "soft"], ["SD & PANEL TOOLS", "copper"]],
      tagline: "AI-assisted SD card backup, flashing, display panel switching & fast download helpers for R36S clones.",
      stats: [
        { k: "sfdisk", l: "Partition Backup" },
        { k: "Panel", l: "Switch Script" },
        { k: "Py", l: "Fast Downloader" },
        { k: "Local", l: "Utility Kit" }
      ],
      desc: "Practical command-line helpers created with AI tools while experimenting with ArkOS4Clone images and recovering stock Allwinner R36S SD cards safely.",
      highlights: [
        "<strong>Safety-First Backups:</strong> <code>backup_og_card.sh</code> and saved <code>og_allwinner_r36s_backup.img.sfdisk</code> partition table snapshot.",
        "<strong>Flashing &amp; Panel Switching:</strong> <code>flash_r36s.sh</code> and <code>switch_panel.sh</code> to swap display DTBs without rebuilding whole images.",
        "<strong>Download Helper:</strong> <code>fast_dl.py</code> for fetching split 7z firmware archives reliably."
      ],
      stack: ["Bash", "sfdisk", "Python 3", "ArkOS4Clone", "AI-Assisted / Vibe Coded"],
      links: [
        { label: "See R36S Public Repo ↗", href: "https://github.com/Ryan-Khan/R36S", kind: "copper", cur: "open" }
      ],
      note: "Private raw SD backups and third-party ArkOS images are strictly excluded from public GitHub."
    },
    "brickway-r36s": {
      title: "brickway-r36s",
      badges: [["HANDHELD PORT", "copper"], ["VIBE CODED", "soft"], ["C++17 / SDL3", ""]],
      tagline: "Experimental native C++17 + SDL3 + OpenGL handheld port prototype of BRICKWAY built with CMake.",
      stats: [
        { k: "C++17", l: "Core Modules" },
        { k: "SDL3", l: "Window & Audio" },
        { k: "GL", l: "Renderer" },
        { k: "CMake", l: "Build Setup" }
      ],
      desc: "An AI-assisted, vibe-coded experiment exploring what BRICKWAY looks like as a tiny native C++17/OpenGL executable aimed at retro handhelds rather than a browser tab.",
      highlights: [
        "<strong>Clean Module Split:</strong> Separates <code>atlas.cpp/.h</code>, <code>world.cpp/.h</code>, <code>game.cpp/.h</code>, <code>audio.cpp/.h</code>, <code>gl_renderer.cpp/.h</code>, <code>math3d.h</code>, and <code>main.cpp</code>.",
        "<strong>Software Preview Mode:</strong> Includes <code>sw_preview.cpp</code> for quick visual inspection without needing handheld hardware.",
        "<strong>Custom Assets:</strong> Bundles <code>assets/brickway.png</code> and font assets inside <code>CMakeLists.txt</code>."
      ],
      stack: ["C++17", "SDL3", "OpenGL", "CMake", "AI-Assisted / Vibe Coded"],
      links: [
        { label: "Play Web BRICKWAY ↗", href: "https://brickway.embarko.app/", kind: "copper", cur: "play" },
        { label: "BRICKWAY Repo ↗", href: "https://github.com/Ryan-Khan/BRICKWAY", kind: "ghost", cur: "open" }
      ],
      note: "Local experimental port — created via vibe coding with very minimal C++ programming knowledge."
    },
    "kennel-win95": {
      title: "kennel-win95",
      badges: [["LOCAL LAB", ""], ["VIBE CODED", "soft"], ["WIN95 THEME", "copper"]],
      tagline: "Retro Windows 95 handheld skin, W95FA pixel font & icon pack pushed directly over USB.",
      stats: [
        { k: "W95FA", l: "Pixel Font" },
        { k: "USB", l: "Direct Deploy" },
        { k: "2", l: "Shell Scripts" },
        { k: "Icons", l: "Custom Pack" }
      ],
      desc: "A playful desktop-nostalgia theming kit built to give retro handheld menus authentic Windows 95 bevels, pixel fonts, and crisp matching icon sheets.",
      highlights: [
        "<strong>Typography &amp; Icons:</strong> Bundles <code>W95FA-v1.008</code>, <code>win95_icons/</code>, backup originals (<code>icons_orig_bak/</code>), and preview contact sheets.",
        "<strong>One-Step Installers:</strong> <code>install_win95_kennel.sh</code> and <code>deploy_over_usb.sh</code> push icons, fonts, and desktop art cleanly over USB."
      ],
      stack: ["Shell", "Pixel Art", "W95FA Font", "USB Deploy", "AI-Assisted / Vibe Coded"],
      links: [
        { label: "Open R36S Repo ↗", href: "https://github.com/Ryan-Khan/R36S", kind: "copper", cur: "open" }
      ],
      note: "Local customization project created via vibe coding with AI tools."
    },
    limac: {
      title: "LiMac (R5)",
      badges: [["PUBLIC REPO", "copper"], ["VIBE CODED", "soft"], ["UBUNTU / WAYLAND", ""]],
      tagline: "macOS-inspired Ubuntu GNOME Shell 50 / Wayland workspace recovery & startup focus-fix installers.",
      stats: [
        { k: "R5", l: "Latest Pass" },
        { k: "GNOME 50", l: "Wayland Shell" },
        { k: "3", l: "Python Tools" },
        { k: "tests/", l: "Included" }
      ],
      desc: "A public desktop-customization utility inspired by macOS workflows on Ubuntu — built via vibe coding with very minimal programming knowledge to solve workspace recovery and startup focus annoyances.",
      highlights: [
        "<strong>Modular Python Installers:</strong> Includes <code>limac-home-r2.py</code>, <code>limac-recovery.py</code>, and <code>limac-startup-r5.py</code>.",
        "<strong>Documented Changes:</strong> Tracks revisions in <code>CHANGELOG.md</code> and includes a <code>tests/</code> folder for automated checks."
      ],
      stack: ["Python 3", "GNOME Shell 50", "Wayland", "AI-Assisted / Vibe Coded"],
      links: [
        { label: "GitHub Repo ↗", href: "https://github.com/Ryan-Khan/LiMac", kind: "copper", cur: "open" }
      ],
      note: "Created via vibe coding / AI-assisted workflows (very minimal programming knowledge)."
    },
    "stack-power": {
      title: "Power & PMIC",
      badges: [["STACK DEEP-DIVE", "copper"], ["VIBE CODED", "soft"], ["HARDWARE SAFETY", ""]],
      tagline: "Power-rail references, Class-D brownout limits, LDO gating, and battery hysteresis explored inside Kela-OS.",
      stats: [
        { k: "SC2720", l: "Unisoc PMIC Ref" },
        { k: "GPIO 114", l: "Speaker PA Pin" },
        { k: "LDO", l: "Unused Rail Gating" },
        { k: "Hyst.", l: "Battery Meter" }
      ],
      desc: "These power and PMIC techniques appear inside Kela-OS (my RAM-resident Nokia 2660 Flip experiment) and the upstream driver files I kept in tigger-refs. Full honesty: I am a vibe coder with very minimal programming knowledge — I direct AI coding tools, ask why phones crash or brown out, test on real hardware, and iterate.",
      highlights: [
        "<strong>SC2720 Reference Grounding:</strong> Uses upstream references (<code>sc2720-charger-ums9117.c</code>, <code>fgu.yaml</code>, <code>0007-sc27xx-rtc.patch</code>, <code>0033-sc2720-rtc-vibrator.patch</code>) so AI iterations match real Unisoc T107 / SC2720 hardware.",
        "<strong>Speaker PA Brownout Limiter:</strong> Pairs a <code>~600 Hz</code> high-pass filter, AGC, and soft-knee ceiling on <code>GPIO 114</code> so loud Class-D audio peaks do not trip battery brownouts.",
        "<strong>Idle Power Gating &amp; RTC Wake:</strong> Gates unused <code>LDO_USB33</code> / <code>SDIO</code> rails and uses dual <code>SC2720 RTC</code> (1s) + <code>EIC1</code> wake sources alongside <code>ARMv7 WFI</code> idle.",
        "<strong>Battery Hysteresis Meter:</strong> Smooths battery readouts so percentage indicators stay calm under load spikes instead of jumping wildly."
      ],
      stack: ["SC2720 PMIC", "UMS9117", "GPIO 114", "Class-D PA", "LDO Gating", "Vibe Coded / AI-Assisted"],
      links: [
        { label: "Open Kela-OS Repo ↗", href: "https://github.com/Ryan-Khan/Kela-OS", kind: "copper", cur: "open" }
      ],
      note: "Full honesty: I am a vibe coder with very minimal programming knowledge. These hardware power protections were generated and refined via AI tools while grounded in real upstream reference files."
    },
    "stack-io": {
      title: "Hardware I/O",
      badges: [["STACK DEEP-DIVE", "copper"], ["VIBE CODED", "soft"], ["DISPLAY & STORAGE", ""]],
      tagline: "Dual SPI screens, GPIO lid detection, raw /dev/fb0 framebuffer splashes, SD CMD25, and early Arduino Uno builds.",
      stats: [
        { k: "240×320", l: "Inner GC9307" },
        { k: "128×160", l: "Outer GC9104" },
        { k: "/dev/fb0", l: "Boot Splash" },
        { k: "CMD25", l: "SD Multi-Block" }
      ],
      desc: "My interest in I/O started with blinking LEDs and spinning motors on an Arduino Uno with my dad in Grades 3–4, and later expanded into handheld screens, buttons, and storage interfaces explored with AI coding tools.",
      highlights: [
        "<strong>Dual SPI Displays &amp; Lid GPIO:</strong> In Kela-OS, drives both the inner <code>240×320 GC9307</code> and outer <code>128×160 GC9104</code> panels with zero-flash flip switching (<code>SLPOUT</code> wait, current-before-enable backlight, SPI drain) and hardcoded <code>GPIO 45</code> lid polarity.",
        "<strong>Direct /dev/fb0 Framebuffer:</strong> Local <code>ryanka-splash.c</code> opens <code>/dev/fb0</code> directly with zero external libraries, reads <code>loading_empty.{bgra,rgb565}</code> once, and animates a smooth orange-to-gold boot bar.",
        "<strong>Storage &amp; Control Testing:</strong> MicroSD FAT16/32 (<code>CMD25</code>) experiments inside Kela-OS, plus <code>test_controls.py</code> hardware input verification on Allwinner A33 handhelds.",
        "<strong>Where It Began:</strong> First hands-on I/O experience building an Arduino Uno robot with my dad in Grades 3–4."
      ],
      stack: ["SPI Displays", "GC9307 / GC9104", "GPIO", "/dev/fb0", "SD CMD25", "Arduino Uno"],
      links: [
        { label: "Open Kela-OS Repo ↗", href: "https://github.com/Ryan-Khan/Kela-OS", kind: "copper", cur: "open" },
        { label: "Open R36S Repo ↗", href: "https://github.com/Ryan-Khan/R36S", kind: "ghost", cur: "open" }
      ],
      note: "Built via vibe coding / AI-assisted workflows (very minimal programming knowledge). Hardware pinouts and SPI behavior are tested iteratively on real devices."
    },
    "stack-arch": {
      title: "Arch & OS",
      badges: [["STACK DEEP-DIVE", "copper"], ["VIBE CODED", "soft"], ["SYSTEMS & DESKTOP", ""]],
      tagline: "ARMv7 sleep state, armhf cross-compiling, Linux rootfs overlays, and Wayland/GNOME desktop customization.",
      stats: [
        { k: "ARMv7", l: "PD_CA7_TOP" },
        { k: "VFPv4", l: "Context Restore" },
        { k: "armhf", l: "Clang + LLD" },
        { k: "GNOME 50", l: "Wayland / LiMac" }
      ],
      desc: "Ever since installing Windows 11 on an iMac in Grade 6, I have enjoyed pushing operating systems outside their defaults. With AI coding tools guiding the low-level syntax, I explore handheld Linux builds, ARM cross-compilation, and Ubuntu Wayland tweaks.",
      highlights: [
        "<strong>ARMv7 Deep Sleep &amp; VFPv4 Restore:</strong> Kela-OS handles <code>PD_CA7_TOP</code> deep sleep with <code>VFPv4</code> floating-point register save/restore so MP3 playback resumes cleanly after wake.",
        "<strong>armhf Cross-Compilation:</strong> R36S (ry@nOS 4.1) uses <code>cmake/armhf-linux.cmake</code> with Clang + LLD targeting ARM hard-float Linux against an isolated sysroot, passing <code>45 / 45</code> host unit tests.",
        "<strong>Linux Rootfs Overlays:</strong> Local <code>ryanka-os</code> scripts customize <code>/etc/{issue,os-release,init.d,hostname}</code> and pack handheld images safely alongside <code>sfdisk</code> backups.",
        "<strong>Desktop Wayland Tooling:</strong> Public <code>LiMac (R5)</code> installs macOS-inspired Ubuntu GNOME Shell 50 / Wayland workspace recovery and startup focus fixes."
      ],
      stack: ["ARMv7", "VFPv4", "armhf Clang/LLD", "CMake", "Linux Rootfs", "Wayland / GNOME 50"],
      links: [
        { label: "Open R36S Repo ↗", href: "https://github.com/Ryan-Khan/R36S", kind: "copper", cur: "open" },
        { label: "Open LiMac Repo ↗", href: "https://github.com/Ryan-Khan/LiMac", kind: "ghost", cur: "open" }
      ],
      note: "Full honesty: I am a vibe coder with very minimal programming knowledge. I direct architecture goals and testing while AI tools write the C/C++/CMake/Python plumbing."
    },
    "stack-dsp": {
      title: "Signal Proc.",
      badges: [["STACK DEEP-DIVE", "copper"], ["VIBE CODED", "soft"], ["AUDIO & VIDEO DSP", ""]],
      tagline: "FFT beat tracking, 3-band crossovers, χ² scene cuts, HPF/AGC audio protection, ZCR, RMS, and LUFS loudness.",
      stats: [
        { k: "6", l: "Reel Lens Engines" },
        { k: "LUFS", l: "Loudness Metering" },
        { k: "χ²", l: "Scene Cut Detect" },
        { k: "FFT", l: "Spectral-Flux BPM" }
      ],
      desc: "These DSP algorithms live primarily inside Reel Lens v6 (my AI-assisted video analysis tool) and Kela-OS's speaker protection path. I describe the analysis metrics or audio problems I want solved, let AI tools implement the DSP math, and verify results against real videos and speakers.",
      highlights: [
        "<strong>Audio Energy &amp; Tempo (Reel Lens):</strong> Measures integrated <code>LUFS</code> loudness, dynamic range (LRA), <code>RMS</code> levels, zero-crossing rate (<code>ZCR</code>), and FFT spectral-flux BPM tracking across multi-language engines.",
        "<strong>3-Band Crossover &amp; Scene Cuts:</strong> Separates low/mid/high audio bands for pacing visuals and uses chi-square (<code>&chi;&sup2;</code>) histogram deltas + in-process C11 dHash to detect real editorial cuts.",
        "<strong>Speaker Protection HPF + AGC:</strong> Kela-OS applies a <code>~600 Hz</code> high-pass filter, automatic gain control, and soft-knee limiter to keep tiny flip-phone speakers loud and clean without clipping or brownouts."
      ],
      stack: ["FFT / BPM", "3-Band Crossover", "χ² Scene Cuts", "HPF / AGC", "ZCR & RMS", "LUFS / LRA"],
      links: [
        { label: "Open Reel Lens Repo ↗", href: "https://github.com/Ryan-Khan/reel-lens", kind: "copper", cur: "open" },
        { label: "Open Kela-OS Repo ↗", href: "https://github.com/Ryan-Khan/Kela-OS", kind: "ghost", cur: "open" }
      ],
      note: "Full honesty: I am a vibe coder with very minimal programming knowledge — DSP math is AI-implemented under my direction, validation, and testing."
    },
    "stack-langs": {
      title: "Project Stacks",
      badges: [["STACK DEEP-DIVE", "copper"], ["VIBE CODED", "soft"], ["AI-ASSISTED TOOLS", ""]],
      tagline: "The full set of languages and build tools generated across my repos while I direct, test, and iterate.",
      stats: [
        { k: "10+", l: "Languages Used" },
        { k: "322", l: "Public Commits" },
        { k: "104", l: "Releases" },
        { k: "Vibe", l: "Minimal Coding BG" }
      ],
      desc: "Transparency matters most here: I do NOT hand-write C, C++17, Rust, Go, or JavaScript from scratch. These are the languages and build tools used inside my repositories because I chose the best tool for each goal with AI coding assistants, ran tests on real phones and handhelds, and kept iterating until things worked.",
      highlights: [
        "<strong>Web &amp; Games:</strong> <code>HTML5</code>, <code>CSS3</code>, <code>JavaScript</code>, Three.js, React, Web Workers, and PWA service workers power <code>BRICKWAY</code>, <code>AHARVANA</code>, and <code>JEEdex</code>.",
        "<strong>Systems &amp; Embedded:</strong> <code>C</code>, <code>C++17</code>, <code>CMake</code>, SDL3, OpenGL, and <code>Bash</code> appear inside <code>Kela-OS</code>, <code>R36S (ry@nOS)</code>, <code>ryanka-os</code>, and the native <code>brickway-r36s</code> port.",
        "<strong>Tooling &amp; Analysis:</strong> <code>Rust</code>, <code>Go</code>, <code>C11</code>, <code>Python 3</code>, FFmpeg 8, and Node.js 22 power <code>reel-lens v6</code>, <code>LiMac</code>, and device audit/testing scripts.",
        "<strong>My Real Role:</strong> Product direction, prompt engineering, real-device QA (iPhone XR, desktop, handhelds), bug spotting, and long 10–12 hr iteration loops."
      ],
      stack: ["C / C11", "C++17", "Rust", "Go", "Python 3", "JavaScript", "HTML5 / CSS3", "CMake", "Bash"],
      links: [
        { label: "View All GitHub Repos ↗", href: "https://github.com/Ryan-Khan?tab=repositories", kind: "copper", cur: "open" }
      ],
      note: "Full honesty: I am a vibe coder with very minimal programming knowledge. I am still actively learning the fundamentals behind these tools."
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

  const pmGalleryWrap = document.getElementById("pmGalleryWrap");
  const pmVideoWrap = document.getElementById("pmVideoWrap");
  const pmGallery = document.getElementById("pmGallery");
  const lb = document.getElementById("rkLightbox");
  const lbImg = document.getElementById("lbImg");
  const lbCap = document.getElementById("lbCap");
  const lbClose = document.getElementById("lbClose");
  const lbPrev = document.getElementById("lbPrev");
  const lbNext = document.getElementById("lbNext");
  let lbItems = [];
  let lbIdx = 0;

  const MODAL_MEDIA = {
    brickway: {
      video: "assets/clips/brickway-reel.mp4",
      poster: "assets/previews/hd/brickway-1.webp",
      images: [
        ["assets/previews/hd/brickway-1.webp", "Midtown Evening Rain (1280×720)"],
        ["assets/previews/hd/brickway-2.webp", "BW19 Boost · 257 km/h"],
        ["assets/previews/hd/brickway-3.webp", "Midtown Night Rain"],
        ["assets/previews/hd/brickway-4.webp", "Azure Bay Evening Cockpit"],
        ["assets/previews/hd/brickway-5.webp", "Airport Evening Runway"],
        ["assets/previews/hd/brickway-6.webp", "Sunset Jetski & Ocean"]
      ]
    },
    tiggerkatv: {
      video: "assets/clips/tiggerkatv-reel.mp4",
      poster: "assets/previews/hd/tiggerkatv-1.webp",
      images: [
        ["assets/previews/hd/tiggerkatv-1.webp", "Home · CREAM Theme (1080p)"],
        ["assets/previews/hd/tiggerkatv-2.webp", "Home · DARK Theme (1080p)"],
        ["assets/previews/hd/tiggerkatv-3.webp", "Frosted Bokeh Scroll Blur"],
        ["assets/previews/hd/tiggerkatv-4.webp", "Control Center · Appearance"],
        ["assets/previews/hd/tiggerkatv-5.webp", "In-App Wi-Fi Password Manager"],
        ["assets/previews/hd/tiggerkatv-6.webp", "R36S-Style Boot Splash"]
      ]
    },
    r36s: {
      video: "assets/clips/r36s-reel.mp4",
      poster: "assets/previews/hd/r36s-1.webp",
      images: [
        ["assets/previews/hd/r36s-1.webp", "PixelPop Home"],
        ["assets/previews/hd/r36s-2.webp", "Favorites · Tigger Theme"],
        ["assets/previews/hd/r36s-3.webp", "Pine Forest Home"],
        ["assets/previews/hd/r36s-4.webp", "Nokia CRT Boot Screen"]
      ]
    },
    "kela-os": {
      images: [
        ["assets/previews/hd/kela-1.webp", "Nokia 2660 Flip Dual-Display UI"]
      ]
    },
    "reel-lens": {
      images: [
        ["assets/previews/hd/reel-lens-1.webp", "Analyzed Contact Frames + Palette Barcode"],
        ["assets/previews/hd/reel-lens-2.webp", "Source Video Thumbnail Analysis"]
      ]
    },
    aharvana: {
      images: [
        ["assets/previews/hd/aharvana-1.webp", "AHARVANA Brand Card"],
        ["assets/previews/hd/aharvana-2.webp", "Whole-Foods Pantry Assortment"]
      ]
    },
    jeedex: {
      images: [
        ["assets/previews/hd/jeedex-1.webp", "Mobile Today & Focus Mode PWA"]
      ]
    },
    "ryanka-os": {
      images: [
        ["assets/previews/hd/ryanka-1.webp", "ryanka-os Framebuffer Boot Splash"]
      ]
    },
    "kennel-win95": {
      images: [
        ["assets/previews/hd/win95-1.webp", "Custom Win95 Pixel Icon Pack"]
      ]
    }
  };

  const renderLightbox = () => {
    if (!lb || !lbImg || !lbItems.length) return;
    const [src, cap] = lbItems[lbIdx];
    lbImg.src = src;
    lbImg.alt = cap;
    if (lbCap) lbCap.textContent = `${cap}  ·  ${lbIdx + 1} / ${lbItems.length}`;
    if (lbPrev) lbPrev.hidden = lbItems.length < 2;
    if (lbNext) lbNext.hidden = lbItems.length < 2;
  };
  const openLightbox = (items, idx) => {
    lbItems = items;
    lbIdx = idx;
    renderLightbox();
    lb?.classList.add("open");
    lb?.setAttribute("aria-hidden", "false");
  };
  const closeLightbox = () => {
    lb?.classList.remove("open");
    lb?.setAttribute("aria-hidden", "true");
  };
  lbClose?.addEventListener("click", closeLightbox);
  lb?.addEventListener("click", e => { if (e.target === lb) closeLightbox(); });
  lbPrev?.addEventListener("click", () => { lbIdx = (lbIdx - 1 + lbItems.length) % lbItems.length; renderLightbox(); });
  lbNext?.addEventListener("click", () => { lbIdx = (lbIdx + 1) % lbItems.length; renderLightbox(); });
  document.addEventListener("keydown", e => {
    if (!lb?.classList.contains("open")) return;
    if (e.key === "Escape") closeLightbox();
    else if (e.key === "ArrowLeft" && lbItems.length > 1) { lbIdx = (lbIdx - 1 + lbItems.length) % lbItems.length; renderLightbox(); }
    else if (e.key === "ArrowRight" && lbItems.length > 1) { lbIdx = (lbIdx + 1) % lbItems.length; renderLightbox(); }
  });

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

    // Populate sharp HD gallery ONLY inside popup modal
    const media = MODAL_MEDIA[id];
    if (pmGalleryWrap && pmGallery && pmVideoWrap && media) {
      pmGalleryWrap.hidden = false;
      if (media.video) {
        pmVideoWrap.hidden = false;
        pmVideoWrap.innerHTML = `<video autoplay loop muted playsinline preload="metadata" poster="${media.poster || ""}"><source src="${media.video}" type="video/mp4" /></video>`;
      } else {
        pmVideoWrap.hidden = true;
        pmVideoWrap.innerHTML = "";
      }
      const imgs = media.images || [];
      pmGallery.innerHTML = imgs.map(([src, cap], i) =>
        `<button type="button" class="pm-thumb" data-lb-idx="${i}" aria-label="View ${cap} fullscreen"><img src="${src}" alt="${cap}" loading="lazy" /><span>${cap}</span></button>`
      ).join("");
      pmGallery.querySelectorAll(".pm-thumb").forEach(btn => {
        btn.addEventListener("click", () => openLightbox(imgs, Number(btn.dataset.lbIdx)));
      });
    } else if (pmGalleryWrap) {
      pmGalleryWrap.hidden = true;
      if (pmVideoWrap) { pmVideoWrap.innerHTML = ""; pmVideoWrap.hidden = true; }
      if (pmGallery) pmGallery.innerHTML = "";
    }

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
    if (lb?.classList.contains("open")) { closeLightbox(); return; }
    if (pmVideoWrap) { pmVideoWrap.innerHTML = ""; pmVideoWrap.hidden = true; }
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
      hint.textContent = MODAL_MEDIA[card.dataset.project] ? "Photos & Details ↗" : "Details ↗";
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

  // Lab cards & Stack matrix cards open their matching deep-dive modal too
  document.querySelectorAll(".lab-card[data-project], .mx-card[data-project]").forEach(card => {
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
  const storyRunway = document.getElementById("journey");
  const storySticky = storyRunway ? storyRunway.querySelector(".story-sticky") : null;
  const storyFrame = document.getElementById("storyFrame");
  const sfInner = document.getElementById("sfInner");
  const sfSeedStart = document.getElementById("sfSeedStart");
  const sfSeedEnd = document.getElementById("sfSeedEnd");
  const sfOverview = document.getElementById("sfOverview");
  const sfOvHead = sfOverview ? sfOverview.querySelector(".sf-ov-head") : null;
  const sfOvRail = sfOverview ? sfOverview.querySelector(".sf-ov-rail") : null;
  const sfOvRows = sfOverview ? Array.from(sfOverview.querySelectorAll(".sf-ov-row")) : [];
  const sfOvTag = document.getElementById("sfOvTag");
  const sfSlides = storyRunway ? Array.from(storyRunway.querySelectorAll(".sf-slide")) : [];
  const storyActive = () => Boolean(storyRunway && storyFrame && sfSlides.length && window.innerHeight > 440);
  const sfTabs = storyRunway ? Array.from(storyRunway.querySelectorAll(".sf-dot, .sf-tab")) : [];
  const sfBarFill = document.getElementById("sfBarFill");
  const sfIdx = document.getElementById("sfIdx");
  const navLinks = Array.from(document.querySelectorAll(".nav a[href^='#']"));
  const navSections = navLinks.map(a => document.querySelector(a.getAttribute("href"))).filter(Boolean);
  const marqueeTrack = document.querySelector(".marquee-track");
  const marqueeBand = document.querySelector(".marquee-band");

  // Live-measured FLIP geometry of Row 1 (GRADES 2-4) & Row 5 (NOW) relative to .story-sticky
  let ovBoxStart = null;
  let ovBoxEnd = null;
  let stickyW = 1280;
  let stickyH = 760;
  const measureStoryBoxes = () => {
    if (!storySticky || !sfOvRows.length || !sfOverview) return;
    // Temporarily reset transform on overview/rows for exact resting rects
    const prevOvTf = sfOverview.style.transform;
    const prevRowTfs = sfOvRows.map(r => r.style.transform);
    sfOverview.style.transform = "none";
    sfOvRows.forEach(r => { r.style.transform = "none"; });
    const sr = storySticky.getBoundingClientRect();
    const r0 = sfOvRows[0].getBoundingClientRect();
    const r4 = sfOvRows[sfOvRows.length - 1].getBoundingClientRect();
    stickyW = Math.max(1, sr.width);
    stickyH = Math.max(1, sr.height);
    ovBoxStart = { l: r0.left - sr.left, t: r0.top - sr.top, w: r0.width, h: r0.height };
    ovBoxEnd   = { l: r4.left - sr.left, t: r4.top - sr.top, w: r4.width, h: r4.height };
    sfOverview.style.transform = prevOvTf;
    sfOvRows.forEach((r, i) => { r.style.transform = prevRowTfs[i]; });
  };
  measureStoryBoxes();
  window.addEventListener("resize", () => { measureStoryBoxes(); applyStoryFrame(storySmoothP); }, { passive: true });
  document.fonts?.ready?.then(() => { measureStoryBoxes(); applyStoryFrame(storySmoothP); });

  // Clickable dots AND overview timeline rows jump smoothly inside the runway
  const jumpToChapter = i => {
    if (!storyRunway || !sfSlides.length) return;
    const vh = window.innerHeight;
    const scrollable = Math.max(1, storyRunway.offsetHeight - vh);
    const p = 0.16 + ((i + 0.45) / sfSlides.length) * 0.68;
    const targetY = storyRunway.offsetTop + p * scrollable;
    window.scrollTo({ top: targetY, behavior: reduced ? "auto" : "smooth" });
  };
  sfTabs.forEach((tab, i) => tab.addEventListener("click", () => jumpToChapter(i)));
  sfOvRows.forEach((row, i) => row.addEventListener("click", () => jumpToChapter(i)));

  // Smooth inertia state for the TRUE FLIP Card → Full-Page Story → Reverse FLIP to NOW engine
  const smoothstep = (e0, e1, x) => {
    const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
    return t * t * (3 - 2 * t);
  };
  const lerp = (a, b, t) => a + (b - a) * t;
  let storyTargetP = 0;
  let storySmoothP = 0;
  let storyActiveIdx = -1;
  let storyRafRunning = false;
  let storyPrevT = performance.now();

  const applyStoryFrame = p => {
    if (!storyRunway || !storyFrame || !sfSlides.length) return;
    if (!ovBoxStart || !ovBoxEnd) measureStoryBoxes();
    const sBox = ovBoxStart || { l: 100, t: 200, w: stickyW - 200, h: 72 };
    const eBox = ovBoxEnd   || { l: 100, t: stickyH - 200, w: stickyW - 200, h: 72 };

    const zIn  = smoothstep(0.005, 0.16, p);     // 0 = exact Row 1 rect, 1 = full viewport
    const zOut = smoothstep(0.84, 0.995, p);     // 0 = full viewport, 1 = exact Row 5 (NOW) rect
    const isEntering = p <= 0.5;
    const morphed = zIn * (1 - zOut);            // 0 at ends, 1 during chapters 1..5
    const showCard = p > 0.004 && p < 0.996;

    // 1) Animate sibling timeline rows parting away smoothly while the morphing card IS Row 1 (or Row 5)
    if (sfOverview) {
      const ovActive = morphed < 0.985;
      sfOverview.style.visibility = ovActive ? "visible" : "hidden";
      sfOverview.style.pointerEvents = (morphed < 0.25) ? "auto" : "none";
      sfOverview.style.setProperty("--ov-op", "1");
      sfOverview.style.setProperty("--ov-scale", "1");
      sfOverview.style.setProperty("--ov-blur", "0px");

      const railFade = 1 - Math.min(1, morphed * 1.9);
      if (sfOvHead) {
        sfOvHead.style.opacity = railFade.toFixed(3);
        sfOvHead.style.transform = `translate3d(0, ${(-38 * morphed).toFixed(1)}px, 0)`;
      }
      if (sfOvRail) {
        sfOvRail.style.opacity = railFade.toFixed(3);
      }
      if (sfOvTag) sfOvTag.textContent = "CURIOSITY → SYSTEMS";
      sfOverview.style.setProperty("--ov-rail", (zOut > 0.02 ? 1 : 0.18).toFixed(3));

      sfOvRows.forEach((row, i) => {
        row.classList.toggle("is-filled", p > 0.84 || i === 0);
        row.classList.toggle("is-hl", (isEntering && i === 0) || (!isEntering && i === sfSlides.length - 1));
        const isHeroRow = (isEntering && i === 0) || (!isEntering && i === sfSlides.length - 1);
        if (isHeroRow && showCard) {
          // Real row hands off invisibly to the morphing card right at its exact coordinates
          row.style.opacity = "0";
          row.style.transform = "none";
        } else {
          // Sibling rows slide smoothly away downward (on enter) or upward (on exit) and blur softly
          const dir = isEntering ? 1 : -1;
          const dist = isEntering ? (i * 22 + 34) : ((sfSlides.length - 1 - i) * 22 + 34);
          row.style.opacity = Math.max(0, 1 - morphed * 3.4).toFixed(3);
          row.style.transform = `translate3d(0, ${(dir * dist * morphed).toFixed(1)}px, 0) scale(${(1 - morphed * 0.045).toFixed(4)})`;
        }
      });
    }

    // 2) TRUE FLIP Morph: grow that EXACT card box from (l, t, w, h) → (0, 0, stickyW, stickyH) → Row 5 (l, t, w, h)
    const src = isEntering ? sBox : eBox;
    const l   = lerp(src.l, 0, morphed);
    const t   = lerp(src.t, 0, morphed);
    const w   = lerp(src.w, stickyW, morphed);
    const h   = lerp(src.h, stickyH, morphed);
    const rad = lerp(6, 0, morphed);
    const bl  = lerp(4, 6, morphed);
    const bop = (1 - morphed) * 0.95;
    const bell = Math.sin(morphed * Math.PI); // peaks mid-flight for rich floating lift shadow!
    const shY = (1 - morphed) * 4 + bell * 26;
    const shB = (1 - morphed) * 14 + bell * 62;
    const shOp = (1 - morphed) * 0.075 + bell * 0.22;

    storyFrame.style.visibility = showCard ? "visible" : "hidden";
    storyFrame.style.setProperty("--sf-op", showCard ? "1" : "0");
    storyFrame.style.setProperty("--sf-l", `${l.toFixed(1)}px`);
    storyFrame.style.setProperty("--sf-t", `${t.toFixed(1)}px`);
    storyFrame.style.setProperty("--sf-w", `${w.toFixed(1)}px`);
    storyFrame.style.setProperty("--sf-h", `${h.toFixed(1)}px`);
    storyFrame.style.setProperty("--sf-rad", `${rad.toFixed(2)}px`);
    storyFrame.style.setProperty("--sf-bl", `${bl.toFixed(2)}px`);
    storyFrame.style.setProperty("--sf-bop", bop.toFixed(3));
    storyFrame.style.setProperty("--sf-shy", `${shY.toFixed(1)}px`);
    storyFrame.style.setProperty("--sf-shb", `${shB.toFixed(1)}px`);
    storyFrame.style.setProperty("--sf-shop", shOp.toFixed(3));
    storyFrame.classList.toggle("is-ghost", morphed < 0.35);

    // Non-overlapping handoff: row seed exits cleanly (0→0.20), THEN real chapter title/art GROWS proportionally (0.18→1.0)!
    const seedFade = Math.max(0, 1 - smoothstep(0.02, 0.22, morphed));
    if (sfSeedStart) {
      sfSeedStart.style.opacity = isEntering ? seedFade.toFixed(3) : "0";
      sfSeedStart.style.transform = `scale(${lerp(1, 1.06, 1 - seedFade).toFixed(4)})`;
    }
    if (sfSeedEnd) {
      sfSeedEnd.style.opacity = !isEntering ? seedFade.toFixed(3) : "0";
      sfSeedEnd.style.transform = `scale(${lerp(1, 1.06, 1 - seedFade).toFixed(4)})`;
    }
    if (sfInner) {
      const inOp = smoothstep(0.20, 0.62, morphed);
      const inSc = lerp(0.50, 1.0, smoothstep(0.14, 1.0, morphed));
      sfInner.style.setProperty("--sf-fw", `${stickyW.toFixed(1)}px`);
      sfInner.style.setProperty("--sf-fh", `${stickyH.toFixed(1)}px`);
      sfInner.style.setProperty("--in-op", inOp.toFixed(3));
      sfInner.style.setProperty("--in-sc", inSc.toFixed(4));
      sfInner.style.setProperty("--rail-op", smoothstep(0.76, 0.98, morphed).toFixed(3));
    }

    // 3) Smooth 5-chapter progression inside 0.16 → 0.84
    const chapP = Math.max(0, Math.min(1, (p - 0.16) / 0.68));
    const chapF = chapP * sfSlides.length;
    const active = Math.min(sfSlides.length - 1, Math.floor(chapF * 0.9999));
    const local = chapF - active;

    if (sfBarFill) sfBarFill.style.transform = `scaleX(${Math.max(0.03, chapP).toFixed(4)})`;
    if (sfIdx) sfIdx.textContent = String(active + 1).padStart(2, "0");

    const activeSlide = sfSlides[active];
    if (activeSlide) {
      const floatY = (0.5 - local) * 18;
      const orbY = (0.5 - local) * 28;
      activeSlide.style.setProperty("--sf-float", `${floatY.toFixed(1)}px`);
      activeSlide.style.setProperty("--sf-orb", `${orbY.toFixed(1)}px`);
    }

    if (active !== storyActiveIdx) {
      storyActiveIdx = active;
      sfSlides.forEach((sl, i) => {
        sl.classList.toggle("is-active", i === active);
        sl.classList.toggle("is-past", i < active);
        sl.classList.toggle("is-next", i > active);
      });
      sfTabs.forEach((tb, i) => tb.classList.toggle("is-active", i === active));
    }
  };

  const storyTick = now => {
    const dt = Math.min(0.05, Math.max(0.001, (now - storyPrevT) * 0.001));
    storyPrevT = now;
    const k = 1 - Math.exp(-dt * 11.5);
    storySmoothP += (storyTargetP - storySmoothP) * k;
    applyStoryFrame(storySmoothP);
    if (Math.abs(storyTargetP - storySmoothP) > 0.0004) {
      requestAnimationFrame(storyTick);
    } else {
      storySmoothP = storyTargetP;
      applyStoryFrame(storySmoothP);
      storyRafRunning = false;
    }
  };
  const wakeStory = () => {
    if (!storyRafRunning) {
      storyRafRunning = true;
      storyPrevT = performance.now();
      requestAnimationFrame(storyTick);
    }
  };

  // Only throttle ultra-low-end devices (<=2 GB RAM or <=2 cores); keep smooth GPU scroll FX on modern phones!
  const mem = navigator.deviceMemory || 8;
  const cores = navigator.hardwareConcurrency || 8;
  const isLite = mem <= 2 || cores <= 2;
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

    // 2.5) Always run signature "03 // How It Started" FLIP zoom scroll story regardless of OS reduced-motion flag
    if (storyActive()) {
      const r = storyRunway.getBoundingClientRect();
      const scrollable = Math.max(1, storyRunway.offsetHeight - vh);
      storyTargetP = Math.max(0, Math.min(1, -r.top / scrollable));
      wakeStory();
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

/* === Live GitHub Auto-Sync (updates automatically on every git push to @Ryan-Khan) === */
(function initLiveGitHubSync() {
  const listEl = document.getElementById("live-gh-list");
  const statusEl = document.getElementById("live-gh-status");
  if (!listEl || !statusEl) return;

  function fmtAgo(iso) {
    const mins = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
    if (mins < 60) return mins + "m ago";
    const hrs = Math.round(mins / 60);
    if (hrs < 48) return hrs + "h ago";
    return Math.round(hrs / 24) + "d ago";
  }

  fetch("https://api.github.com/users/Ryan-Khan/repos?sort=pushed&per_page=6")
    .then(r => {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    })
    .then(repos => {
      const own = repos.filter(r => !r.fork).slice(0, 6);
      statusEl.textContent = "UPDATED " + new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      listEl.innerHTML = own.map(r => `
        <a href="${r.html_url}" target="_blank" rel="noopener"
           style="display:flex;flex-direction:column;gap:4px;padding:10px 12px;border:1px solid rgba(26,30,29,0.22);border-radius:8px;text-decoration:none;color:inherit;background:rgba(255,255,255,0.45);">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <strong style="font-family:'Monocraft',monospace;font-size:0.78rem;">${r.name}</strong>
            <span style="font-family:'Monocraft',monospace;font-size:0.66rem;opacity:0.68;">${fmtAgo(r.pushed_at)}</span>
          </div>
          <span style="font-size:0.74rem;opacity:0.8;line-height:1.35;">${(r.description || "Latest push on GitHub").slice(0, 82)}</span>
        </a>
      `).join("");
    })
    .catch(() => {
      statusEl.textContent = "LIVE FEED OFFLINE";
    });

  // Also pull latest commit message for TiggerKaTV card badge!
  fetch("https://api.github.com/repos/Ryan-Khan/TiggerKaTV/commits?per_page=1")
    .then(r => r.ok ? r.json() : null)
    .then(data => {
      if (!Array.isArray(data) || !data[0]) return;
      const msg = (data[0].commit && data[0].commit.message || "").split("\n")[0];
      const badge = document.getElementById("tiggerkatv-badge");
      const m = msg.match(/v\d+\.\d+/i);
      if (badge && m) badge.textContent = m[0];
    })
    .catch(() => {});
})();

/* === Live Playable Trials & Looping Clip Stage === */
(function initLiveStage() {
  const stage = document.getElementById("liveStage");
  if (!stage) return;

  const DEMOS = {
    brickway: {
      name: "BRICKWAY · 3D Open-World Game",
      sub: "Looping reel of 8 real gameplay builds — click Launch to play the live browser trial right inside this frame.",
      status: "REEL ACTIVE • 8 REAL GAMEPLAY SHOTS",
      video: "assets/clips/brickway-reel.mp4",
      poster: "assets/previews/brickway-poster.webp",
      iframe: "https://brickway.embarko.app/",
      external: "https://brickway.embarko.app/",
      cta: "Launch Live Trial ▶",
      extLabel: "Fullscreen ↗"
    },
    tiggerkatv: {
      name: "TIGGER का टीवी · Fire TV Stick 4K OS",
      sub: "Real device captures from Fire OS 6.7.1.1: boot splash, CREAM & DARK themes, frosted scroll blur, Wi-Fi password & Bluetooth UI.",
      status: "DEVICE REEL • 7 REAL FIRE TV CAPTURES",
      video: "assets/clips/tiggerkatv-reel.mp4",
      poster: "assets/previews/tiggerkatv-poster.webp",
      iframe: null,
      external: "https://github.com/Ryan-Khan/TiggerKaTV",
      cta: null,
      extLabel: "View Repo & Gallery ↗"
    },
    r36s: {
      name: "R36S (ry@nOS 4.1) · Handheld Launcher",
      sub: "640×480 C++17 + SDL3 handheld UI reel: Nokia CRT boot splash, Pine, PixelPop, GameBoy themes & Favorites.",
      status: "UI REEL • 6 REAL R36S CAPTURES",
      video: "assets/clips/r36s-reel.mp4",
      poster: "assets/previews/r36s-poster.webp",
      iframe: null,
      external: "https://github.com/Ryan-Khan/R36S",
      cta: null,
      extLabel: "View Repo ↗"
    },
    aharvana: {
      name: "AHARVANA · Live Bilingual Storefront",
      sub: "First real client build — EN ↔ தமிழ் storefront tuned on real phones. Click Launch to open the live site inline.",
      status: "LIVE SITE READY • CLICK TO LOAD INLINE",
      video: null,
      poster: "assets/previews/aharvana.webp",
      iframe: "https://ryan-khan.github.io/aharvana-website/",
      external: "https://ryan-khan.github.io/aharvana-website/",
      cta: "Open Live Preview ▶",
      extLabel: "Fullscreen ↗"
    },
    jeedex: {
      name: "JEEdex · Live Study PWA",
      sub: "Mobile-first study tracker & Web Worker focus timers. Click Launch to try the live Vercel app inline.",
      status: "LIVE PWA READY • CLICK TO LOAD INLINE",
      video: null,
      poster: "assets/previews/jeedex.webp",
      iframe: "https://jeedex.vercel.app",
      external: "https://jeedex.vercel.app",
      cta: "Launch Live App ▶",
      extLabel: "Fullscreen ↗"
    }
  };

  const tabs = stage.querySelectorAll(".live-tab[data-live]");
  const videoEl = document.getElementById("liveVideo");
  const posterEl = document.getElementById("livePoster");
  const frameHost = document.getElementById("liveFrameHost");
  const overlayEl = document.getElementById("liveOverlay");
  const nameEl = document.getElementById("liveName");
  const subEl = document.getElementById("liveSub");
  const launchBtn = document.getElementById("liveLaunchBtn");
  const extEl = document.getElementById("liveExternal");
  const statusEl = document.getElementById("liveStatus");
  const resetBtn = document.getElementById("liveResetBtn");

  let activeKey = "brickway";

  function clearIframe() {
    if (frameHost) {
      frameHost.innerHTML = "";
      frameHost.hidden = true;
    }
    if (overlayEl) overlayEl.classList.remove("is-hidden");
    if (resetBtn) resetBtn.hidden = true;
  }

  function showDemo(key) {
    const d = DEMOS[key];
    if (!d) return;
    activeKey = key;
    clearIframe();

    tabs.forEach(t => t.classList.toggle("is-active", t.dataset.live === key));
    if (nameEl) nameEl.textContent = d.name;
    if (subEl) subEl.textContent = d.sub;
    if (statusEl) statusEl.textContent = d.status;
    if (extEl) {
      extEl.href = d.external;
      extEl.textContent = d.extLabel;
    }
    if (launchBtn) {
      if (d.iframe) {
        launchBtn.hidden = false;
        launchBtn.textContent = d.cta || "Launch Live ▶";
      } else {
        launchBtn.hidden = true;
      }
    }

    if (d.video && videoEl) {
      posterEl?.classList.remove("is-on");
      videoEl.poster = d.poster;
      const src = videoEl.querySelector("source");
      if (src && src.getAttribute("src") !== d.video) {
        src.setAttribute("src", d.video);
        videoEl.load();
      }
      videoEl.classList.add("is-on");
      videoEl.play().catch(() => {});
    } else if (posterEl) {
      videoEl?.pause();
      videoEl?.classList.remove("is-on");
      posterEl.src = d.poster;
      posterEl.classList.add("is-on");
    }
  }

  tabs.forEach(btn => {
    btn.addEventListener("click", () => showDemo(btn.dataset.live));
  });

  launchBtn?.addEventListener("click", () => {
    const d = DEMOS[activeKey];
    if (!d || !d.iframe || !frameHost) return;
    videoEl?.pause();
    const ifr = document.createElement("iframe");
    ifr.src = d.iframe;
    ifr.title = d.name;
    ifr.loading = "eager";
    ifr.allow = "fullscreen; autoplay; gamepad; clipboard-write";
    ifr.referrerPolicy = "no-referrer-when-downgrade";
    frameHost.innerHTML = "";
    frameHost.appendChild(ifr);
    frameHost.hidden = false;
    overlayEl?.classList.add("is-hidden");
    if (resetBtn) resetBtn.hidden = false;
    if (statusEl) statusEl.textContent = "LIVE EMBED RUNNING • " + d.name.toUpperCase();
  });

  resetBtn?.addEventListener("click", () => showDemo(activeKey));
})();
