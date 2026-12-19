/* The Workshop: runs the demos, the filter, and copy-code. Needs kit.js and demos.js first. */
(() => {
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const demos = window.LAB_DEMOS || {};

  const replay = (stage) => {
    if (stage._run) return stage._run();
    stage.classList.remove("go");
    void stage.offsetWidth;
    stage.classList.add("go");
  };

  const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    seen.unobserve(e.target);
    setTimeout(() => replay(e.target), 250);
  }), { threshold: 0.6 });

  $$(".stage").forEach((stage) => {
    const mode = stage.dataset.mode, btn = stage.parentElement.querySelector(".replay");
    try { if (demos[stage.dataset.id]) demos[stage.dataset.id](stage); } catch (err) { console.error("demo " + stage.dataset.id, err); }
    if (mode === "play") {
      seen.observe(stage);
      if (btn) btn.addEventListener("click", () => replay(stage));
      stage.addEventListener("click", (e) => { if (!e.target.closest("button, a, input")) replay(stage); });
    }
    if (mode === "toggle") {
      const flip = () => stage.classList.toggle("go");
      if (btn) btn.addEventListener("click", flip);
      stage.addEventListener("click", flip);
    }
  });

  /* demo links stay on the page */
  $$('.stage a[href="#motion"]').forEach((a) => a.addEventListener("click", (e) => e.preventDefault()));

  /* filter by product */
  const chips = $$(".chip"), cards = $$(".card");
  chips.forEach((chip) => chip.addEventListener("click", () => {
    const f = chip.dataset.filter;
    const change = () => {
      chips.forEach((c) => c.setAttribute("aria-pressed", c === chip));
      cards.forEach((card) => (card.hidden = f !== "all" && card.dataset.src !== f));
    };
    if (document.startViewTransition && !window.Om.reduce) document.startViewTransition(change); else change();
  }));

  /* copy the code */
  $$(".copy").forEach((btn) => btn.addEventListener("click", () => {
    const text = btn.parentElement.querySelector("code").textContent;
    const done = (label) => { btn.textContent = label; setTimeout(() => (btn.textContent = "Copy code"), 1500); };
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(() => done("Copied"), () => done("Select and copy"));
  }));

  /* a tile opens into the middle of the screen: same tile, same running demo, now with its details */
  const pop = document.getElementById("pop"), popCard = document.getElementById("popCard"), popBench = document.getElementById("popBench"), popInfo = document.getElementById("popInfo");
  let openCard = null, busy = false, lastFocus = null;
  const openPop = (card, quiet) => {
    if (openCard || busy) return;
    busy = true; openCard = card; lastFocus = document.activeElement;
    const bench = card.querySelector(".bench"), deep = card.querySelector(".deep");
    const change = () => {
      popCard.style.setProperty("--c", card.style.getPropertyValue("--c"));
      popBench.append(bench); popInfo.append(deep); deep.hidden = false;
      pop.hidden = false; pop.scrollTop = 0; document.documentElement.style.overflow = "hidden";
    };
    (quiet ? Promise.resolve(change()) : window.Om.morph([[card, popCard]], change)).then(() => {
      busy = false; popCard.focus({ preventScroll: true });
      const stage = bench.querySelector(".stage");
      if (stage.dataset.mode === "play") replay(stage);
    });
    history.replaceState(null, "", "#" + card.id);
  };
  const closePop = () => {
    const card = openCard;
    if (!card || busy) return;
    busy = true;
    const bench = popBench.firstElementChild, deep = popInfo.firstElementChild;
    const change = () => {
      deep.hidden = true; card.insertBefore(bench, card.firstElementChild); card.append(deep);
      pop.hidden = true; document.documentElement.style.overflow = "";
    };
    window.Om.morph([[popCard, card]], change).then(() => { busy = false; openCard = null; if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }); });
    history.replaceState(null, "", location.pathname + location.search);
  };
  cards.forEach((card) => card.querySelector(".open").addEventListener("click", () => openPop(card)));
  document.getElementById("popX").addEventListener("click", closePop);
  pop.addEventListener("click", (e) => { if (e.target === pop) closePop(); });
  addEventListener("keydown", (e) => {
    if (!openCard) return;
    if (e.key === "Escape") { e.preventDefault(); closePop(); }
    if (e.key === "Tab") {
      const f = $$('button, a[href], input, summary, [tabindex="0"]', popCard).filter((el) => el.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1], at = document.activeElement;
      if (e.shiftKey && (at === first || at === popCard)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && at === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* open a tile linked by its id, e.g. /lab/#m-flight */
  if (location.hash.startsWith("#m-")) {
    const card = document.getElementById(location.hash.slice(1));
    if (card && card.classList.contains("card")) { card.scrollIntoView({ block: "center" }); openPop(card, true); }
  }
})();
