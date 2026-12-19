/* Ommy Base: the scroll camera, the dome menu, and the two sheets. Needs kit.js first. */
(() => {
  const { reduce, fine, play, morph } = window.Om;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (v, a, b) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  /* ---------- camera poses ----------
     fx, fy: the point of the picture to look at (0 to 1).
     span:   how much of the picture's width should fill `fill` of the screen's width.
     ax, ay: where on screen that point should sit (0 to 1). [landscape, portrait] pairs. */
  const POSES = {
    wide:    { fx: 0.5,   fy: [0.5, 0.6],  span: [1, 0.64],  fill: [1.03, 1],    ax: [0.5, 0.5],   ay: [0.5, 0.5], lift: 0 },
    jib:     { fx: 0.264, fy: 0.615,       span: 0.16,       fill: [0.42, 0.7],  ax: [0.68, 0.5],  ay: [0.54, 0.27] },
    daytile: { fx: 0.407, fy: 0.622,       span: 0.13,       fill: [0.4, 0.66],  ax: [0.68, 0.5],  ay: [0.54, 0.27] },
    games:   { fx: 0.645, fy: 0.64,        span: 0.34,       fill: [0.7, 1.05],  ax: [0.5, 0.5],   ay: [0.34, 0.2] },
    /* the Workshop: the camera lifts straight up into the stars above the base (it used to slide to the far right edge) */
    yard:    { fx: 0.45,  fy: 0.14,        span: 0.2,        fill: [0.5, 0.8],   ax: [0.68, 0.5],  ay: [0.54, 0.27] },
    earth:   { fx: 0.744, fy: 0.305,       span: 0.093,      fill: [0.24, 0.5],  ax: [0.74, 0.5],  ay: [0.46, 0.22] },
    mast:    { fx: 0.125, fy: 0.5,         span: 0.09,       fill: [0.2, 0.42],  ax: [0.27, 0.5],  ay: [0.5, 0.24] },
  };
  const pick = (v, portrait) => (Array.isArray(v) ? v[portrait ? 1 : 0] : v);

  const stage = $("#stage"), cam = $("#cam"), calls = $("#calls"), veil = $("#veil"), dust = $("#dust"), dustA = dust.children[0], dustB = dust.children[1], lods = $("#lods");
  const secs = $$("main > section[data-pose]");
  const pins = secs.map((s) => $(".pin", s));
  const scenes = Object.fromEntries($$(".scene").map((el) => [el.dataset.s, el]));
  const rail = $$(".rail a");
  const hero = $(".hero");
  let vw = 0, vh = 0, camW = 0, camH = 0, portrait = false, tops = [], poses = [];

  const measure = () => {
    vw = innerWidth; vh = innerHeight; portrait = vw / vh < 1;
    camW = Math.max(vw, vh * 16 / 9); camH = camW * 9 / 16;
    tops = secs.map((s) => s.offsetTop);
    tours.forEach((t) => t.room.style.setProperty("--h2h", t.h2.offsetHeight + "px"));
    poses = secs.map((s) => {
      const p = POSES[reduce ? "wide" : s.dataset.pose];
      let z = Math.min((pick(p.fill, portrait) * vw) / (pick(p.span, portrait) * camW), portrait ? 99 : 3.8);
      /* on a phone every room is close enough for the picture to fill the screen, so its edges never show between rooms */
      if (portrait && !reduce && s.dataset.pose !== "wide") z = Math.max(z, (vh / camH) * 1.04);
      let ay = pick(p.ay, portrait);
      /* lift: on a phone, pin the picture's top edge to the top of the screen (less the faded strip) instead of centring it */
      if (portrait && p.lift != null && !reduce) ay = ((pick(p.fy, true) - p.lift) * camH * z) / vh;
      return { fx: p.fx, fy: pick(p.fy, portrait), z, ax: pick(p.ax, portrait), ay };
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
  const stepTours = () => {
    tours.forEach((t) => {
      const start = tops[t.j], end = (t.j + 1 < tops.length ? tops[t.j + 1] : start + vh * 2) - vh;
      const at = Math.min(t.items.length - 1, Math.floor(clamp((sNow - start) / Math.max(1, end - start)) * t.items.length));
      if (at === t.at) return;
      t.at = at;
      t.show.classList.toggle("on", at > 0);
      t.room.classList.toggle("touring", at > 0);
      t.items.forEach(([line, im, dot], i) => { line.classList.toggle("on", i === at); if (im) im.classList.toggle("on", i === at); if (dot) dot.classList.toggle("on", i === at); });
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
    const hop = portrait ? 0 : 0.22 * Math.sin(Math.PI * e) * Math.min(1, Math.abs(b.fx - a.fx) / 0.25);
    const z = Math.exp(lerp(Math.log(a.z), Math.log(b.z), e)) * (1 - hop);
    const fx = lerp(a.fx, b.fx, e) * camW, fy = lerp(a.fy, b.fy, e) * camH;
    let tx = lerp(a.ax, b.ax, e) * vw - fx * z, ty = lerp(a.ay, b.ay, e) * vh - fy * z;
    /* keep the picture on screen. One rule for a picture bigger or smaller than the screen, so nothing jumps as it grows past it. */
    tx = clamp(tx, Math.min(0, vw - camW * z), Math.max(0, vw - camW * z));
    ty = clamp(ty, Math.min(0, vh - camH * z), Math.max(0, vh - camH * z));
    const dpr = devicePixelRatio || 1, snap = (v) => Math.round(v * dpr) / dpr;
    /* Nothing on the hero follows the cursor: the photo flickered when it crept, and floating tiles were not wanted. */
    cam.style.transform = `translate3d(${snap(tx)}px, ${snap(ty)}px, 0) scale(${z.toFixed(4)})`;

    /* panels and interiors fade with arrival and departure */
    let veilO = 0;
    secs.forEach((s, j) => {
      if (j === 0) return;
      const arrive = sNow >= tops[j] ? 1 : clamp((sNow - (tops[j] - vh)) / vh);
      const o = smooth(arrive, 0.55, 1) * (1 - smooth(travel(j), 0.05, 0.5));
      pins[j].style.setProperty("--o", o.toFixed(3));
      pins[j].style.visibility = o < 0.01 ? "hidden" : "";
      const sc = scenes[s.dataset.scene];
      if (sc) sc.style.setProperty("--o", o.toFixed(3)); else veilO = Math.max(veilO, o);
    });
    veil.style.setProperty("--o", (veilO * (secs[k].classList.contains("games") || (k + 1 < secs.length && secs[k + 1].classList.contains("games") && u > 0.5) ? 1 : 0.55)).toFixed(3));
    /* the sharper close-up plates come in once the camera is clearly zoomed */
    lods.style.setProperty("--o", portrait ? "0" : smooth(z / poses[0].z, 1.15, 1.55).toFixed(3));
    /* dust passes while the camera is between rooms */
    /* no dust when either end of the move is up in the sky (the Workshop, the Earth) */
    const inSky = poses[k].fy < 0.4 || (k + 1 < poses.length && poses[k + 1].fy < 0.4);
    const puff = reduce || inSky ? 0 : Math.sin(Math.PI * u);
    dust.style.setProperty("--o", (puff * 0.72).toFixed(3));
    if (puff > 0.01) {
      dustA.style.transform = `translate3d(${((0.5 - u) * 16).toFixed(2)}%, ${((1 - puff) * 10).toFixed(2)}%, 0) scale(${(1.08 + u * 0.14).toFixed(3)})`;
      dustB.style.transform = `translate3d(${((u - 0.5) * 24).toFixed(2)}%, ${((1 - puff) * 16).toFixed(2)}%, 0) scale(${(1.3 - u * 0.12).toFixed(3)})`;
    }
    stepTours();
    const callO = k === 0 ? 1 - smooth(u, 0, 0.22) : 0;
    hero.style.opacity = k === 0 ? (1 - smooth(u, 0.02, 0.3)).toFixed(3) : 0;
    calls.style.setProperty("--o", callO.toFixed(3));
    calls.classList.toggle("off", callO < 0.5);
    stage.classList.toggle("away", k > 0 && secs[k].dataset.pose !== "mast");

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

  /* fetch the close-up plates after the page has settled (straight away on a desktop, on first scroll on a phone) */
  const loadLods = () => {
    if (loadLods.done || reduce || portrait || (navigator.connection && navigator.connection.saveData)) return;
    loadLods.done = true;
    $$(".lod").forEach((img) => { img.addEventListener("load", () => (img.decode ? img.decode().catch(() => {}) : Promise.resolve()).then(() => img.classList.add("ready"))); img.src = img.dataset.src; });
  };
  addEventListener("load", () => { if (innerWidth > 900) setTimeout(loadLods, 1200); });
  addEventListener("scroll", loadLods, { passive: true, once: true });

  /* ---------- the hero: power up, then the domes are the menu ---------- */
  const domes = $$(".call");
  domes.forEach((d, i) => d.style.setProperty("--i", i));
  requestAnimationFrame(() => { play($(".hero h1")); calls.classList.add("is-on"); });
  if (!reduce) domes.forEach((d, i) => setTimeout(() => {
    d.classList.add("pulse");
    d.addEventListener("animationend", () => d.classList.remove("pulse"), { once: true });
  }, 600 + i * 150));
  domes.forEach((d) => {
    const on = () => d.classList.add("lit"), off = () => d.classList.remove("lit");
    d.addEventListener("pointerenter", on); d.addEventListener("pointerleave", off);
    d.addEventListener("focus", on); d.addEventListener("blur", off);
  });

  /* ---------- the living hero: one 8 second pass (Earth turns, dust drifts), then it rests on the still.
     It starts and ends on the same frame as the picture, so the hand-over can't be seen. Bursts, never loops. */
  const live = $("#live");
  const saver = navigator.connection && navigator.connection.saveData;
  if (live && !reduce && !saver) {
    let rest = 0;
    const atTop = () => scrollY < vh * 0.3 && !document.hidden && !closeOpen;
    const pass = () => {
      clearTimeout(rest);
      if (!atTop()) { rest = setTimeout(pass, 6000); return; }
      if (!live.src) live.src = live.dataset.src;
      live.currentTime = 0;
      live.play().then(() => live.classList.add("on"), () => {});
    };
    live.addEventListener("ended", () => { live.classList.remove("on"); rest = setTimeout(pass, 24000); });
    addEventListener("scroll", () => { if (scrollY > vh * 0.3 && !live.paused) { live.pause(); live.classList.remove("on"); rest = setTimeout(pass, 6000); } }, { passive: true });
    addEventListener("load", () => setTimeout(pass, 2600));
  }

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
    ["jib", "daytile"].forEach((id) => DEMOS[id] && DEMOS[id].screens.concat(wide.matches && DEMOS[id].wide ? DEMOS[id].wide.screens : []).forEach((sc) => { new Image().src = sc.src; }));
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
