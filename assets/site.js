/* Ommy Base: the scroll camera, the dome menu, and the two sheets. Needs kit.js first. */
(() => {
  const { reduce, fine, play, morph } = window.Om;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (v, a, b) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  /* ---------- the camera ----------
     It makes one move: from the wide view of the base it pushes in as the first room opens. After that the rooms
     slide into each other and the picture behind them rests, so a new product never needs a new place in the picture.
     fx, fy: the point of the picture to push toward (0 to 1). zoom: times the size that fills the screen.
     [landscape, portrait] pairs. */
  const POSES = {
    wide: { fx: 0.5, fy: [0.4, 0.5], zoom: 1 }, /* on very wide screens the crop comes off the ground, so the sky keeps room for the title */
    in:   { fx: [0.5, 0.5], fy: [0.6, 0.5], zoom: [1.4, 1.28] },
  };
  const pick = (v, portrait) => (Array.isArray(v) ? v[portrait ? 1 : 0] : v);

  const stage = $("#stage"), cam = $("#cam"), veil = $("#veil");
  const secs = $$("main > section[data-pose]");
  const pins = secs.map((s) => $(".pin", s));
  const scenes = Object.fromEntries($$(".scene").map((el) => [el.dataset.s, el]));
  const sceneOf = secs.map((s) => scenes[s.dataset.scene] || null);
  const rail = $$(".rail a");
  const hero = $(".hero");
  let vw = 0, vh = 0, tallH = 0, camW = 0, camH = 0, portrait = false, tops = [], poses = [];
  /* how tall the screen gets once a phone's browser bar has slid away. The picture is sized to that, so it never comes up short mid-drag. */
  const tallProbe = document.createElement("i");
  tallProbe.style.cssText = "position:fixed;left:0;top:0;width:0;height:100vh;height:100lvh;visibility:hidden;pointer-events:none";
  document.body.append(tallProbe);

  const measure = () => {
    vw = innerWidth; vh = innerHeight; portrait = vw / vh <= 1; tallH = Math.max(vh, tallProbe.offsetHeight);
    camW = cam.offsetWidth; camH = cam.offsetHeight;
    tops = secs.map((s) => s.offsetTop);
    tours.forEach((t) => { t.room.style.setProperty("--h2h", t.h2.offsetHeight + "px"); if (t.small) fitSmall(t); });
    /* the picture always fills the screen; a pose is that size times its zoom */
    const cover = Math.max(vw / camW, tallH / camH);
    poses = secs.map((s) => {
      const p = POSES[reduce ? "wide" : s.dataset.pose] || POSES.wide;
      return { fx: pick(p.fx, portrait), fy: pick(p.fy, portrait), z: cover * pick(p.zoom, portrait) };
    });
  };

  /* ---------- feature tours ----------
     While an app's room holds the screen, the scroll steps through its screens: the opening line first, then a phone
     and one line per feature. Built from the same list the "look inside" sheet uses. */
  const tours = [];
  secs.forEach((s, j) => {
    const d = (window.OMMY_DEMOS || {})[s.id], room = $(".panel.room", s), pitch = room && $(".pitch", room);
    if (!s.classList.contains("tour") || !d || !pitch) return;
    const shots = d.screens.slice(0, 4);
    const lines = document.createElement("div"); lines.className = "lines";
    pitch.replaceWith(lines); pitch.classList.add("on"); lines.append(pitch);
    const show = document.createElement("div"); show.className = "show"; show.setAttribute("aria-hidden", "true");
    const ph = document.createElement("div"); ph.className = "show-ph" + (d.bare ? " bare" : "");
    ph.style.aspectRatio = d.bare ? `${d.w} / ${d.h}` : "9 / 19.5";
    const dots = document.createElement("div"); dots.className = "show-dots";
    const items = [[pitch, null, null]];
    shots.forEach((sc) => {
      const im = new Image(); im.alt = ""; im.decoding = "async"; im.loading = "lazy"; im.src = sc.src; ph.append(im);
      const p = document.createElement("p"); p.className = "line"; p.textContent = sc.cap; lines.append(p);
      const dot = document.createElement("i"); dots.append(dot);
      items.push([p, im, dot]);
    });
    show.append(ph, dots);
    lines.before(show);
    tours.push({ j, show, items, room, h2: $("h2", room), at: -1 });
  });
  /* On a phone the first screen waits as a small handset in the gap under the headline, and grows into the tour as you scroll. */
  const phoneQ = matchMedia("(max-width: 900px), (max-aspect-ratio: 1/1)");
  const fitSmall = (t) => {
    const H = t.show.offsetHeight, gap = H - Math.max(0, t.h2.offsetHeight - 6);
    t.room.style.setProperty("--s0", clamp(gap * 0.86 / Math.max(1, H), 0.3, 1).toFixed(3));
    t.show.classList.toggle("nogap", gap * 0.86 < 110);
  };
  const stepTours = () => {
    tours.forEach((t) => {
      const start = tops[t.j], end = (t.j + 1 < tops.length ? tops[t.j + 1] : start + vh * 2) - vh;
      const span = Math.max(1, end - start);
      const at = Math.min(t.items.length - 1, Math.floor(clamp((sNow - start) / span) * t.items.length));
      const small = phoneQ.matches && at === 0;
      if (small) {
        const g = reduce ? 0 : ease(clamp((sNow - start) / (span / t.items.length)));
        if (Math.abs(g - (t.g || 0)) > 0.002 || t.at !== 0) { t.g = g; t.room.style.setProperty("--g", g.toFixed(3)); }
      }
      if (at === t.at && small === t.small) return;
      t.at = at; t.small = small;
      t.show.classList.toggle("on", at > 0 || small);
      t.show.classList.toggle("small", small);
      t.room.classList.toggle("touring", at > 0);
      if (small) fitSmall(t);
      t.items.forEach(([line, im, dot], i) => {
        const cur = i === at || (small && i === 1);
        line.classList.toggle("on", i === at); if (im) im.classList.toggle("on", cur); if (dot) dot.classList.toggle("on", cur);
      });
    });
  };

  let sNow = scrollY, raf = 0, active = -1;

  const frame = () => {
    raf = 0;
    const target = scrollY;
    sNow = reduce ? target : sNow + (target - sNow) * 0.16;
    if (Math.abs(target - sNow) < 0.4) sNow = target;

    let k = 0;
    for (let i = 0; i < tops.length; i++) if (tops[i] <= sNow + 1) k = i;
    const travel = (i) => (i + 1 < tops.length ? clamp((sNow - (tops[i + 1] - vh)) / vh) : 0);
    const u = travel(k), e = ease(u);

    /* camera */
    const a = poses[k], b = poses[Math.min(k + 1, poses.length - 1)];
    const z = Math.exp(lerp(Math.log(a.z), Math.log(b.z), e));
    let tx = vw / 2 - lerp(a.fx, b.fx, e) * camW * z, ty = vh / 2 - lerp(a.fy, b.fy, e) * camH * z;
    /* keep the picture on screen. One rule for a picture bigger or smaller than the screen, so nothing jumps as it grows past it. */
    tx = clamp(tx, Math.min(0, vw - camW * z), Math.max(0, vw - camW * z));
    ty = clamp(ty, Math.min(0, tallH - camH * z), Math.max(0, tallH - camH * z));
    const dpr = devicePixelRatio || 1, snap = (v) => Math.round(v * dpr) / dpr;
    /* Nothing on the hero follows the cursor: the photo flickered when it crept, and floating tiles were not wanted. */
    cam.style.transform = `translate3d(${snap(tx)}px, ${snap(ty)}px, 0) scale(${z.toFixed(4)})`;

    /* Words fade with arrival and departure. The first room opens as the camera pushes in. Every room after that
       slides in over the one before it: the next picture comes across and settles while the last one drifts away. */
    let veilO = 0;
    const T = smooth(u, 0.2, 0.8);
    secs.forEach((s, j) => {
      if (j === 0) return;
      const arrive = sNow >= tops[j] ? 1 : clamp((sNow - (tops[j] - vh)) / vh);
      const o = smooth(arrive, 0.55, 1) * (1 - smooth(travel(j), 0.05, 0.5));
      pins[j].style.setProperty("--o", o.toFixed(3));
      pins[j].style.visibility = o < 0.01 ? "hidden" : "";
      const sc = sceneOf[j];
      if (!sc) { veilO = Math.max(veilO, o); return; }
      let so = 0, x = 0, grow = 1;
      if (j === k) {
        /* the room on screen: it stays put under the next one, or clears if what follows is the open base */
        so = sceneOf[j + 1] || j + 1 >= secs.length ? 1 : 1 - T;
        x = -3 * T;
      } else if (j === k + 1) {
        if (k === 0) { so = smooth(u, 0.4, 0.9); grow = 1.12 - so * 0.12; }
        else { so = T; x = sceneOf[k] ? 5 * (1 - T) : 0; }
      }
      sc.style.setProperty("--o", so.toFixed(3));
      sc.style.setProperty("--x", (reduce ? 0 : x).toFixed(2) + "%");
      sc.style.setProperty("--s", (reduce ? 1 : grow).toFixed(4));
      sc.style.visibility = so < 0.004 ? "hidden" : "";
    });
    veil.style.setProperty("--o", (veilO * 0.55).toFixed(3));
    stepTours();
    hero.style.opacity = k === 0 ? (1 - smooth(u, 0.02, 0.3)).toFixed(3) : 0;
    /* the beacon and the stars rest while a room covers the picture */
    stage.classList.toggle("away", k > 0 && k < secs.length - 2);

    const now = sNow >= tops[Math.min(k + 1, tops.length - 1)] - vh * 0.5 ? Math.min(k + 1, tops.length - 1) : k;
    if (now !== active) { active = now; rail.forEach((r, i) => r.classList.toggle("on", i === now)); }

    if (sNow !== target) kick();
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };

  /* On a touch screen nothing hovers, so the product tiles take turns: one moves every few seconds, in a short burst. */
  const touchy = matchMedia("(hover: none), (max-width: 900px)");
  if (!reduce) {
    let turn = 0;
    setInterval(() => {
      if (!touchy.matches || document.hidden) return;
      const set = active === 0 && scrollY < vh * 0.4 ? $$(".manifest a") : secs[active] && secs[active].classList.contains("games") ? $$(".tiles .tile") : [];
      if (!set.length) return;
      const el = set[turn++ % set.length];
      el.classList.add("wink");
      setTimeout(() => el.classList.remove("wink"), 1500);
    }, 2400);
  }

  measure();
  frame();
  addEventListener("scroll", kick, { passive: true });
  addEventListener("resize", () => { measure(); kick(); });
  addEventListener("load", () => { measure(); kick(); });

  /* ---------- the hero: the title powers up ---------- */
  requestAnimationFrame(() => play($(".hero h1")));

  /* ---------- sheets ---------- */
  let closeOpen = null;
  const openSheet = (sheet, pairs, back) => {
    const opener = document.activeElement;
    morph(pairs, () => { sheet.hidden = false; });
    document.documentElement.style.overflow = "hidden";
    const closeBtn = $("[data-close]", sheet);
    closeBtn.focus({ preventScroll: true });
    closeOpen = () => {
      closeOpen = null;
      document.documentElement.style.overflow = "";
      morph(back(), () => { sheet.hidden = true; }).then(() => opener && opener.focus && opener.focus({ preventScroll: true }));
    };
  };
  $$(".sheet").forEach((sheet) => {
    sheet.addEventListener("click", (e) => { if (e.target === sheet || e.target.closest("[data-close]")) closeOpen && closeOpen(); });
  });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && closeOpen) closeOpen(); });

  /* games: the tile opens out, its picture travels with it */
  const GAMES = {
    sinbin: ["Sin Bin", "Free NRL trivia for footy nights. Grand finals, Origin and legends, plus bluffing, banter and drawing rounds.", "https://sinbin.lol"],
    sy: ["Second Yellow", "Free soccer trivia for match nights. World Cup, Premier League and legends questions, plus bluffing and drawing rounds.", "https://secondyellow.lol"],
    speccy: ["Speccy", "Free AFL trivia for footy nights. Hundreds of questions, plus bluffing, banter and guernsey drawing rounds.", "https://speccy.lol"],
    hag: ["Have a Go", "Free Aussie sports trivia for the pub, the barbie or the office. Cricket, the Cup, Bathurst, tennis, netball and more.", "https://haveago.lol"],
  };
  const DEMOS = window.OMMY_DEMOS || {};
  const gameSheet = $("#gameSheet"), gameCard = $("#gameCard"), gameImg = $("#gameImg"), gameDemo = $("#gameDemo");
  let currentGame = null;
  $$(".tile").forEach((tile) => tile.addEventListener("click", () => {
    const g = GAMES[tile.dataset.g], img = $("img", tile);
    currentGame = tile.dataset.g;
    $("#gameName").textContent = g[0];
    $("#gameDesc").textContent = g[1];
    $("#gameGo").href = g[2];
    gameImg.src = img.currentSrc || img.src;
    ["--bg", "--c"].forEach((v) => gameCard.style.setProperty(v, tile.style.getPropertyValue(v)));
    if (gameDemo) gameDemo.hidden = !(DEMOS[currentGame] && DEMOS[currentGame].screens.length);
    tile.classList.remove("om-hot"); tile.style.transform = "";
    openSheet(gameSheet, [[img, gameImg], [tile, gameCard]], () => [[gameImg, img], [gameCard, tile]]);
  }));

  /* phone demo: swipe, drag, arrows, or tap a step */
  const demoSheet = $("#demoSheet"), demoCard = $("#demoCard"), deck = $("#demoDeck"), steps = $("#demoSteps");
  const mark = (i) => $$("button", steps).forEach((b, j) => b.setAttribute("aria-current", j === i ? "true" : "false"));
  const wide = matchMedia("(min-width: 901px) and (min-aspect-ratio: 1/1)");
  /* fetch the app screens quietly once the page has settled, so the demo opens complete */
  addEventListener("load", () => setTimeout(() => {
    if (navigator.connection && navigator.connection.saveData) return;
    ["jib", "daytile", "proof"].forEach((id) => DEMOS[id] && DEMOS[id].screens.concat(wide.matches && DEMOS[id].wide ? DEMOS[id].wide.screens : []).forEach((sc) => { new Image().src = sc.src; }));
  }, 3000));
  const seg = $("#demoSeg"), device = $(".phone", demoCard);
  let demoNow = null;
  const fill = (mode) => {
    const d = demoNow, set = mode === "wide" ? d.wide : d;
    demoCard.classList.toggle("is-wide", mode === "wide");
    device.classList.toggle("bare", mode !== "wide" && !!d.bare);
    $$("button", seg).forEach((b) => b.setAttribute("aria-pressed", b.dataset.mode === mode));
    deck.innerHTML = set.screens.map((sc) => `<figure><img src="${sc.src}" alt="${sc.alt || sc.cap}" width="${set.w || 600}" height="${set.h || 1300}" decoding="async" draggable="false"></figure>`).join("");
    $$("img", deck).forEach((img) => img.addEventListener("error", () => { if (!img.dataset.again) { img.dataset.again = 1; img.src = img.getAttribute("src").split("?")[0] + "?r=1"; } }));
    steps.innerHTML = set.screens.map((sc, i) => `<li><button type="button" data-n="${i + 1}">${sc.cap}</button></li>`).join("");
    $$("button", steps).forEach((b, i) => b.addEventListener("click", () => deck._omGo(i)));
    deck.scrollLeft = 0; mark(0);
  };
  $$("button", seg).forEach((b) => b.addEventListener("click", () => {
    if (b.getAttribute("aria-pressed") === "true") return;
    const swap = () => fill(b.dataset.mode);
    if (document.startViewTransition && !reduce) document.startViewTransition(swap); else swap();
  }));
  const openDemo = (id, from) => {
    const d = DEMOS[id];
    if (!d || !d.screens.length) return;
    demoNow = d;
    $("#demoIcon").src = d.icon; $("#demoKind").textContent = d.kind;
    const name = $("#demoName"); name.textContent = d.name; name.classList.toggle("jibmark", id === "jib");
    const go = $("#demoGo"); go.href = d.cta[1]; $("span", go).textContent = d.cta[0];
    demoCard.style.setProperty("--bg", d.bg); demoCard.style.setProperty("--c", d.c);
    const both = !!(d.wide && d.wide.screens.length && wide.matches);
    seg.hidden = !both;
    fill(both ? "wide" : "phone");
    openSheet(demoSheet, [[from, demoCard]], () => [[demoCard, from]]);
  };
  deck.addEventListener("om:slide", (e) => mark(e.detail));
  const cur = () => Math.round(deck.scrollLeft / deck.clientWidth);
  $("#demoPrev").addEventListener("click", () => deck._omGo(cur() - 1));
  $("#demoNext").addEventListener("click", () => deck._omGo(cur() + 1));
  $$("[data-demo]").forEach((b) => {
    if (DEMOS[b.dataset.demo] && DEMOS[b.dataset.demo].screens.length) b.hidden = false;
    b.addEventListener("click", () => openDemo(b.dataset.demo, wide.matches ? b : b.closest(".panel")));
  });
  if (gameDemo) gameDemo.addEventListener("click", () => {
    const id = currentGame;
    gameSheet.hidden = true; closeOpen = null; document.documentElement.style.overflow = "";
    openDemo(id, $(`.tile[data-g="${id}"]`));
  });

  /* ---------- radio the base: the beacon answers ---------- */
  const beacon = $("#beacon");
  const answer = () => { if (reduce) return; beacon.classList.remove("answer"); void beacon.offsetWidth; beacon.classList.add("answer"); };
  beacon.addEventListener("animationend", (e) => { if (e.animationName === "answer") beacon.classList.remove("answer"); });
  $("#radioBtn").addEventListener("click", answer);
  const copyBtn = $("#copyBtn");
  copyBtn.addEventListener("click", () => {
    answer();
    const done = (t) => { const old = copyBtn.firstChild.textContent; copyBtn.firstChild.textContent = t; setTimeout(() => (copyBtn.firstChild.textContent = old), 1600); };
    (navigator.clipboard ? navigator.clipboard.writeText(copyBtn.dataset.copy) : Promise.reject()).then(() => done("Copied"), () => done("Select it below"));
  });
})();
