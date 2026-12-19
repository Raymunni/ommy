/* Ommy motion kit. Pair with kit.css. Opt in with data-om="name name".
   window.Om = { play(el), morph(pairs, change), init(root), reduce, fine } */
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (!reduce) document.documentElement.classList.add("om-js");
  const all = (root, name) => [...root.querySelectorAll(`[data-om~="${name}"]`)];
  const fresh = (el, key) => (el.dataset[key] ? false : (el.dataset[key] = "1"));

  /* play: (re)start any class-driven effect */
  const play = (el) => {
    if (!el) return;
    el.classList.remove("is-on");
    void el.offsetWidth;
    el.classList.add("is-on");
    if (el._omRun) el._omRun();
  };

  /* morph: shared element move. pairs = [[fromEl, toEl], ...] (max two), change() swaps the DOM. */
  const morph = (pairs, change) => {
    const names = ["om-a", "om-b"];
    const live = pairs.filter(([a, b]) => a && b).slice(0, 2);
    if (!document.startViewTransition || reduce) { change(); live.forEach(([, b]) => { b.classList.add("om-pop"); b.addEventListener("animationend", () => b.classList.remove("om-pop"), { once: true }); }); return Promise.resolve(); }
    live.forEach(([a], i) => (a.style.viewTransitionName = names[i]));
    const t = document.startViewTransition(() => {
      live.forEach(([a, b], i) => { a.style.viewTransitionName = ""; b.style.viewTransitionName = names[i]; });
      change();
    });
    const clear = () => live.forEach(([, b]) => (b.style.viewTransitionName = ""));
    return t.finished.then(clear, clear);
  };

  const init = (root = document) => {
    /* rise: split into words */
    all(root, "rise").forEach((el) => {
      if (!fresh(el, "omRise")) return;
      const words = el.textContent.trim().split(/\s+/);
      el.setAttribute("aria-label", words.join(" "));
      el.innerHTML = words.map((w, i) => `<span class="om-w" aria-hidden="true"><span style="--i:${i}">${w}</span></span>`).join(" ");
    });

    /* stagger: number the children */
    all(root, "stagger").forEach((el) => [...el.children].forEach((c, i) => c.style.setProperty("--i", i)));

    /* spot */
    if (fine) all(root, "spot").forEach((el) => {
      if (!fresh(el, "omSpot")) return;
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${e.clientX - r.left}px`);
        el.style.setProperty("--my", `${e.clientY - r.top}px`);
      });
    });

    /* magnetic: pull is measured from where the button rests, so it never chases itself */
    if (fine && !reduce) all(root, "magnetic").forEach((el) => {
      if (!fresh(el, "omMag")) return;
      const inner = el.querySelector(":scope > span");
      const pull = +el.dataset.omPull || 0.3, far = +el.dataset.omMax || 1e4, lim = (v) => Math.max(-far, Math.min(far, v));
      let rest = null;
      const home = () => { el.classList.add("om-back"); el.style.transform = ""; if (inner) inner.style.transform = ""; rest = null; };
      el.addEventListener("pointerenter", () => {
        if (el.style.transform) return;
        const r = el.getBoundingClientRect();
        rest = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      });
      el.addEventListener("pointermove", (e) => {
        if (!rest) { const r = el.getBoundingClientRect(); rest = { x: r.left + r.width / 2, y: r.top + r.height / 2 }; if (el.style.transform) return; }
        const dx = e.clientX - rest.x, dy = e.clientY - rest.y;
        el.classList.remove("om-back");
        el.style.transform = `translate(${lim(dx * pull).toFixed(1)}px, ${lim(dy * pull).toFixed(1)}px)`;
        if (inner) inner.style.transform = `translate(${lim(dx * pull * 0.4).toFixed(1)}px, ${lim(dy * pull * 0.4).toFixed(1)}px)`;
      });
      ["pointerleave", "pointercancel", "blur"].forEach((ev) => el.addEventListener(ev, home));
      addEventListener("scroll", () => { if (el.style.transform) home(); }, { passive: true });
    });

    /* tilt */
    all(root, "tilt").forEach((el) => {
      if (!fresh(el, "omTilt")) return;
      if (!el.querySelector(":scope > .om-glare")) el.insertAdjacentHTML("beforeend", '<span class="om-glare" aria-hidden="true"></span>');
      if (!fine || reduce) return;
      const max = +el.dataset.omMax || 7;
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        el.classList.add("om-hot");
        el.style.transform = `perspective(900px) rotateX(${((0.5 - py) * 2 * max).toFixed(2)}deg) rotateY(${((px - 0.5) * 2 * max).toFixed(2)}deg) scale(1.02)`;
        el.style.setProperty("--gx", `${px * 100}%`);
        el.style.setProperty("--gy", `${py * 100}%`);
      });
      el.addEventListener("pointerleave", () => { el.classList.remove("om-hot"); el.style.transform = ""; });
    });

    /* scramble */
    const glyphs = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789";
    all(root, "scramble").forEach((el) => {
      if (!fresh(el, "omScr")) return;
      const text = el.dataset.omText || el.textContent;
      el.setAttribute("aria-label", text);
      let raf = 0;
      el._omRun = () => {
        if (reduce) return;
        cancelAnimationFrame(raf);
        const t0 = performance.now(), dur = +el.dataset.omMs || 900;
        const step = (now) => {
          const p = Math.min((now - t0) / dur, 1), done = Math.floor(p * text.length);
          let out = "";
          for (let i = 0; i < text.length; i++) out += i < done || text[i] === " " ? text[i] : glyphs[(Math.random() * glyphs.length) | 0];
          el.textContent = out;
          if (p < 1) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      };
      el.addEventListener("pointerenter", el._omRun);
    });

    /* pulse */
    all(root, "pulse").forEach((el) => {
      if (!fresh(el, "omPulse")) return;
      el.addEventListener("click", (e) => {
        if (reduce) return;
        const r = el.getBoundingClientRect(), ring = document.createElement("i");
        ring.className = "om-ring";
        ring.style.left = `${(e.clientX || r.left + r.width / 2) - r.left}px`;
        ring.style.top = `${(e.clientY || r.top + r.height / 2) - r.top}px`;
        el.appendChild(ring);
        ring.addEventListener("animationend", () => ring.remove());
      });
    });

    /* compare */
    all(root, "compare").forEach((el) => {
      if (!fresh(el, "omCmp")) return;
      const input = el.querySelector("input");
      if (!el.querySelector(".om-bar")) el.insertAdjacentHTML("beforeend", '<span class="om-bar" aria-hidden="true"></span>');
      const set = () => el.style.setProperty("--pos", input.value + "%");
      input.addEventListener("input", set);
      set();
    });

    /* deck: drag with a mouse, arrow keys, and an "om:slide" event with the current index */
    all(root, "deck").forEach((el) => {
      if (!fresh(el, "omDeck")) return;
      el.tabIndex = 0;
      let down = false, startX = 0, startL = 0, moved = 0, idx = 0;
      const go = (i) => { const n = el.children.length; i = Math.max(0, Math.min(n - 1, i)); el.scrollTo({ left: el.children[i].offsetLeft - el.offsetLeft, behavior: reduce ? "auto" : "smooth" }); };
      el._omGo = go;
      el.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") return; down = true; moved = 0; startX = e.clientX; startL = el.scrollLeft; el.classList.add("om-drag"); el.setPointerCapture(e.pointerId); });
      el.addEventListener("pointermove", (e) => { if (!down) return; moved = e.clientX - startX; el.scrollLeft = startL - moved; });
      const up = () => { if (!down) return; down = false; el.classList.remove("om-drag"); go(Math.abs(moved) > 40 ? idx + (moved < 0 ? 1 : -1) : idx); };
      el.addEventListener("pointerup", up);
      el.addEventListener("pointercancel", up);
      el.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") { e.preventDefault(); go(idx + 1); } if (e.key === "ArrowLeft") { e.preventDefault(); go(idx - 1); } });
      let tick = 0;
      el.addEventListener("scroll", () => {
        cancelAnimationFrame(tick);
        tick = requestAnimationFrame(() => {
          const i = Math.round(el.scrollLeft / el.clientWidth);
          if (i !== idx && !down) { idx = i; el.dispatchEvent(new CustomEvent("om:slide", { detail: i, bubbles: true })); }
          else if (down) idx = i;
        });
      }, { passive: true });
    });

    /* when in view: data-om-when="view" plays once on scroll */
    const once = new IntersectionObserver((entries) => {
      let n = 0;
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target._omTarget || e.target;
        el.style.setProperty("--om-d", `${Math.min(n++, 5) * 60}ms`);
        play(el);
        once.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.15 });
    [...root.querySelectorAll('[data-om~="reveal"], [data-om-when="view"]')].forEach((el) => {
      if (!fresh(el, "omSeen")) return;
      /* effects that clip themselves to nothing are watched through their parent */
      const watch = /\b(wipe)\b/.test(el.dataset.om || "") ? el.parentElement : el;
      watch._omTarget = el;
      once.observe(watch);
    });
  };

  window.Om = { play, morph, init, reduce, fine };
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", () => init()); else init();
})();
