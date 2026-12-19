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

  /* open a demo linked by its id, e.g. /lab/#m-flight */
  if (location.hash.startsWith("#m-")) {
    const card = document.getElementById(location.hash.slice(1));
    if (card) { const d = card.querySelector(".deep"); if (d) d.open = true; card.scrollIntoView({ block: "center" }); }
  }
})();
