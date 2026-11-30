// The landing demo: plays once (no clicks while it plays), then becomes a small playground.
// Ported from the founder-approved mockup (public/mockups/landing-demo.html). mountDemo() returns a cleanup.
import { DEMO_MARKUP } from "./markup";
export function mountDemo(root) {
  root.innerHTML = DEMO_MARKUP;
  // ---------- Data: every fact from data/batch-* (steps shortened, never changed) ----------
  const EC = {
    nosb:    { name: "National Ocean Sciences Bowl", org: "Center for Ocean Leadership", logo: "NO", stage: "Foundation", cost: "Cost not verified", fmt: "Hybrid", year: 9,
               steps: ["Form a team of four with a coach", "Contact your regional bowl coordinator"] },
    exo:     { name: "Exoplanet Watch", org: "NASA", logo: "EW", stage: "Foundation", cost: "Free", fmt: "Online", year: 9,
               steps: ["Work through the Quick Start checklist", "Request free telescope data", "Analyze it with EXOTIC and upload your light curve"] },
    junior:  { name: "The Junior Academy", org: "New York Academy of Sciences", logo: "JA", stage: "Development", cost: "Free", fmt: "Online", year: 10,
               steps: ["Apply online with a parent’s consent", "Join a team for an Innovation Challenge"] },
    genes:   { name: "Genes in Space", org: "Genes in Space", logo: "GS", stage: "Development", cost: "Cost not verified", fmt: "Online", year: 10,
               steps: ["Pick a space-biology question to test", "Find an adult sponsor", "Watch for the 2027 contest announcement"] },
    earth:   { name: "The Earth Prize", org: "The Earth Foundation", logo: "EP", stage: "Development", cost: "Free", fmt: "Online", year: 10,
               steps: ["Register before January 10, 2027", "Form a team of up to five, or enter alone", "Submit by January 31, 2027"] },
    cubes:   { name: "Cubes in Space", org: "iEDU, with NASA Wallops", logo: "CS", stage: "Development", cost: "Cost not verified", fmt: "Hybrid", year: 10,
               steps: ["Find an adult educator to guide you", "Register when enrollment opens"] },
    jshs:    { name: "Junior Science and Humanities Symposium", org: "U.S. Department of Defense sponsored", logo: "JS", stage: "Selective", cost: "Cost not verified", fmt: "In person", year: 11,
               steps: ["Complete an original STEM research project", "Find your regional symposium", "Write your paper or abstract"] },
    winship: { name: "Winship Summer Scholars Research Program", org: "Winship Cancer Institute, Emory", logo: "WS", stage: "Selective", cost: "Stipend", fmt: "In person", year: 12,
               steps: ["Ask two teachers for recommendations early", "Get an unofficial transcript", "Apply by January 31, 2027"] },
  };
  const GOAL = "Build an independent research project and enter it in ISEF";
  const EXPLORE = ["genes", "earth", "cubes", "junior", "exo", "nosb"];
  const YEARS = [9, 10, 11, 12];

  // The state the video ends on, which is also where the playground starts.
  const startState = () => ({
    years: { 9: ["nosb", "exo"], 10: ["genes"], 11: ["jshs", "GOAL"], 12: ["winship"] },
    ticks: { exo: [0, 1] }, open: { exo: true }, status: {}, ratings: {},
    tab: "roadmap", replacing: null, menu: null,
  });
  let S = startState();

  const $ = (s, r = root) => r.querySelector(s);
  const $$ = (s, r = root) => [...r.querySelectorAll(s)];
  const stage = $("#stage"), vp = $("#vp"), cam = $("#cam"), xbody = $("#xbody");
  const pauseBtn = $("#pause"), skipBtn = $("#skip"), replayBtn = $("#replay"), hint = $("#hint");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const dots3 = '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><circle cx="3" cy="8" r="1.4"/><circle cx="8" cy="8" r="1.4"/><circle cx="13" cy="8" r="1.4"/></svg>';
  const tickSvg = '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 6.2l2.3 2.3 4.7-4.9"/></svg>';
  const chev = '<svg class="chev" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6l4 4 4-4"/></svg>';
  const flag = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 14V2.5"/><path d="M3.5 3h8.5l-2 3 2 3H3.5"/></svg>';

  // Lucide icons, as the app's menu uses them (ISC licence)
  const ic = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const I = {
    swap: ic('<path d="m16 3 4 4-4 4"/><path d="M20 7H4"/><path d="m8 21-4-4 4-4"/><path d="M4 17h16"/>'),
    search: ic('<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>'),
    cal: ic('<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4"/><path d="M3 10h18"/><path d="M8 2v4"/><path d="M17 14h-6"/><path d="M13 18H7"/><path d="M7 14h.01"/><path d="M17 18h.01"/>'),
    up: ic('<path d="M7 10v12"/><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z"/>'),
    down: ic('<path d="M17 14V2"/><path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z"/>'),
    info: ic('<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>'),
    dot: ic('<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="1"/>'),
    check: ic('<path d="M20 6 9 17l-5-5"/>'),
    trash: ic('<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/>'),
  };

  // ---------- Rendering ----------
  function face(id, extra = "") {
    const e = EC[id], st = S.status[id];
    const badge = st === "started" ? `<span class="st st-started">${I.dot}Started</span>` : st === "done" ? `<span class="st st-done">${I.check}Done</span>` : "";
    return `<div class="face" ${extra}><div class="card-top"><span class="logo" aria-hidden="true">${e.logo}</span><span class="stage-tag">${e.stage}</span>${badge}</div>
      <div class="ec-name">${esc(e.name)}</div><div class="ec-meta">${esc(e.org)} · ${e.cost}</div></div>`;
  }
  const similarFor = (id, years) => EXPLORE.filter(x => x !== id && EC[x].stage === EC[id].stage && !onRoadmap(x, years)).slice(0, 3);
  // The app's ItemMenu: Similar ECs, Move to, fit rating, then the actions.
  function menu(id, year, years = S.years) {
    const e = EC[id], st = S.status[id], rate = S.ratings[id], sim = similarFor(id, years);
    const simHtml = sim.length
      ? `<ul class="pm-list">${sim.map(x => `<li><button class="pm-sim" data-act="swap-similar" data-id="${id}" data-to="${x}" data-key="sim-${id}-${x}"><span class="nm">${esc(EC[x].name)}</span><span class="pm-swap">${I.swap}Swap</span></button></li>`).join("")}</ul>`
      : `<p class="pm-empty">Nothing similar fits your filters right now.</p>`;
    return `<div class="menu" id="menu-${id}" role="group" aria-label="Options for ${esc(e.name)}">
      <div class="pm-sec"><div class="pm-label">Similar ECs</div>${simHtml}
        <button class="pm-link" data-act="find-swap" data-id="${id}" data-key="m-find-${id}"><span class="pm-hl"></span>${I.search}<span>Find something else in Explore ECs</span></button></div>
      <div class="pm-sec"><div class="pm-label">${I.cal} Move to</div><div class="pm-years">${YEARS.map(y => `<button class="pm-year" aria-pressed="${y === year}" data-act="move" data-id="${id}" data-y="${y}" data-key="mv-${id}-${y}">${y}th</button>`).join("")}</div></div>
      <div class="pm-fit"><span>Is this a good fit for you?</span><span class="pm-thumbs">
        <button class="pm-thumb" aria-label="Good fit" aria-pressed="${rate === "up"}" data-act="rate" data-id="${id}" data-v="up" data-key="up-${id}">${I.up}</button>
        <button class="pm-thumb" aria-label="Not a good fit" aria-pressed="${rate === "down"}" data-act="rate" data-id="${id}" data-v="down" data-key="dn-${id}">${I.down}</button></span></div>
      <div class="pm-items">
        <button class="pm-item" data-act="details" data-id="${id}" data-key="det-${id}">${I.info}View details</button>
        <button class="pm-item" data-act="status" data-id="${id}" data-v="started" data-key="st-${id}">${I.dot}${st === "started" ? "Mark as not started" : "Mark as started"}</button>
        <button class="pm-item" data-act="status" data-id="${id}" data-v="done" data-key="dn2-${id}">${I.check}${st === "done" ? "Mark as not done" : "Mark as done"}</button>
        <button class="pm-item danger" data-act="remove" data-id="${id}" data-key="rm-${id}">${I.trash}Remove from roadmap</button>
      </div>
    </div>`;
  }
  function steps(id, count, video) {
    const e = EC[id], ticks = S.ticks[id] || [], open = !!S.open[id];
    const label = video && id === "exo"
      ? `<span class="stack c-exo"><span class="c0">0 of 3</span><span class="c1">1 of 3</span><span class="c2">2 of 3</span></span>`
      : `<span>${ticks.length} of ${e.steps.length}</span>`;
    const lis = e.steps.map((t, i) => {
      const on = ticks.includes(i);
      return `<li><button class="step" role="checkbox" aria-checked="${on}" data-act="tick" data-id="${id}" data-i="${i}" data-key="t-${id}-${i}">
        <span class="check"><span class="fill">${tickSvg}</span></span><span class="step-text"><span class="todo">${esc(t)}</span><span class="done" aria-hidden="true">${esc(t)}</span></span></button></li>`;
    }).join("");
    return `<div class="ci">${count}<ul class="ci-list" id="list-${id}" ${open ? "" : "hidden"}>${lis}</ul></div>`;
  }
  function toggle(id, labelHtml) {
    return `<button class="ci-toggle" aria-expanded="${!!S.open[id]}" aria-controls="list-${id}" data-act="open" data-id="${id}" data-key="o-${id}">
      <span>Completion items · ${labelHtml}</span>${chev}</button>`;
  }
  function item(id, video, year) {
    if (id === "GOAL") {
      return `<div class="item" data-item="GOAL"><div class="card goal"><span class="ring"></span><div class="face"><div class="card-top"><span class="goal-mark">${flag}</span><span class="stage-tag">Your goal</span></div>
        <div class="ec-name">${GOAL}</div></div></div></div>`;
    }
    const e = EC[id];
    const swapVideo = video && id === "genes";          // the video starts with The Junior Academy here
    const faces = swapVideo ? face("junior", 'id="faceOld" style="opacity:0"') + face("genes", 'id="faceNew"') : face(id);
    const m = swapVideo ? menu("junior", year, { ...S.years, 10: ["junior"] }) : S.menu === id ? menu(id, year) : "";
    const ticks = S.ticks[id] || [];
    let label = video && id === "exo"
      ? `<span class="stack"><span class="c0">0 of 3</span><span class="c1">1 of 3</span><span class="c2">2 of 3</span></span>`
      : `${ticks.length} of ${e.steps.length}`;
    if (swapVideo) label = `<span class="stack"><span class="l-old" style="opacity:0">0 of 2</span><span class="l-new">0 of 3</span></span>`;
    return `<div class="item${S.status[id] === "done" ? " is-done" : ""}${m ? " has-menu" : ""}" data-item="${id}"><div class="card"><span class="ring"></span>${faces}
        <button class="more" aria-label="Options for ${esc(e.name)}" aria-controls="menu-${id}" aria-expanded="${S.menu === id}" data-act="menu" data-id="${id}" data-key="more-${id}">${dots3}</button>${m}</div>
      ${stepsBlock(id, toggle(id, label))}</div>`;
  }
  function stepsBlock(id, toggleHtml) { return steps(id, toggleHtml, false); }

  function renderRoadmap(video = false) {
    cam.innerHTML = `<div class="trail" id="trail"><span class="trail-base"></span><i class="trail-line" id="trailLine"></i><span class="comet" id="comet"></span></div>
      <div class="years">${YEARS.map(y => `<div class="year" data-year="${y}"><div class="yh"><span class="ping"></span><span class="dot"></span><b>${y}th grade</b></div>
        <div class="col">${S.years[y].map(id => item(id, video, y)).join("")}</div></div>`).join("")}</div>`;
    layoutTrail();
  }
  function onRoadmap(id, years = S.years) { return YEARS.some(y => years[y].includes(id)); }
  function renderExplore(video = false) {
    const replacing = video ? "junior" : S.replacing;
    const years = video ? { ...S.years, 10: ["junior"] } : S.years;
    const head = replacing
      ? `<div class="replacing"><span>Replacing: <b>${esc(EC[replacing].name)}</b></span><button class="link" data-act="cancel" data-key="cancel">Cancel</button></div>`
      : `<p class="xtitle">Explore ECs</p><p class="xsub">Real programs from our database. Add one to your roadmap.</p>`;
    const cards = EXPLORE.map(id => {
      const e = EC[id];
      const on = onRoadmap(id, years);
      const foot = on
        ? `<span class="onmap"><svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7.4l2.6 2.6L11 4.6"/></svg>On your roadmap</span>`
        : `<button class="xbtn" data-act="${replacing ? "swap" : "add"}" data-id="${id}" data-key="x-${id}" ${video && id === "genes" ? 'id="genesBtn"' : ""}>
             <span>${replacing ? "Swap into my roadmap" : "Add to my roadmap"}</span>${video && id === "genes" ? '<span class="pressed" id="genesPressed">Swapping…</span>' : ""}</button>`;
      return `<div class="xcard" data-x="${id}"><div class="xrow"><span class="logo" aria-hidden="true">${e.logo}</span><div><div class="xname">${esc(e.name)}</div><div class="xorg">${esc(e.org)}</div></div></div>
        <div class="xtags"><span>${e.stage}</span><span>${e.fmt}</span><span>${e.cost}</span></div><div class="xfoot"><span class="xorg">${e.steps.length} first steps</span>${foot}</div></div>`;
    }).join("");
    xbody.innerHTML = `${head}<div class="xgrid">${cards}</div>`;
  }
  function layoutTrail() {
    const trail = $("#trail"); if (!trail) return;
    const d = $$(".yh .dot", cam).map(el => el.getBoundingClientRect()), c = cam.getBoundingClientRect();
    if (!d.length || !c.width) return;
    const x0 = d[0].left + d[0].width / 2 - c.left, x3 = d[3].left + d[3].width / 2 - c.left;
    trail.style.left = x0 + "px"; trail.style.width = (x3 - x0) + "px";
  }
  function setTabUI(tab) {
    const road = tab === "roadmap";
    $("#tab-roadmap").setAttribute("aria-selected", road); $("#tab-explore").setAttribute("aria-selected", !road);
    $("#tab-roadmap").tabIndex = road ? 0 : -1; $("#tab-explore").tabIndex = road ? -1 : 0;
    $("#viewRoad").toggleAttribute("data-hidden", !road); $("#viewExplore").toggleAttribute("data-hidden", road);
    placeInk(tab);
  }
  function inkFor(tab) {
    const t = $(tab === "roadmap" ? "#tab-roadmap" : "#tab-explore"), tabs = $(".tabs");
    const r = t.getBoundingClientRect(), b = tabs.getBoundingClientRect();
    return { x: r.left - b.left, w: r.width };
  }
  function placeInk(tab) { const k = inkFor(tab); $("#tabInk").style.transform = `translateX(${k.x}px) scaleX(${k.w / 100})`; }
  function setLayout() { stage.dataset.layout = stage.clientWidth < 860 ? "narrow" : "wide"; }

  // ---------- Video ----------
  let T = 18.4, anims = [], started = false, inView = false, userPaused = false, mode = "video";
  const EASE = "cubic-bezier(.2,.8,.2,1)";
  function track(el, pts) {
    pts = pts.slice().sort((a, b) => a[0] - b[0]);
    const first = {};
    for (const [, p] of pts) for (const k in p) if (!(k in first)) first[k] = p[k];
    let cur = { ...first };
    const kfs = [];
    if (pts[0][0] > 0) kfs.push({ ...cur, offset: 0, easing: EASE });
    for (const [t, p] of pts) { cur = { ...cur, ...p }; kfs.push({ ...cur, offset: Math.min(1, Math.max(0, t / T)), easing: EASE }); }
    if (pts[pts.length - 1][0] < T) kfs.push({ ...cur, offset: 1 });
    const a = el.animate(kfs, { duration: T * 1000, fill: "both" });
    a.pause(); anims.push(a);
    return a;
  }
  const fade = (el, pairs) => track(el, pairs.map(([t, o]) => [t, { opacity: o }]));
  const rise = (el, t, d = 0.55, y = 14) => track(el, [[t, { opacity: 0, transform: `translateY(${y}px) scale(.98)` }], [t + d, { opacity: 1, transform: "translateY(0px) scale(1)" }]]);

  function buildVideo(startAt = 0) {
    anims.forEach(a => a.cancel()); anims = [];
    $$(".ripple", stage).forEach(n => n.remove());
    S = startState();
    setLayout();
    const narrow = stage.dataset.layout === "narrow";
    renderRoadmap(true); renderExplore(true); setTabUI("roadmap");
    $("#viewExplore").removeAttribute("data-hidden");   // laid out for measuring; hidden by its track

    const inCam = el => { const r = el.getBoundingClientRect(), c = cam.getBoundingClientRect(); return { l: r.left - c.left, t: r.top - c.top, w: r.width, h: r.height, r: r.right - c.left, b: r.bottom - c.top }; };
    const inStage = el => { const r = el.getBoundingClientRect(), s = stage.getBoundingClientRect(); return [r.left - s.left + r.width / 2, r.top - s.top + r.height / 2, r]; };
    const union = (...rs) => { const l = Math.min(...rs.map(r => r.l)), t = Math.min(...rs.map(r => r.t)), r = Math.max(...rs.map(r => r.r)), b = Math.max(...rs.map(r => r.b)); return { l, t, r, b, w: r - l, h: b - t }; };

    // ---- Measure at rest ----
    const vpW = vp.clientWidth, vpH = vp.clientHeight, camL = cam.offsetLeft, camT = cam.offsetTop;
    const vr = vp.getBoundingClientRect(), sr = stage.getBoundingClientRect();
    const vpX = vr.left - sr.left, vpY = vr.top - sr.top;
    const camW = $(".years", cam).scrollWidth, camH = cam.scrollHeight;
    const cols = $$(".year", cam).map(inCam);
    const maxPan = Math.max(0, camW - (vpW - 2 * camL));
    const panFor = i => narrow ? Math.min(maxPan, cols[i].l) : 0;
    const dots = $$(".yh .dot", cam).map(inCam);
    const x0 = dots[0].l + dots[0].w / 2, x3 = dots[3].l + dots[3].w / 2, lineW = x3 - x0;
    const frac = dots.map(d => (d.l + d.w / 2 - x0) / lineW);
    const exoItem = $('[data-item="exo"]', cam), swapItem = $('[data-item="genes"]', cam);
    const exoR = inCam(exoItem), swapR = union(inCam($(".card", swapItem)), inCam($(".menu", swapItem)));
    const toggleR = inCam($(".ci-toggle", exoItem));
    const checkR = $$(".check", exoItem).map(inCam);
    const moreR = inCam($(".more", swapItem)), findR = inCam($(".pm-link", swapItem));
    const [gbx, gby] = inStage($("#genesBtn"));

    const D = narrow ? 0.6 : 0, s = t => t + D;
    T = s(22.2);

    const full = i => ({ s: 1, x: -panFor(i), y: 0 });
    const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
    const focus = (r, sc) => ({ s: sc,
      x: clamp((vpW / 2 - camL) - sc * (r.l + r.w / 2), Math.min(0, vpW - 2 * camL - sc * camW), 0),
      y: clamp((vpH / 2 - camT) - sc * (r.t + r.h / 2), Math.min(0, vpH - camT - 24 - sc * camH), 0) });
    const camTf = c => ({ transform: `translate(${c.x}px, ${c.y}px) scale(${c.s})` });
    const onStage = (c, x, y) => [vpX + camL + c.x + c.s * x, vpY + camT + c.y + c.s * y];

    // ---- 1. Quiz breeze (no cursor: the answers snap in) ----
    const qcards = $$(".qcard");
    const qIn = [0.3, 0.85, 1.3, 1.7, 2.05];
    fade($("#dmQuiz"), [[0, 1], [4.15, 1], [4.5, 0]]);
    track($("#deck"), [[3.2, { opacity: 1, transform: "translateY(0px) scale(1)" }], [3.55, { opacity: 0, transform: "translateY(-24px) scale(.97)" }]]);
    qcards.forEach((q, i) => {
      const a = qIn[i], last = i === qcards.length - 1;
      const out = last ? 3.25 : qIn[i + 1] - 0.1;           // gone before the next card has settled
      track(q, [[a, { opacity: 0, transform: "translateY(90px) scale(.94)" }], [a + 0.22, { opacity: 1, transform: "translateY(0px) scale(1)" }],
                [out, { opacity: 1, transform: "translateY(0px) scale(1)" }], [out + 0.08, { opacity: 0.15, transform: "translateY(-70px) scale(1.03)" }], [out + 0.16, { opacity: 0, transform: "translateY(-110px) scale(1.04)" }]]);
      const sel = $(".qsel", q);
      if (sel) track(sel, [[a + 0.2, { opacity: 0, transform: "scale(.97)" }], [a + 0.32, { opacity: 1, transform: "scale(1)" }]]);
    });
    // The goal types itself in.
    const typedW = $("#qtyped").getBoundingClientRect().width;
    const twoLines = $("#qtyped").getBoundingClientRect().height > 30;
    track($("#qcover"), [[2.3, { transform: "translateX(0%)" }], [2.95, { transform: "translateX(100%)" }]]);
    track($("#qcaret"), [[2.3, { transform: "translateX(0px)", opacity: 1 }], [2.95, { transform: `translateX(${twoLines ? 0 : typedW}px)`, opacity: 1 }], [3.0, { opacity: 0 }]]);
    const bar = [[0, 0], [0.55, .1], [1.1, .22], [1.55, .36], [1.95, .78], [2.6, .92], [3.3, 1]];
    track($("#qbar"), bar.map(([t, v]) => [t, { transform: `scaleX(${v})` }]));
    track($("#building"), [[3.35, { opacity: 0, transform: "translateY(10px)" }], [3.6, { opacity: 1, transform: "translateY(0px)" }], [4.15, { opacity: 1, transform: "scale(1)" }], [4.5, { opacity: 0, transform: "scale(1.04)" }]]);
    track($("#bline"), [[3.5, { transform: "scaleX(0)" }], [4.2, { transform: "scaleX(1)" }]]);

    // ---- 2. The roadmap draws itself ----
    fade($("#viewRoad"), [[4.25, 0], [4.6, 1], [s(16.1), 1], [s(16.35), 0], [s(18.3), 0], [s(18.6), 1]]);
    fade($(".tabs"), [[4.25, 0], [4.6, 1]]);
    const Ls = 4.6, SEG = 0.75, GAP = narrow ? 1.05 : 0.95, LEAD = narrow ? 0.25 : 0;
    const segStart = i => Ls + 0.2 + LEAD + (i - 1) * GAP;
    const dotT = frac.map((_, i) => i === 0 ? Ls : segStart(i) + SEG - 0.12);
    const lp = [[Ls, { transform: "scaleX(0)" }]], cp = [[Ls - 0.01, { transform: "translateX(0px)", opacity: 0 }], [Ls + 0.15, { transform: "translateX(0px)", opacity: 1 }]];
    const camPts = [[0, camTf(full(0))]];
    for (let i = 1; i < 4; i++) {
      lp.push([segStart(i), { transform: `scaleX(${frac[i - 1]})` }], [segStart(i) + SEG, { transform: `scaleX(${frac[i]})` }]);
      cp.push([segStart(i), { transform: `translateX(${frac[i - 1] * lineW}px)` }], [segStart(i) + SEG, { transform: `translateX(${frac[i] * lineW}px)` }]);
      if (narrow) camPts.push([segStart(i), camTf(full(i - 1))], [segStart(i) + SEG, camTf(full(i))]);
    }
    const lineEnd = segStart(3) + SEG;
    cp.push([lineEnd + 0.2, { opacity: 1 }], [lineEnd + 0.8, { opacity: 0 }]);
    track($("#trailLine"), lp); track($("#comet"), cp);
    $$(".year", cam).forEach((col, i) => {
      const t = dotT[i];
      track($(".dot", col), [[t - 0.1, { transform: "scale(0.3)", opacity: 0 }], [t + 0.22, { transform: "scale(1)", opacity: 1 }]]);
      track($(".ping", col), [[t, { transform: "scale(1)", opacity: 0 }], [t + 0.02, { transform: "scale(1)", opacity: 0.9 }], [t + 0.8, { transform: "scale(2.4)", opacity: 0 }]]);
      track($("b", col), [[t, { opacity: 0, transform: "translateX(-6px)" }], [t + 0.35, { opacity: 1, transform: "translateX(0px)" }]]);
      $$(".item", col).forEach((it, j) => rise(it, t + 0.1 + j * 0.28));
    });
    const goalT = dotT[2] + 0.38;
    fade($('[data-item="GOAL"] .ring', cam), [[goalT + 0.35, 0], [goalT + 0.8, 1], [goalT + 1.9, 0.35]]);

    // ---- 3. Close in on Exoplanet Watch; tick two first steps ----
    const cExo = focus(exoR, narrow ? 1.1 : 1.45);
    camPts.push([s(7.9), camTf(full(narrow ? 3 : 0))], [s(8.8), camTf(cExo)]);
    const cursorPts = [], ripples = [];
    const at = (t, [x, y], sc = 1, o = 1) => cursorPts.push([t, { transform: `translate(${x}px, ${y}px) scale(${sc})`, opacity: o }]);
    const click = (t, p) => { at(t, p); at(t + 0.08, p, 0.85); at(t + 0.2, p); ripples.push([t, p]); };
    const mid = r => [r.l + r.w / 2, r.t + r.h / 2];
    const pTog = onStage(cExo, toggleR.l + toggleR.w - 46, toggleR.t + toggleR.h / 2 + 2);
    const pC = checkR.slice(0, 2).map(r => onStage(cExo, ...mid(r)));
    const pIn = [Math.min(stage.clientWidth - 40, pTog[0] + 150), Math.min(stage.clientHeight - 40, pTog[1] + 160)];
    at(0, pIn, 1, 0); at(s(8.6), pIn, 1, 0); at(s(8.85), pIn, 1, 1);
    at(s(9.5), pTog); click(s(9.6), pTog);
    track($(".chev", exoItem), [[s(9.65), { transform: "rotate(0deg)" }], [s(9.9), { transform: "rotate(180deg)" }]]);
    track($(".ci-list", exoItem), [[s(9.65), { opacity: 0, transform: "translateY(-6px)" }], [s(9.95), { opacity: 1, transform: "translateY(0px)" }]]);
    const tick = (btn, t) => {
      track($(".fill", btn), [[t, { transform: "scale(0.4)", opacity: 0 }], [t + 0.22, { transform: "scale(1)", opacity: 1 }]]);
      fade($(".todo", btn), [[t, 1], [t + 0.18, 0]]); fade($(".done", btn), [[t, 0], [t + 0.18, 1]]);
    };
    const stepsBtns = $$(".step", exoItem);
    at(s(10.0), pTog); at(s(10.5), pC[0]); click(s(10.6), pC[0]); tick(stepsBtns[0], s(10.65));
    at(s(10.9), pC[0]); at(s(11.35), pC[1]); click(s(11.45), pC[1]); tick(stepsBtns[1], s(11.5));
    fade($(".c0", exoItem), [[s(10.7), 1], [s(10.85), 0]]);
    fade($(".c1", exoItem), [[s(10.7), 0], [s(10.85), 1], [s(11.55), 1], [s(11.7), 0]]);
    fade($(".c2", exoItem), [[s(11.55), 0], [s(11.75), 1]]);

    // ---- 4. Glide to 10th grade; open ⋯ (the app's real menu), read it, go to Explore ECs ----
    // The shot fits the card and its whole menu, the way the page would scroll to show it.
    const swapCard = inCam($(".card", swapItem));
    const fitS = Math.min(1, (vpH - 28) / swapR.h);
    const cSwap = { s: fitS, x: narrow ? -fitS * swapCard.l : Math.min(0, (vpW - 2 * camL) - fitS * swapR.r - 8), y: 12 - camT - fitS * swapR.t };
    camPts.push([s(11.9), camTf(cExo)], [s(12.9), camTf(cSwap)]);
    const pMore = onStage(cSwap, ...mid(moreR)), pFind = onStage(cSwap, findR.l + 110, findR.t + findR.h / 2);
    at(s(11.8), pC[1]); at(s(12.05), pC[1], 1, 0);                    // the cursor lifts while the camera moves
    const pFrom = [pMore[0] + 70, pMore[1] + 110];
    at(s(12.8), pFrom, 1, 0); at(s(13.0), pFrom, 1, 1);
    at(s(13.8), pMore); click(s(13.95), pMore);
    const menuEl = $(".menu", swapItem);
    // Opens like the app's popover: fade, zoom from 95%, slide down from 8px.
    track(menuEl, [[s(14.0), { opacity: 0, transform: "translateY(-8px) scale(.95)" }], [s(14.25), { opacity: 1, transform: "translateY(0px) scale(1)" }], [s(16.05), { opacity: 1, transform: "translateY(0px) scale(1)" }], [s(16.2), { opacity: 0, transform: "translateY(0px) scale(.95)" }]]);
    at(s(14.9), pMore); at(s(15.8), pFind); click(s(16.0), pFind);    // a beat to read the menu, then a calm move
    fade($(".pm-hl", menuEl), [[s(15.65), 0], [s(15.8), 1]]);
    // While the roadmap is hidden, the camera returns to its resting view.
    const cBack = full(narrow ? 1 : 0);
    camPts.push([s(16.3), camTf(cSwap)], [s(16.32), camTf(cBack)]);

    // Tab ink slides Roadmap → Explore ECs → Roadmap.
    const kR = inkFor("roadmap"), kE = inkFor("explore");
    const ink = k => ({ transform: `translateX(${k.x}px) scaleX(${k.w / 100})` });
    track($("#tabInk"), [[s(16.1), ink(kR)], [s(16.35), ink(kE)], [s(18.1), ink(kE)], [s(18.35), ink(kR)]]);
    const tabSwap = (on, sel) => fade($(sel), on ? [[s(16.1), 0], [s(16.3), 1], [s(18.1), 1], [s(18.3), 0]] : [[s(16.1), 1], [s(16.3), 0], [s(18.1), 0], [s(18.3), 1]]);
    tabSwap(true, "#tab-explore .t-on"); tabSwap(false, "#tab-explore .t-off");
    tabSwap(false, "#tab-roadmap .t-on"); tabSwap(true, "#tab-roadmap .t-off");
    fade($("#viewExplore"), [[0, 0], [s(16.2), 0], [s(16.5), 1], [s(18.1), 1], [s(18.35), 0]]);
    $$(".xcard", xbody).forEach((c, k) => rise(c, s(16.3) + k * 0.05, 0.45, 10));
    fade($(".replacing", xbody), [[s(16.25), 0], [s(16.5), 1]]);
    const pGenes = [gbx, gby];
    at(s(16.4), pFind); at(s(17.5), pGenes); click(s(17.7), pGenes);
    track($("#genesBtn"), [[s(17.7), { transform: "scale(1)" }], [s(17.77), { transform: "scale(.96)" }], [s(17.95), { transform: "scale(1)" }]]);
    fade($("#genesPressed"), [[s(17.75), 0], [s(17.9), 1]]);
    at(s(18.0), pGenes); at(s(18.3), [pGenes[0] + 20, pGenes[1] + 30], 1, 0);

    // ---- 5. Back on the roadmap: the swap is in ----
    const newCard = $(".card", swapItem);
    track($("#faceOld"), [[0, { opacity: 1 }], [s(18.2), { opacity: 1 }], [s(18.22), { opacity: 0 }]]);
    track($("#faceNew"), [[0, { opacity: 0 }], [s(18.2), { opacity: 0 }], [s(18.22), { opacity: 1 }]]);
    fade($(".l-old", swapItem), [[0, 1], [s(18.2), 1], [s(18.22), 0]]);
    fade($(".l-new", swapItem), [[0, 0], [s(18.2), 0], [s(18.22), 1]]);
    track($(".ring", newCard), [[s(18.55), { opacity: 0 }], [s(18.85), { opacity: 1 }], [s(20.0), { opacity: 1 }], [s(20.6), { opacity: 0 }]]);
    const toast = $("#toast");
    toast.innerHTML = `Swapped in Genes in Space <button type="button" tabindex="-1">Undo</button>`;
    track(toast, [[s(18.6), { opacity: 0, transform: "translate(-50%, 12px)" }], [s(18.9), { opacity: 1, transform: "translate(-50%, 0px)" }], [s(20.8), { opacity: 1, transform: "translate(-50%, 0px)" }], [s(21.1), { opacity: 0, transform: "translate(-50%, 12px)" }]]);
    if (narrow) camPts.push([s(19.6), camTf(cBack)], [s(20.5), camTf(full(0))]);
    const sweepEnd = 100 / 0.45 + 10;
    track($("#sheen"), [[s(19.4), { opacity: 0, transform: "translateX(-100%)" }], [s(19.5), { opacity: 1, transform: "translateX(-100%)" }], [s(21.1), { opacity: 1, transform: `translateX(${sweepEnd * 0.8}%)` }], [s(21.9), { opacity: 0, transform: `translateX(${sweepEnd}%)` }]]);
    track(cam, camPts);

    track($("#cursor"), cursorPts);
    for (const [t, [x, y]] of ripples) {
      const r = document.createElement("div");
      r.className = "ripple"; r.style.left = x + "px"; r.style.top = y + "px";
      $("#cursorLayer").prepend(r);
      track(r, [[t, { opacity: 0, transform: "scale(.3)" }], [t + 0.02, { opacity: 1, transform: "scale(.3)" }], [t + 0.5, { opacity: 0, transform: "scale(1.4)" }]]);
    }

    anims.forEach(a => { a.currentTime = startAt * 1000; });
    anims[0].finished.then(() => { if (mode === "video") enterPlay(); }, () => {});
    sync();
  }

  function sync() {
    if (mode !== "video") return;
    const run = started && !userPaused && inView && !document.hidden;
    anims.forEach(a => run ? a.play() : a.pause());
  }
  function setPaused(p) {
    userPaused = p;
    pauseBtn.setAttribute("aria-pressed", String(p));
    $("#pauseLabel").textContent = p ? "Play demo" : "Pause demo";
    sync();
  }

  // ---------- Playground ----------
  let undoState = null, toastTimer = null;
  const clone = o => JSON.parse(JSON.stringify(o));
  function enterPlay() {
    mode = "play";
    anims.forEach(a => a.cancel()); anims = [];
    $$(".ripple", stage).forEach(n => n.remove());
    stage.classList.remove("video"); stage.classList.add("play");
    stage.inert = false; stage.removeAttribute("inert");
    $("#toast").className = "toast"; $("#toast").innerHTML = "";
    S = startState();
    setLayout(); render();
    pauseBtn.hidden = true; skipBtn.hidden = true; replayBtn.hidden = reduced.matches;
    hint.classList.add("show");
  }
  function render() {
    const key = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.key : null;
    const sx = vp.scrollLeft, sy = vp.scrollTop, xs = xbody.scrollTop;
    renderRoadmap(false); renderExplore(false); setTabUI(S.tab);
    vp.scrollLeft = sx; vp.scrollTop = sy; xbody.scrollTop = xs;
    if (key) { const el = stage.querySelector(`[data-key="${key}"]`); if (el) el.focus({ preventScroll: true }); }
  }
  function toast(msg, undo) {
    const t = $("#toast");
    t.innerHTML = esc(msg) + (undo ? ' <button type="button" data-act="undo" data-key="undo">Undo</button>' : "");
    t.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), 4000);
  }
  function snapshot() { undoState = clone(S); }
  function act(a, id, btn) {
    if (a === "tab") { S.tab = id; S.menu = null; render(); return; }
    if (a === "menu") { S.menu = S.menu === id ? null : id; render(); if (S.menu) { const f = stage.querySelector(`#menu-${id} button`); f && f.focus(); } return; }
    if (a === "open") { S.open[id] = !S.open[id]; render(); return; }
    if (a === "tick") {
      const i = +btn.dataset.i, list = S.ticks[id] = S.ticks[id] || [];
      const k = list.indexOf(i); k < 0 ? list.push(i) : list.splice(k, 1);
      render(); return;
    }
    if (a === "status") { const v = btn.dataset.v; S.status[id] = S.status[id] === v ? null : v; S.menu = null; render(); return; }
    if (a === "rate") { const v = btn.dataset.v; S.ratings[id] = S.ratings[id] === v ? null : v; render(); return; }
    if (a === "details") { S.menu = null; render(); toast(`${EC[id].name}: the full EC page opens from here in the app`); return; }
    if (a === "move") {
      const to = +btn.dataset.y, from = YEARS.find(y => S.years[y].includes(id));
      S.menu = null;
      if (to === from) { render(); return; }
      snapshot(); S.years[from] = S.years[from].filter(x => x !== id); S.years[to].push(id);
      render(); flash(id); toast(`Moved ${EC[id].name} to ${to}th grade`, true); return;
    }
    if (a === "swap-similar") {
      const to = btn.dataset.to;
      snapshot();
      YEARS.forEach(y => { S.years[y] = S.years[y].map(x => x === id ? to : x); });
      delete S.ticks[id]; delete S.open[id]; S.menu = null; render(); flash(to);
      toast(`Swapped in ${EC[to].name}`, true); return;
    }
    if (a === "remove") {
      snapshot();
      YEARS.forEach(y => { S.years[y] = S.years[y].filter(x => x !== id); });
      delete S.ticks[id]; delete S.open[id]; S.menu = null; render();
      toast(`Removed ${EC[id].name}`, true); return;
    }
    if (a === "find-swap") { S.replacing = id; S.tab = "explore"; S.menu = null; render(); xbody.scrollTop = 0; return; }
    if (a === "cancel") { S.replacing = null; render(); return; }
    if (a === "swap") {
      snapshot();
      const old = S.replacing;
      YEARS.forEach(y => { S.years[y] = S.years[y].map(x => x === old ? id : x); });
      delete S.ticks[old]; delete S.open[old];
      S.replacing = null; S.tab = "roadmap"; render(); flash(id);
      toast(`Swapped in ${EC[id].name}`, true); return;
    }
    if (a === "add") {
      const y = EC[id].year;
      if (S.years[y].filter(x => x !== "GOAL").length >= 3) { toast(`${y}th grade already has 3 ECs. Remove one first.`); return; }
      snapshot(); S.years[y].push(id); S.tab = "roadmap"; render(); flash(id);
      toast(`Added ${EC[id].name} to ${y}th grade`, true); return;
    }
    if (a === "undo" && undoState) {
      S = { ...undoState, replacing: null, tab: "roadmap", menu: null };   // back to the roadmap as it was, no swap pending
      undoState = null; render(); $("#toast").classList.remove("show");
    }
  }
  function flash(id) {
    const ring = cam.querySelector(`[data-item="${id}"] .ring`);
    if (!ring) return;
    ring.closest(".item").scrollIntoView({ block: "nearest", inline: "nearest" });
    if (!reduced.matches) ring.animate([{ opacity: 0 }, { opacity: 1, offset: .2 }, { opacity: 1, offset: .7 }, { opacity: 0 }], { duration: 1800, easing: EASE });
  }
  stage.addEventListener("click", e => {
    if (mode !== "play") return;
    const tab = e.target.closest("[data-tab]");
    if (tab) return act("tab", tab.dataset.tab);
    const b = e.target.closest("[data-act]");
    if (!b) { if (S.menu) { S.menu = null; render(); } return; }
    act(b.dataset.act, b.dataset.id, b);
  });
  $("#toast").addEventListener("click", e => { const b = e.target.closest('[data-act="undo"]'); if (b && mode === "play") act("undo"); });
  stage.addEventListener("keydown", e => {
    if (mode !== "play") return;
    if (e.key === "Escape" && S.menu) { const id = S.menu; S.menu = null; render(); const m = stage.querySelector(`[data-key="more-${id}"]`); m && m.focus(); }
    if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && e.target.closest(".tab")) {
      act("tab", S.tab === "roadmap" ? "explore" : "roadmap"); stage.querySelector(`#tab-${S.tab}`).focus();
    }
  });

  // ---------- Controls ----------
  pauseBtn.addEventListener("click", () => setPaused(!userPaused));
  skipBtn.addEventListener("click", () => { if (mode === "video") enterPlay(); });
  replayBtn.addEventListener("click", () => {
    mode = "video"; started = true; userPaused = false;
    stage.classList.add("video"); stage.classList.remove("play"); stage.inert = true;
    hint.classList.remove("show"); replayBtn.hidden = true; pauseBtn.hidden = false; skipBtn.hidden = false; setPaused(false);
    vp.scrollTo(0, 0);
    buildVideo(0);
  });
  const io = new IntersectionObserver(([e]) => {
    inView = e.isIntersecting;
    if (inView && !started) started = true;            // the video starts the first time it's in view
    sync();
  }, { threshold: 0.4 });
  io.observe(stage);
  document.addEventListener("visibilitychange", sync);
  let rz, lastW = 0, disposed = false;
  const onResize = () => {
    clearTimeout(rz);
    rz = setTimeout(() => {
      if (disposed || stage.clientWidth === lastW) return;
      lastW = stage.clientWidth;
      if (mode === "video") { const t = anims.length ? (anims[0].currentTime || 0) / 1000 : 0; buildVideo(t); }
      else { setLayout(); render(); }
    }, 150);
  };
  addEventListener("resize", onResize);

  const ready = document.fonts ? document.fonts.ready : Promise.resolve();
  ready.then(() => {
    if (disposed) return;
    lastW = stage.clientWidth;
    if (reduced.matches) { enterPlay(); return; }      // no video under reduced motion: straight to the playground
    buildVideo(0);
  });

  return function cleanup() {
    disposed = true; mode = "gone";
    anims.forEach(a => a.cancel()); anims = [];
    io.disconnect(); document.removeEventListener("visibilitychange", sync); removeEventListener("resize", onResize);
    clearTimeout(rz); clearTimeout(toastTimer);
    root.innerHTML = "";
  };
}
