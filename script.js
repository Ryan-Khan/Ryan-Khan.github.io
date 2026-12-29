(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePtr = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  // 1) Theme Switcher (Forest / Dark Terminal / Warm Paper)
  const root = document.documentElement;
  const themeBtns = document.querySelectorAll("[data-set-theme]");
  const applyTheme = name => {
    root.dataset.theme = name;
    themeBtns.forEach(b => b.classList.toggle("active", b.dataset.setTheme === name));
    try { localStorage.setItem("rk_theme", name); } catch {}
  };
  applyTheme(root.dataset.theme || "forest");
  themeBtns.forEach(b => b.addEventListener("click", () => {
    applyTheme(b.dataset.setTheme);
    showToast("THEME: " + b.dataset.setTheme.toUpperCase());
  }));

  // 2) Toast helper
  const toast = document.getElementById("toast");
  let toastTimer = null;
  const showToast = msg => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2000);
  };

  // 3) Copy email
  document.getElementById("copyEmailBtn")?.addEventListener("click", async () => {
    const email = "ryanromiet@gmail.com";
    try { await navigator.clipboard.writeText(email); showToast("COPIED: " + email); }
    catch { showToast(email); }
  });

  // 4) Project filter tabs
  const pills = document.querySelectorAll(".pill[data-filter]");
  const cards = document.querySelectorAll(".card[data-cat]");
  pills.forEach(btn => {
    btn.addEventListener("click", () => {
      const f = btn.dataset.filter;
      pills.forEach(p => p.classList.toggle("active", p === btn));
      cards.forEach(c => c.classList.toggle("is-hidden", f !== "all" && c.dataset.cat !== f));
    });
  });

  // 5) Smooth staggered scroll reveals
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

  // 6) KPI Count-Up Animation
  const kpiNums = document.querySelectorAll(".kpi-num[data-count]");
  if (!reduced && "IntersectionObserver" in window) {
    const cObs = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        const el = en.target;
        const target = Number(el.dataset.count) || 0;
        const dur = target < 20 ? 450 : 950;
        const start = performance.now();
        const step = now => {
          const p = Math.min(1, (now - start) / dur);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = String(Math.round(target * eased));
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
        cObs.unobserve(el);
      });
    }, { threshold: 0.4 });
    kpiNums.forEach(n => cObs.observe(n));
  }

  // 7) Scroll progress hairline + Back-to-top ring + Hero circuit parallax
  const scrollLine = document.getElementById("scrollLine");
  const scrollRing = document.getElementById("scrollRing");
  const toTopBtn = document.getElementById("toTopBtn");
  const heroCircuit = document.getElementById("heroCircuit");
  const RING_CIRC = 119.38;
  let scrollQueued = false;
  const syncScroll = () => {
    scrollQueued = false;
    const y = window.scrollY;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const p = Math.min(1, Math.max(0, y / max));
    if (scrollLine) scrollLine.style.transform = `scaleX(${p.toFixed(4)})`;
    if (scrollRing) scrollRing.style.strokeDashoffset = (RING_CIRC * (1 - p)).toFixed(2);
    if (toTopBtn) toTopBtn.classList.toggle("show", y > 320);
    if (heroCircuit && !reduced && y < 900) {
      heroCircuit.style.transform = `translate3d(0, ${(y * 0.14).toFixed(1)}px, 0)`;
    }
  };
  window.addEventListener("scroll", () => {
    if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(syncScroll); }
  }, { passive: true });
  syncScroll();
  toTopBtn?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" }));

  // 8) AHARVANA-style Custom Desktop Cursor (pure GPU translate3d + dt-independent spring!)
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

    // Subtle hero spotlight glow + magnetic 3D tilt on project cards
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

  // 9) Organic Touch Pointer + Expanding Ripple (Phones & Tablets)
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
