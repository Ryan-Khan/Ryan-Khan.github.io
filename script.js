(() => {
  // 1) Smooth scroll reveals (GPU transform + opacity only)
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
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

  // 2) Filter buttons (All / Games & Web / Hardware & OS / DSP & Tools)
  const pills = document.querySelectorAll(".pill[data-filter]");
  const cards = document.querySelectorAll(".card[data-cat]");
  pills.forEach(btn => {
    btn.addEventListener("click", () => {
      const f = btn.dataset.filter;
      pills.forEach(p => p.classList.toggle("active", p === btn));
      cards.forEach(c => {
        const show = f === "all" || c.dataset.cat === f;
        c.classList.toggle("is-hidden", !show);
      });
    });
  });

  // 3) Copy email helper with crisp toast
  const toast = document.getElementById("toast");
  let toastTimer = null;
  const showToast = msg => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
  };
  document.getElementById("copyEmailBtn")?.addEventListener("click", async () => {
    const email = "ryanromiet@gmail.com";
    try {
      await navigator.clipboard.writeText(email);
      showToast("COPIED: " + email);
    } catch {
      showToast(email);
    }
  });
})();
