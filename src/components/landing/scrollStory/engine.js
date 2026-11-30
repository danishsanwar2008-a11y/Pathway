// The landing scroll story: a WebGL2 spacetime lattice + DOM overlays, driven by scroll.
// Ported from the founder-approved mockup (public/mockups/scroll-story.html). mountScrollStory() returns a cleanup.
import { STORY_MARKUP } from "./markup";
export function mountScrollStory(root, { ecCount = 610, onBuild } = {}) {
  const $ = (s, r = root) => r.querySelector(s);
  const $$ = (s, r = root) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = u => u * u * (3 - 2 * u);
  const sstep = (a, b, x) => ease(clamp((x - a) / (b - a)));
  const window4 = (p, a, b, c, d) => sstep(a, b, p) * (1 - sstep(c, d, p));   // rise a→b, hold, fall c→d
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  root.innerHTML = STORY_MARKUP;
  if (reduced) root.classList.add("reduced");
  const freezeP = null;                                  // (the mockup's ?p= review freeze isn't needed on the live page)

  // ---------- Content ----------
  const CUES = [   // the founder's lines (storyData.js), re-timed for this story
    ["Your future doesn’t start with a major.", 0.015, 0.09],
    ["It starts with what you choose to explore.", 0.095, 0.17],
    ["Thousands of extracurriculars exist.", 0.18, 0.255],
    ["More options don’t mean better direction.", 0.26, 0.33],
    ["You don’t need 200 extracurriculars.", 0.335, 0.385],
    ["You need the right ones.", 0.39, 0.43],
    ["In the right order.", 0.435, 0.475],
    ["For you.", 0.48, 0.51],
    ["That’s what Pathway builds.", 0.515, 0.555],
    ["Your path is taking shape.", 0.665, 0.70],
    [`${ecCount} real programs. Pick the ones you want.`, 0.855, 0.935, "side"],
    ["Ready to build your roadmap?", 0.955, 1.5],
  ];
  // The library wall: real ECs from data/batch-* (names only), never repeated.
  const LIB_NAMES = ["JA Company Program","Yale Young Global Scholars","Interlochen Arts Camp","The Concord Review","C-SPAN StudentCam","MIT PRIMES","FIRST Tech Challenge","CyberPatriot","The Congressional Award","Tri-M Music Honor Society","Notre Dame Summer Scholars","Emory Pre-Med Institute","First Tee","National Economics Challenge","Close Up Washington","RISD Pre-College","Iowa Young Writers' Studio","NFFTY","Davidson Fellows Scholarship","FIRST LEGO League Challenge","CyLab Security Academy","Key Club International","Jimmy Awards","Brown Pre-College Programs","Health Care Career Exploring","USA Fencing Junior Olympics","The Stock Market Game","Yale Model United Nations","SAIC Early College Program","National Latin Exam","CSPA Gold Circle Awards","National Science Bowl","SkillsUSA","Girls Who Code Clubs","Girl Scout Gold Award","Youth America Grand Prix","Kennedy-Lugar YES Abroad","Youth Mental Health Academy","USA Climbing Youth Series","Young Entrepreneurs Academy","Summer Law & Trial Institute","Pratt Institute PreCollege","The World Scholar's Cup","Youth Radio","NCF-Envirothon","SeaPerch","Kode With Klossy","Coca-Cola Scholars Program","Sphinx Competition","LEDA Scholars Program","Apprenticeship in Medicine","TOPSoccer Buddy Volunteer","Wharton Moneyball Academy","Princeton Model Congress","National Art Honor Society","National Spanish Exam","Camp Cronkite","AAPT PhysicsBowl","NASA HUNCH","Technovation Girls","National Honor Society","MTNA Student Competitions","U.S. Naval Sea Cadet Corps","NYLF Medicine & Health Care","U.S. Youth Championship","High School Fed Challenge","Model Congress at Penn","Ringling College PreCollege","National French Contest","Scholastic Kids Press","COSMOS","ACE Mentor Program","Hack Club","National Beta Club","From the Top Fellowship","4-H","PHocus Summer Experience","Jr. Iditarod","JA Titan","Harvard Model United Nations","CalArts CAP Photography Lab","Polyphony Lit","Project Soapbox","Toshiba/NSTA ExploraVision","Lemelson-MIT InvenTeams","Inspirit AI Scholars","Girl Up","Berklee Summer Programs","GENIUS Olympiad","Ted R. Lilley CURE Program","USTA Junior Team Tennis","Babson Academy Summer Study","Model Arab League","SCAD Rising Star","VFW Voice of Democracy","AAJA JCamp","PRIMES-USA","Destination Imagination","Carnegie Mellon AI Scholars","The Paradigm Challenge","GRAMMY Camp","NOLS Teen Expeditions","METEOR Summer Program","Students Run LA","Economics for Leaders","YMCA Youth and Government","National PTA Reflections","Poetry Out Loud","Youth FX Summer Program","Yulia's Dream","Odyssey of the Mind","US Cyber Games","DoSomething","Music for All Summer Camp","Academic WorldQuest","Achilles Kids","Entrepreneurship Academy","IGNITE High School Chapters","Doodle for Google","Teen Ink","Teen Summer Film Camp","AwesomeMath Summer Program","NASA OSTEM Internships","National Cyber League","Schoolhouse.world","Meadowmount School of Music","US Geography Championships","YouthLine Volunteer Program"];
  LIB_NAMES.push(...["Samsung Solve for Tomorrow","National Youth Science Camp","Pioneer Research Institute","Polygence","Berkeley Math Tournament","Stanford Math Tournament","BEST Robotics","RoboCupJunior USA","WPI Frontiers","StellarXplorers","Future City High School","SWENext","NSBE Jr.","Purple Comet! Math Meet","Euclid Mathematics Contest","Girls Who Code Pathways","The Diana Award","FCCLA","Keystone Club","Peace First Grants","Generation Citizen","SADD Chapters","Bezos Scholars Program","SEO Scholars","Sejong Writing Competition","AMIGOS Summer Programs","Global Glimpse","Write the World","Shared Worlds","National Youth Poet Laureate","Leangap Summer Program","Euro Challenge","Sphinx Performance Academy","Summer Jazz Academy","BMI Composer Awards","Luna Lab Fellowship","Young Playwrights Festival","UNCSA Drama Summer Intensive","Builders Club","Leo Clubs","Junior Civitan International","Youth Volunteer Corps","Youth Conservation Corps","CoCoRaHS","Missing Maps","Citizen Archivist","The National Map Corps","Project FeederWatch","National German Exam","National Japan Bowl","National Italian Exam","National Greek Exam","Olympiada of Spoken Russian","NASEF Scholastic Esports","Hope Squad","Young Marines","Youth Documentary Workshop","KQED Youth Media Challenge","Biodesign Challenge","Expanding the Walls","embARC Summer Design Academy","NC State Design Camp","CIM Summer Institute","Lockheed Martin Code Quest","Lockheed Martin CYBERQUEST","MIT Battlecode","Bebras Computing Challenge","CodeDay Labs","Mission Bit Coding Classes","WAICY","Changemakers in Computing","National Robotics League","World Robot Olympiad USA","Hudson Data Jam Competition","Data Science Academy","Code Club","eCYBERMISSION","The Curieux Review","DAPCEP","AFRL Scholars Program","Teen CERT","Citywide Poets","Loft Young Writers Program","Bloomberg Arts Internship","Teen Climate Communicators","EAA Young Eagles","EAA Air Academy","KidWind Challenge"]);
  // Typing "space" matches these three (by name); the third is the one picked.
  const LIB_MATCH = ["Genes in Space", "Cubes in Space", "International Space Settlement Design Competition"];
  const SEARCH = "space";
  const LABELS = ["Robotics", "Research", "Internship", "Debate", "Volunteering", "Business", "Competition", "Leadership", "Coding", "Music", "Art", "Writing",
    "Sports", "Model UN", "Hackathon", "Tutoring", "Science Olympiad", "Film", "Startup", "Lab Assistant", "Math Circle", "Journalism", "Theater", "Mentorship"];
  const RIGHT = ["Science Olympiad", "Math Circle", "Coding", "Lab Assistant", "Research", "Writing"];   // in order
  const QUIZ = [   // real wording from src/lib/quizData.js
    ["Question 1", "What grade are you in?", "9th"],
    ["Question 3", "Which field is closest to the direction you have in mind?", "Science / Research"],
    ["Question 11", "How much could you realistically spend on a single opportunity?", "Up to $500"],
    ["Question 13", "What’s a goal you’re working toward in high school?", "Build an independent research project and enter it in ISEF"],
  ];
  const flag = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 14V2.5"/><path d="M3.5 3h8.5l-2 3 2 3H3.5"/></svg>';
  const YEARS = [   // real ECs and facts from data/batch-*
    { y: "9th grade", items: [["NO", "National Ocean Sciences Bowl", "Center for Ocean Leadership · Cost not verified", "Foundation"], ["EW", "Exoplanet Watch", "NASA · Free", "Foundation"]] },
    { y: "10th grade", items: [["GS", "Genes in Space", "Genes in Space · Cost not verified", "Development"], ["JA", "The Junior Academy", "New York Academy of Sciences · Free", "Development"],
      ["IS", "International Space Settlement Design Competition", "Space Settlement Design Competitions · $50", "Added", "added"]] },
    { y: "11th grade", items: [["JS", "Junior Science and Humanities Symposium", "U.S. Department of Defense sponsored · Cost not verified", "Selective"], ["GOAL", "Build an independent research project and enter it in ISEF", "Your goal", ""]] },
    { y: "12th grade", items: [["WS", "Winship Summer Scholars Research Program", "Winship Cancer Institute, Emory · Stipend", "Selective"]] },
  ];
  const narrow = () => innerWidth < 720;

  // Deterministic scatter (same every load)
  function rng(seed) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  // ---------- Build the DOM overlays ----------
  $("#cues").innerHTML = CUES.map(([t, , , side]) => `<p class="cue${side ? " side" : ""}">${t}</p>`).join("");
  $("#searchPh").textContent = `Search ${ecCount} ECs`;
  const cueEls = $$(".cue");
  let chips = [];
  function buildChips() {
    const r = rng(20261129), n = narrow() ? 14 : 24;
    const labels = narrow() ? [...RIGHT, ...LABELS.filter(l => !RIGHT.includes(l)).slice(0, n - RIGHT.length)] : LABELS;
    // Four places for every card (the rearranging from the original story, now in 3D):
    // scattered through the lattice → a neat grid → one of three lanes → (the right six) an ordered row.
    const nar = narrow();
    const cols = nar ? 3 : 6, colW = nar ? 2.6 : 2.7;
    const gCols = nar ? 3 : 6, gW = nar ? 2.1 : 2.65;
    const perLane = Math.ceil(labels.length / 3);
    const order = labels.map((_, i) => i).sort((a, b) => ((a * 7919) % 24) - ((b * 7919) % 24));   // fixed shuffle
    $("#chips").innerHTML = labels.map(l => `<div class="billboard chip${RIGHT.includes(l) ? " right" : ""}">${l}</div>`).join("");
    chips = $$("#chips .chip").map((el, i) => {
      const label = labels[i], k = RIGHT.indexOf(label), slot = order.indexOf(i);
      const col = slot % cols, band = Math.floor(slot / cols);
      const gc = i % gCols, gr = Math.floor(i / gCols);
      const lane = i % 3, li = Math.floor(i / 3);        // three columns, like the original story's lanes
      return { el, k, w: el.offsetWidth, seed: r(),
        home: [(col - (cols - 1) / 2) * colW + (r() - 0.5) * 0.8, 0.6 + ((col + band) % 4) * 0.95 + (r() - 0.5) * 0.4, -8 - band * 4 - (r() - 0.5) * 1.5],
        grid: [(gc - (gCols - 1) / 2) * gW, 4.0 - gr * 0.95 + (nar ? 0.5 : 0), -12],
        lane: [(lane - 1) * (nar ? 2.4 : 4.2), 4.3 - li * (nar ? 0.62 : 0.72), -12 - Math.abs(lane - 1) * 1.2],
        away: [(r() < .5 ? -1 : 1) * (9 + r() * 6), 4 + r() * 4, -16 - r() * 10],
        row: k >= 0 ? [lerp(nar ? -3.0 : -5, nar ? 3.0 : 5, k / (RIGHT.length - 1)), 2.0, -11.5] : null };
    });
  }
  $("#quiz").innerHTML = QUIZ.map(([n, q, a]) => `<div class="billboard qcard"><small>${n}</small><h3>${q}</h3>
    <span class="ans"><svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5l3.2 3.2L14 5.8"/></svg>${a}</span></div>`).join("");
  const quizEls = $$("#quiz .qcard");
  const QZ = [-30, -52, -74, -96];
  $("#slides").innerHTML = YEARS.map((Y, i) => `<article class="slide"><div class="eyebrow">Year ${i + 1} of 4</div><h3><i></i>${Y.y}</h3>
    ${Y.items.map(([lg, nm, mt, st, add], j) => lg === "GOAL"
      ? `<div class="ec goal" data-j="${j}"><span class="logo">${flag}</span><div><div class="mt">${mt}</div><div class="nm">${nm}</div></div></div>`
      : `<div class="ec${add ? " added" : ""}" data-j="${j}" ${add ? "hidden" : ""}><span class="logo">${lg}</span><div><div class="nm">${nm}</div><div class="mt">${mt}</div></div><span class="st">${st}</span></div>`).join("")}</article>`).join("");
  const slideEls = $$("#slides .slide");
  const addedEc = $("#slides .ec.added");

  // ---------- The library: every EC a book on a wall of shelves that curves away to the horizon ----------
  const SPINE = [["hsl(var(--card))", "hsl(var(--ink))"], ["hsl(var(--ink))", "hsl(var(--bg))"], ["hsl(var(--champagne))", "hsl(var(--ink))"],
    ["hsl(var(--gold-deep))", "hsl(var(--background))"], ["hsl(var(--border))", "hsl(var(--ink))"], ["hsl(var(--muted-foreground))", "hsl(var(--background))"], ["hsl(var(--bg))", "hsl(var(--ink))"]];
  let matchEls = [], pickEl = null;
  function buildLibrary() {
    const r = rng(7041), names = LIB_NAMES; let ni = 0;
    const NEAR = 13, FAR = 175, GAP = 0.035, SEG_H = 1.1;
    // a shelf segment sits flat along the curve at distance s, bottom edge on the shelf at height y
    const place = (s, y) => { const [x, z] = wallPt(s); return `translate3d(${(x * U3).toFixed(1)}px, ${(-(y + SEG_H) * U3).toFixed(1)}px, ${(z * U3).toFixed(1)}px) rotateY(${wallAng(s).toFixed(4)}rad)`; };
    let wall = "", hl = "";
    for (let row = 0; row < ROWS; row++) {
      const y = ROW_Y(row), ms = MATCHES.filter(m => m.row === row);
      let s = 0.6;
      // near the viewer: real EC names on the spines
      while (s < NEAR) {
        const s0 = s; let books = "", len = 0;
        while (len < 3.2 && s < NEAR && !ms.some(m => m.s >= s && m.s < s + 0.6)) {
          const w = 0.36 + r() * 0.2, h = 0.82 + r() * 0.22, [bg, fg] = SPINE[Math.floor(r() * SPINE.length)];
          books += `<span class="book" style="width:${(w * U3).toFixed(0)}px;height:${(h * U3).toFixed(0)}px;background:${bg};color:${fg}">${names[ni++ % names.length]}</span>`;
          len += w + GAP; s += w + GAP;
        }
        if (books) wall += `<div class="shelf" style="width:${(len * U3).toFixed(0)}px;transform:${place(s0, y)}">${books}</div>`;
        const m = ms.find(m => m.s >= s && m.s < s + 0.6);
        if (m) {   // a "space" book stands on its own, so it can glow and be pulled out
          const w = 0.5, h = 1.0;
          hl += `<div class="shelf solo" data-m="${m.m}" style="width:${w * U3}px;transform:${place(s, y)}"><span class="book" style="width:${w * U3}px;height:${h * U3}px;background:hsl(var(--card));color:hsl(var(--ink))"><i class="glow"></i>${LIB_MATCH[m.m]}</span></div>`;
          s += w + GAP; ms.splice(ms.indexOf(m), 1);
        }
      }
      // farther on: too small to read, so plain spines, fading as the wall runs to the horizon
      while (s < FAR) {
        const L = 6 + r() * 2; const stops = []; let x = 0;
        while (x < L * U3) {
          const w = (0.34 + r() * 0.22) * U3, bg = SPINE[Math.floor(r() * SPINE.length)][0];
          stops.push(`${bg} ${x.toFixed(0)}px ${(x + w).toFixed(0)}px`, `transparent ${(x + w).toFixed(0)}px ${(x + w + 3).toFixed(0)}px`);
          x += w + 3;
        }
        const op = clamp(1.1 - s / 150, 0.06, 1);
        wall += `<div class="shelf far" style="width:${(L * U3).toFixed(0)}px;opacity:${op.toFixed(2)};transform:${place(s, y)};background:linear-gradient(90deg, ${stops.join(",")}) bottom / 100% ${(0.92 * U3).toFixed(0)}px no-repeat"></div>`;
        s += L + 0.05;
      }
    }
    $("#wall3d").innerHTML = wall; $("#hl3d").innerHTML = hl;
    matchEls = $$("#hl3d .solo").map(el => ({ el, m: +el.dataset.m, glow: $(".glow", el), base: el.style.transform }));
    pickEl = matchEls.find(x => x.m === 2);
  }

  // ---------- The world: camera, ball, warp (all keyed to story progress p) ----------
  // Space is a lattice in every direction; the year stops hang on a gold path at height YY, depth YZ.
  const YX = [-6, -2, 2, 6], YY = 1.0, YZ = -140;
  const SC = [0.705, 0.745, 0.785, 0.825], SL = 0.04;   // when each year slide is centred, and the gap between them
  // The library: one wall of shelves on the left that starts beside you and curves away to the horizon.
  const LZ = -150, U3 = 100;                                   // where the shelves begin; CSS px per world unit in the 3D layer
  const wallX = s => -3.4 + 4.0 * (1 - Math.exp(-s / 30));     // starts beside you, then curves in across the space as it recedes
  const wallPt = s => [wallX(s), LZ - s];                        // [x, z] at distance s along the wall
  const wallAng = s => { const a = wallPt(s), b = wallPt(s + 0.01), tx = b[0] - a[0], tz = b[1] - a[1], l = Math.hypot(tx, tz); return Math.atan2(-tz / l, tx / l); };
  const ROWS = 7, ROW_Y = r => -1.4 + r * 1.25;                // bottom of each shelf: towering above and below eye level
  const MATCHES = [{ row: 2, s: 4.4, m: 0 }, { row: 3, s: 7.6, m: 2 }, { row: 4, s: 10.6, m: 1 }];   // the three "space" books; m 2 is picked
  const PICK = MATCHES[1];
  const pickAng = wallAng(PICK.s), pickNorm = [Math.sin(pickAng), Math.cos(pickAng)];   // the shelf's face points this way (x, z)
  const pickBase = wallPt(PICK.s);
  const PICK_AT = [pickBase[0] + pickNorm[0] * 1.6, ROW_Y(PICK.row) + 0.5, pickBase[1] + pickNorm[1] * 1.6];   // where it hovers once pulled out
  const CAM = [
    { p: 0.00, pos: [3.6, 2.4, 7.4], tgt: [0, 1.1, 0], fov: 48 },       // a slow orbit around the ball…
    { p: 0.06, pos: [-3.2, 1.6, 7.0], tgt: [0, 1.1, 0], fov: 48 },
    { p: 0.12, pos: [-1.2, 3.4, 6.0], tgt: [0, 1.6, -4], fov: 52 },     // …then up over the cloud of ECs
    { p: 0.22, pos: [1.6, 4.4, 2.2], tgt: [0, 2.0, -12], fov: 56 },
    { p: 0.30, pos: [0, 2.6, 1.0], tgt: [0, 2.2, -12], fov: 56 },
    { p: 0.38, pos: [0, 2.4, 0.0], tgt: [0, 2.2, -12], fov: 56 },
    { p: 0.46, pos: [0, 2.2, -2.5], tgt: [0, 2.0, -12], fov: 56 },
    { p: 0.515, pos: [0, 2.0, -4.5], tgt: [0, 1.8, -14], fov: 60 },
    { p: 0.55, pos: [0, 1.7, -7], tgt: [0, 1.6, -24], fov: 72 },
    { p: 0.655, pos: [0, 1.7, -118], tgt: [0, 1.5, -132], fov: 98 },    // light speed: the lens widens
    // Aimed a little above the stop, so the ball and its ring sit in the lower third, under the slide
    { p: 0.70, pos: [YX[0], 5.2, -128], tgt: [YX[0], 3.9, -137], fov: 52 },
    ...SC.map((p, i) => ({ p, pos: [YX[i], 5.2, -128], tgt: [YX[i], 3.9, -137], fov: 52 })),
    { p: 0.84, pos: [YX[3], 5.2, -128], tgt: [YX[3], 3.9, -137], fov: 52 },
    // into the library: the wall on the left, curving away down the space
    { p: 0.874, pos: [1.3, 2.9, -146.2], tgt: [-0.5, 2.8, -163], fov: 66 },
    { p: 0.925, pos: [1.1, 2.9, -147.6], tgt: [-0.3, 2.8, -165], fov: 66 },
    // pull back to see the whole roadmap
    { p: 0.965, pos: [0, 9.5, -119], tgt: [0, 1.6, -140], fov: 50 },
    { p: 1.00, pos: [0, 9.8, -118.5], tgt: [0, 1.6, -140], fov: 50 },
  ];
  // The ball flies in 3D: up, down, left, right, toward you and away.
  const BALL = [
    { p: 0.00, b: [0, 1.1, 0], m: 1.6 },
    { p: 0.05, b: [1.0, 1.9, 0.8], m: 1.6 },
    { p: 0.10, b: [-1.4, 0.4, -1.8], m: 1.4 },
    { p: 0.16, b: [1.8, 2.6, -4.5], m: 1.0 },
    { p: 0.22, b: [-2.2, 1.0, -8.5], m: 0.8 },
    { p: 0.28, b: [3.8, 5.0, -10.5], m: 0.8 },     // rises above the grid…
    { p: 0.34, b: [0, 5.3, -11], m: 0.9 },
    { p: 0.40, b: [-2.1, 4.9, -11], m: 0.7 },      // …and drops between the lanes
    { p: 0.445, b: [narrow() ? -3.0 : -5, 2.8, -11.2], m: 0.6 },     // skims just above the ordered row
    { p: 0.50, b: [narrow() ? 3.0 : 5, 2.8, -11.2], m: 0.6 },
    { p: 0.53, b: [0, 1.8, -11], m: 0.5 },
    { p: 0.70, b: [YX[0], YY, YZ], m: 1.3 },
    ...SC.map((p, i) => ({ p, b: [YX[i], YY, YZ], m: 1.3 })),
    { p: 0.845, b: [YX[3], YY, YZ], m: 1.3 },
    { p: 0.872, b: [0.5, 3.0, -151], m: 0.9 },                                        // enters the library…
    { p: 0.889, b: [0.1, 3.2, -184], m: 0.7 },                                        // …flies deep down it, toward the horizon…
    { p: 0.903, b: [PICK_AT[0] + 0.9, PICK_AT[1] + 0.9, PICK_AT[2] + 0.4], m: 0.8 },  // …and comes back to the book it found
    { p: 0.94, b: [YX[1], YY, YZ], m: 1.3 },                                          // carries it to 10th grade
    { p: 1.00, b: [YX[1], YY, YZ], m: 1.3 },
  ];
  function sample(list, p, key) {
    let i = 0; while (i < list.length - 2 && p > list[i + 1].p) i++;
    const a = list[i], b = list[i + 1], u = ease(clamp((p - a.p) / (b.p - a.p)));
    const va = a[key], vb = b[key];
    return Array.isArray(va) ? va.map((v, k) => lerp(v, vb[k], u)) : lerp(va, vb, u);
  }
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

  function scene(p, time) {
    const pos = sample(CAM, p, "pos"), tgt = sample(CAM, p, "tgt"), fov = sample(CAM, p, "fov");
    const fwd = norm(sub(tgt, pos)), right = norm(cross(fwd, [0, 1, 0])), up = cross(right, fwd);
    const f = 1 / Math.tan((fov * Math.PI / 180) / 2);
    const warp = window4(p, 0.535, 0.57, 0.635, 0.675);
    let ball = sample(BALL, p, "b"), mass = sample(BALL, p, "m");
    // While the camera is in light speed, the ball leads it.
    const lead = window4(p, 0.53, 0.56, 0.645, 0.69);
    const ahead = [pos[0] + fwd[0] * 3.4, pos[1] + fwd[1] * 3.4 - 0.3, pos[2] + fwd[2] * 3.4];
    ball = ball.map((v, k) => lerp(v, ahead[k], lead));
    ball = [ball[0], ball[1] + Math.sin(time * 1.3) * 0.05, ball[2]];        // a breath of float
    return { pos, fwd, right, up, f, warp, ball, mass };
  }

  // Project a world point to the screen (CSS px). Mirrors the shader's camera exactly.
  let W = innerWidth, H = innerHeight;
  function project(S, P) {
    const v = sub(P, S.pos), z = dot(v, S.fwd);
    if (z < 0.25) return null;
    const ux = S.f * dot(v, S.right) / z, uy = S.f * dot(v, S.up) / z;
    return { x: W / 2 + ux * H / 2, y: H / 2 - uy * H / 2, ppu: S.f * (H / 2) / z, z };
  }

  // ---------- WebGL2 ----------
  const canvas = $("#gl");
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" });
  const VS = `#version 300 es
  in vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`;
  const FS = `#version 300 es
  precision highp float;
  out vec4 o;
  uniform vec2 uRes; uniform vec3 uRo, uFwd, uRight, uUp; uniform float uF, uTime, uWarp, uMass;
  uniform vec3 uBall; uniform vec3 uBallS; uniform vec2 uTail;
  uniform vec3 uBg, uInk, uGold, uGoldDeep, uStreakA, uStreakB;
  uniform float uGridA; uniform vec4 uTrail; uniform float uMarkX[4]; uniform float uMarkOn[4]; uniform float uMarkA, uMarkZ, uMarkY;
  const float CELL = 2.;
  const int LAYERS = 5;
  const vec3 OFF = vec3(.93, .61, .37);    // shifts the lattice off the camera's path so no line sits dead ahead
  float hash(float n){ return fract(sin(n) * 43758.5453); }
  // Grid lines on one lattice plane (minor every cell, major every 4), anti-aliased by screen derivatives
  float gridOn(vec2 c){
    vec2 g = c / CELL; vec2 w = fwidth(g) * 1.2 + 1e-4;
    vec2 a = abs(fract(g - .5) - .5) / w;
    vec2 g4 = g * .25; vec2 w4 = fwidth(g4) * 1.6 + 1e-4;
    vec2 a4 = abs(fract(g4 - .5) - .5) / w4;
    return (1. - min(min(a.x, a.y), 1.)) * .32 + (1. - min(min(a4.x, a4.y), 1.)) * .95;
  }
  void main(){
    vec2 uv = (gl_FragCoord.xy - .5 * uRes) / (.5 * uRes.y);
    vec3 rd = normalize(uFwd * uF + uRight * uv.x + uUp * uv.y);
    vec3 col = uBg;

    // The lattice: planes every CELL along x, y and z. For each family, walk the next few planes the ray
    // crosses; bend each hit point toward the ball (spacetime curving), then draw that plane's grid.
    float ink = 0., gold = 0.;
    vec3 ro3 = uRo + OFF, ball3 = uBall + OFF;
    for (int ax = 0; ax < 3; ax++) {
      float ro = ax == 0 ? ro3.x : ax == 1 ? ro3.y : ro3.z;
      float rv = ax == 0 ? rd.x : ax == 1 ? rd.y : rd.z;
      float s = rv >= 0. ? 1. : -1.;
      float edgeOn = smoothstep(.1, .42, abs(rv));             // planes seen edge-on turn to moiré: let them fade
      float fam = ax == 2 ? 1. - uWarp * .85 : 1.;               // at light speed the cross planes blur away
      float k0 = s > 0. ? floor(ro / CELL) + 1. : ceil(ro / CELL) - 1.;
      for (int i = 0; i < LAYERS; i++) {
        float t = ((k0 + s * float(i)) * CELL - ro) / (rv + s * 1e-5);
        vec3 p = ro3 + rd * t;
        vec3 d = ball3 - p; float r2 = dot(d, d);
        p += d * (uMass / (r2 + 1.4));
        vec2 c = ax == 0 ? p.yz : ax == 1 ? p.xz : p.xy;
        float L = gridOn(c) * exp(-t * .085) * edgeOn * fam;
        float near = exp(-r2 * .085);
        ink += L * (1. - near);
        gold += L * near;
      }
    }
    col = mix(col, uInk, clamp(ink * uGridA, 0., .8));
    col = mix(col, uGold, clamp(gold * uGridA * 2.8, 0., 1.));

    // The year path: a gold line through space with a ring at each stop (lit once the ball arrives)
    float tm = rd.z < -0.01 ? (uMarkZ - uRo.z) / rd.z : -1.;
    if (uMarkA > 0. && tm > 0.) {                      // only when the path is in front of the camera
      float t = tm;
      vec3 p = uRo + rd * t;
      float fog = exp(-t * .04);
      float dy = p.y - uMarkY;
      float inx = smoothstep(uTrail.x - .05, uTrail.x, p.x) * (1. - smoothstep(uTrail.z, uTrail.z + .05, p.x));
      float lw = fwidth(p.y) * 1.6 + 1e-4;
      float trail = (1. - min(abs(dy) / lw, 1.)) + exp(-dy * dy * 10.) * .25;
      col = mix(col, uGold, clamp(trail * inx * uTrail.w * fog, 0., 1.));
      for (int i = 0; i < 4; i++) {
        float rr = length(p.xy - vec2(uMarkX[i], uMarkY));
        float rw = fwidth(rr) * 1.6 + 1e-4;
        float ring = ((1. - min(abs(rr - .72) / rw, 1.)) + exp(-pow((rr - .72) * 7., 2.)) * .3) * (.4 + .6 * uMarkOn[i]);
        col = mix(col, uGold, clamp(ring * uMarkA * fog, 0., 1.));
      }
    }
    // Light speed: streaks rushing out from the centre
    if (uWarp > .001) {
      float r = length(uv); float ang = atan(uv.y, uv.x) / 6.2831853 + .5;
      float N = 110.; float id = floor(ang * N); float h = hash(id), h2 = hash(id + 17.3);
      float head = fract(h2 + uTime * (.5 + h * 1.4)) * 2.4;
      float len = .06 + uWarp * (.5 + h * .7);
      float s = smoothstep(head - len, head, r) * (1. - smoothstep(head, head + .015, r));
      float aw = abs(fract(ang * N) - .5); float thin = 1. - smoothstep(.04, .2, aw);
      float st = s * thin * step(.42, h) * smoothstep(.08, .45, r) * uWarp;
      col = mix(col, mix(uStreakA, uStreakB, h2), clamp(st * .85, 0., 1.));
      // light gathering at the point you're flying toward
      col = mix(col, uGold, exp(-r * r * 9.) * uWarp * .32);
      col = mix(col, mix(uBg, vec3(1.), .6), exp(-r * r * 40.) * uWarp * .5);
    }
    // The ball: a comet tail, a glow, then a lit sphere
    vec2 fp = gl_FragCoord.xy; vec2 bc = uBallS.xy; float R = uBallS.z;
    float tl2 = dot(uTail, uTail);
    if (tl2 > 4.) {
      vec2 pa = fp - bc; float hh = clamp(dot(pa, uTail) / tl2, 0., 1.);
      float dd = length(pa - uTail * hh); float w = R * (1. - hh) * .95 + .8;
      col = mix(col, uGold, clamp((1. - smoothstep(w * .35, w, dd)) * (1. - hh) * .6, 0., 1.));
    }
    float dist = length(fp - bc);
    col = mix(col, uGold, exp(-pow(dist / (R * 3.), 2.)) * .24);
    // A glossy black ball: dark body, sharp highlight, a gold rim where it turns away from you
    if (dist < R + 1.5) {
      vec2 q = (fp - bc) / R; vec3 n = vec3(q, sqrt(max(0., 1. - dot(q, q))));
      vec3 Lg = normalize(vec3(-.45, .6, .65));
      float dif = clamp(dot(n, Lg), 0., 1.);
      float sp = pow(clamp(dot(reflect(-Lg, n), vec3(0, 0, 1)), 0., 1.), 46.);
      float rim = pow(1. - n.z, 2.6);
      vec3 bcol = vec3(.022) + vec3(.07) * dif * dif + uGold * rim * .95 + vec3(sp) * .9;
      col = mix(col, bcol, smoothstep(R + 1., R - 1., dist));
    }
    o = vec4(col, 1.);
  }`;
  let prog = null, U = {};
  function compile() {
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    ["uRes", "uRo", "uFwd", "uRight", "uUp", "uF", "uTime", "uWarp", "uMass", "uBall", "uBallS", "uTail", "uBg", "uInk", "uGold", "uGoldDeep", "uStreakA", "uStreakB",
     "uGridA", "uTrail", "uMarkX", "uMarkOn", "uMarkA", "uMarkZ", "uMarkY"].forEach(n => U[n] = gl.getUniformLocation(prog, n));
  }
  // The world's colours come from the app's tokens (src/index.css), read once at mount. Light only (founder, Nov 29).
  const tokenRGB = name => {
    const [h, s, l] = getComputedStyle(root).getPropertyValue(name).trim().split(/\s+/).map(parseFloat);
    const S_ = s / 100, L = l / 100, C = (1 - Math.abs(2 * L - 1)) * S_, X = C * (1 - Math.abs(((h / 60) % 2) - 1)), m = L - C / 2;
    const [r, g, b] = h < 60 ? [C, X, 0] : h < 120 ? [X, C, 0] : h < 180 ? [0, C, X] : h < 240 ? [0, X, C] : h < 300 ? [X, 0, C] : [C, 0, X];
    return [r + m, g + m, b + m];
  };
  // Light by default; the story's own switch turns on the app's dark tokens for this section only.
  const GOLD = tokenRGB("--gold"), GOLD_DEEP = tokenRGB("--gold-deep");
  const PAL = {};
  const readPalette = () => {
    const ink = tokenRGB("--foreground"), dark = root.classList.contains("dark");
    PAL.light = dark
      ? { bg: tokenRGB("--background"), ink, grid: .09, sA: tokenRGB("--champagne"), sB: ink }
      : { bg: tokenRGB("--background"), ink, grid: .085, sA: GOLD_DEEP, sB: ink.map(v => Math.min(1, v + 0.1)) };
  };
  readPalette();
  const theme = "light";   // PAL key; its colours follow the switch

  let dpr = 1, renderScale = 1, px = 1;            // px = canvas pixels per CSS pixel
  function sizeCanvas() {
    px = dpr * renderScale;
    canvas.width = Math.round(W * px); canvas.height = Math.round(H * px);
    if (gl) gl.viewport(0, 0, canvas.width, canvas.height);
  }
  function resize() {
    W = innerWidth; H = $("#pin").clientHeight || innerHeight;
    dpr = Math.min(devicePixelRatio || 1, narrow() ? 1 : 1.25);       // the lattice is soft by nature; fewer pixels keeps it smooth
    sizeCanvas();
    buildChips();
    buildLibrary();
    dirty = true;
  }
  // Adaptive resolution: if frames run slow, draw the world at fewer pixels; come back up when there's room.
  let ema = 16, cool = 0;
  function adapt(dt) {
    if (dt <= 0 || dt > 0.2) return;
    ema = ema * 0.9 + dt * 1000 * 0.1; cool -= dt;
    if (cool > 0) return;
    if (ema > 22 && renderScale > 0.6) { renderScale = Math.max(0.6, renderScale - 0.1); sizeCanvas(); cool = 1; }
    else if (ema < 13 && renderScale < 1) { renderScale = Math.min(1, renderScale + 0.1); sizeCanvas(); cool = 2; }
  }

  // ---------- Per frame ----------
  let target = 0, cur = 0, last = performance.now(), time = 0, dirty = true, running = false, prevBall = null, tail = [0, 0];
  function readScroll() {
    const st = $("#story"), r = st.getBoundingClientRect();
    const total = st.offsetHeight - H;
    target = freezeP != null ? freezeP : reduced ? 0.99 : clamp(-r.top / total);   // reduced motion: the finished roadmap, button fully shown
  }
  function draw(now) {
    const rawDt = (now - last) / 1000;
    const dt = Math.min(0.05, rawDt); last = now;
    if (freezeP == null && !reduced) adapt(rawDt);
    const before = cur;
    cur += (target - cur) * (1 - Math.exp(-dt * (freezeP != null || reduced ? 1000 : 6.5)));
    if (Math.abs(target - cur) < 1e-5) cur = target;
    const vel = (cur - before) / Math.max(dt, 1e-3);
    const p = cur;
    const S = scene(p, time);
    const libA = window4(p, 0.848, 0.875, 0.93, 0.95);         // how present the library is
    time += dt * (0.25 + S.warp * 1.8 + Math.min(2, Math.abs(vel) * 8) * S.warp);

    // Ball on screen, and a tail from its recent motion
    const bp = project(S, S.ball);
    let bx = -999, by = -999, br = 0;
    if (bp) { bx = bp.x; by = bp.y; br = clamp(bp.ppu * 0.42, 4, 90); }
    if (prevBall && bp) {
      const vx = bx - prevBall[0], vy = by - prevBall[1];
      tail = [lerp(tail[0], -vx * 5, 0.25), lerp(tail[1], -vy * 5, 0.25)];
    }
    if (S.warp > 0.05) tail = [lerp(tail[0], 0, 0.2), lerp(tail[1], br * 3.2 * S.warp, 0.2)];   // streams back toward the viewer's feet
    const tl = Math.hypot(...tail); if (tl > 260) tail = tail.map(v => v * 260 / tl);
    prevBall = bp ? [bx, by] : null;

    if (gl && prog) {
      const pal = PAL[theme];
      gl.uniform2f(U.uRes, canvas.width, canvas.height);
      gl.uniform3fv(U.uRo, S.pos); gl.uniform3fv(U.uFwd, S.fwd); gl.uniform3fv(U.uRight, S.right); gl.uniform3fv(U.uUp, S.up);
      gl.uniform1f(U.uF, S.f); gl.uniform1f(U.uTime, time); gl.uniform1f(U.uWarp, S.warp); gl.uniform1f(U.uMass, S.mass);
      gl.uniform3fv(U.uBall, S.ball);
      gl.uniform3f(U.uBallS, bx * px, (H - by) * px, br * px);
      gl.uniform2f(U.uTail, tail[0] * px, -tail[1] * px);
      gl.uniform3fv(U.uBg, pal.bg); gl.uniform3fv(U.uInk, pal.ink); gl.uniform3fv(U.uGold, GOLD); gl.uniform3fv(U.uGoldDeep, GOLD_DEEP);
      gl.uniform3fv(U.uStreakA, pal.sA); gl.uniform3fv(U.uStreakB, pal.sB);
      gl.uniform1f(U.uGridA, pal.grid * (1 - S.warp * 0.35));
      // Trail and year stops appear on arrival
      const arrive = sstep(0.67, 0.71, p);
      // once all four years are visited the path stays complete, wherever the ball goes next
      const trailEnd = p >= SC[3] - 0.005 ? YX[3] : Math.max(YX[0], S.ball[0]);
      gl.uniform4f(U.uTrail, YX[0], YZ, trailEnd, arrive);
      gl.uniform1fv(U.uMarkX, YX); gl.uniform1fv(U.uMarkOn, SC.map(c => p >= c - 0.012 ? 1 : 0));
      gl.uniform1f(U.uMarkA, arrive * (1 - libA * 0.9)); gl.uniform1f(U.uMarkZ, YZ); gl.uniform1f(U.uMarkY, YY);   // the year path steps back while you're in the library
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    // Cues: one line at a time
    CUES.forEach(([, a, b], i) => {
      const k = window4(p, a, a + 0.018, b - 0.018, b);
      const el = cueEls[i];
      el.style.opacity = k.toFixed(3);
      el.style.transform = `translateX(-50%) translateY(${((1 - k) * (p < a + 0.02 ? 18 : -18)).toFixed(1)}px)`;
    });

    // EC cards: scattered through space → snap into a neat grid → sort into three lanes →
    // the rest leave → the right six line up in order (the ball then flies along them)
    const appear = sstep(0.125, 0.2, p);
    const toGrid = sstep(0.27, 0.31, p);        // the grid holds for a beat before the lanes
    const toLane = sstep(0.35, 0.39, p);
    const leave = sstep(0.39, 0.43, p);
    const toRow = sstep(0.41, 0.455, p);
    const gone = sstep(0.53, 0.56, p);
    const mix3 = (a, b, t) => a.map((v, k) => lerp(v, b[k], t));
    for (const c of chips) {
      let P = c.home.slice();
      P[1] += Math.sin(time * 0.8 + c.seed * 9) * 0.08 * (1 - toGrid);
      P = mix3(P, c.grid, toGrid);
      P = mix3(P, c.lane, toLane);
      P = c.k >= 0 ? mix3(P, c.row, toRow) : mix3(P, c.away, leave);
      const q = project(S, P);
      let op = appear * sstep(0, 0.6, appear * 1.6 - c.seed * 0.6);
      op *= c.k >= 0 ? 1 - gone : 1 - leave;
      if (!q || op < 0.01) { c.el.style.opacity = "0"; continue; }
      const sc = clamp(q.ppu * 1.5 / 130, 0.05, 1.4);     // same size at the same depth, whatever the word
      op *= clamp((sc - 0.12) * 4) * clamp((q.z - 2.2) / 2.5) * (0.55 + 0.45 * clamp(1 - (q.z - 8) / 22));   // far ones softer, never huge
      c.el.style.opacity = op.toFixed(3);
      c.el.style.transform = `translate3d(${q.x.toFixed(1)}px, ${q.y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${sc.toFixed(3)})`;
    }

    // Quiz questions during light speed: each one catches up with you, rides alongside long enough
    // to read, then whips past. Distance d is measured from the camera along its line of flight.
    const QC = [0.566, 0.59, 0.614, 0.638], HOLD = 0.02;
    quizEls.forEach((el, i) => {
      const inWarp = window4(p, 0.545, 0.556, 0.652, 0.666);
      const c = QC[i], h0 = c - HOLD / 2, h1 = c + HOLD / 2;
      const d = p < h0 ? 4.6 + (h0 - p) * 2600            // far ahead, closing fast
              : p < h1 ? lerp(4.6, 3.7, (p - h0) / HOLD)   // riding alongside: barely moving
              : 3.7 - (p - h1) * 700;                       // released: it whips past
      const side = i % 2 ? 1.3 : -1.3, lift = i % 2 ? 0.45 : 0.0;
      const P = [0, 1, 2].map(j => S.pos[j] + S.fwd[j] * d + S.right[j] * side + S.up[j] * lift);
      const q = project(S, P);
      if (!q || inWarp < 0.01) { el.style.opacity = "0"; return; }
      const w = el.offsetWidth || 420;
      const sc = q.ppu * 3.0 / w;
      const op = inWarp * sstep(0.18, 0.42, sc) * (1 - sstep(1.25, 1.6, sc));
      el.style.opacity = op.toFixed(3);
      el.style.transform = `translate3d(${q.x.toFixed(1)}px, ${q.y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${Math.min(sc, 1.6).toFixed(3)})`;
    });

    // Year slides push each other out, then gather into the whole roadmap
    const over = sstep(0.935, 0.965, p);
    const nar = narrow();
    addedEc.hidden = p < 0.932;                              // the pick joins 10th grade as the roadmap assembles
    const sw = slideEls[0].offsetWidth, shh = Math.max(...slideEls.map(s => s.offsetHeight));
    slideEls.forEach((el, i) => {
      const t = (p - SC[i]) / SL;                         // 0 when this year is centred
      const inn = i === 0 ? sstep(-0.55, -0.15, t) : sstep(-0.75, -0.25, t);
      const out = sstep(0.25, 0.75, t);                   // even 12th grade steps aside for the library
      let x = (1 - inn) * 0.75 - out * 0.75, ry = (1 - inn) * -34 + out * 34, z = -(1 - inn) * 260 - out * 260, op = inn * (1 - out), y = (1 - inn) * (i === 0 ? 0.12 : 0);
      // overview: four across on wide screens, two by two on phones
      const ox = nar ? ((i % 2) - 0.5) * 1.04 : (i - 1.5) * 1.04, oy = nar ? (Math.floor(i / 2) - 0.5) * (shh / sw) * 1.04 : 0;
      x = lerp(x, ox, over); y = lerp(y, oy, over); ry = lerp(ry, 0, over); z = lerp(z, 0, over); op = lerp(op, 1, over);
      const scale = lerp(1, nar ? 0.47 : Math.min(0.5, (W * 0.92) / (sw * 4.2)), over);
      // in the assembled roadmap the year cards line up by their top edges
      const lift = lerp(0, 0.04 * H, over) + ((el.offsetHeight - shh) / 2) * scale * over;
      el.style.opacity = op.toFixed(3);
      el.style.transform = `translate(-50%, -50%) translate3d(${(x * sw * scale).toFixed(1)}px, ${(y * sw * scale + lift).toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${ry.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      // the ECs inside rise one after another as the slide arrives
      $$(".ec", el).forEach((ec, j) => {
        const k = Math.max(over, sstep(-0.5 + j * 0.14, -0.12 + j * 0.14, t));
        ec.style.opacity = k.toFixed(3);
        ec.style.transform = `translateY(${((1 - k) * 22).toFixed(1)}px)`;
      });
    });

    // ---- The library: the shelves (real CSS 3D, moved by the same camera), "space" typed, three books glow, one comes to you ----
    const lib = libA;
    const hit = sstep(0.893, 0.903, p);
    const st3 = $("#stage3d"), st3h = $("#stage3dHl");
    if (lib > 0.001) {
      st3.style.visibility = st3h.style.visibility = "visible";
      const persp = S.f * H / 2;                              // the lattice's focal length, in CSS px
      st3.style.perspective = st3h.style.perspective = persp.toFixed(1) + "px";
      const cu = S.pos.map(v => v * U3);
      const t0 = -dot(S.right, cu), t1 = dot(S.up, cu), t2 = dot(S.fwd, cu) + persp;
      const cam3 = `matrix3d(${S.right[0]},${-S.up[0]},${-S.fwd[0]},0,${-S.right[1]},${S.up[1]},${S.fwd[1]},0,${S.right[2]},${-S.up[2]},${-S.fwd[2]},0,${t0.toFixed(2)},${t1.toFixed(2)},${t2.toFixed(2)},1)`;
      const wall3 = $("#wall3d"), hl3 = $("#hl3d");
      wall3.style.transform = cam3; hl3.style.transform = cam3;
      st3.style.opacity = (lib * lerp(1, 0.22, hit)).toFixed(3);        // the shelves dim once the search finds its books
      st3h.style.opacity = lib.toFixed(3);
      for (const x of matchEls) x.glow.style.opacity = hit.toFixed(3);
      if (pickEl) {   // the found book slides out of its shelf toward you
        const out = sstep(0.903, 0.913, p);
        pickEl.el.style.transform = `${pickEl.base} translateZ(${(out * 1.6 * U3).toFixed(1)}px)`;
        pickEl.el.style.opacity = (1 - sstep(0.912, 0.917, p)).toFixed(3);
      }
    } else if (st3.style.visibility !== "hidden") st3.style.visibility = st3h.style.visibility = "hidden";
    // the search bar types "space"
    const search = $("#search"), sOp = window4(p, 0.866, 0.878, 0.925, 0.94);
    search.style.opacity = sOp.toFixed(3);
    search.style.transform = `translateX(-50%) translateY(${((1 - sOp) * -10).toFixed(1)}px)`;
    const typed = SEARCH.slice(0, Math.round(sstep(0.879, 0.892, p) * SEARCH.length));
    $("#searchText").textContent = typed; $("#searchPh").style.display = typed ? "none" : "";
    $("#searchCaret").style.opacity = typed && p < 0.894 ? "1" : "0";
    // the pick pulls out of the wall, gets added, then heads for 10th grade
    const pick = $("#pick"), ph = pick.offsetHeight;
    const pullOut = sstep(0.913, 0.922, p), leave2 = sstep(0.932, 0.95, p);
    const pOp = sstep(0.911, 0.916, p) * (1 - leave2);
    const pickQ = project(S, PICK_AT);
    if (pOp > 0.001 && pickQ) {
      const fromSc = pickQ.ppu * 1.0 / ph;                      // starts the size of the book it came from
      const cx = narrow() ? W / 2 : W * 0.68;                  // it lands in the open space beside the shelves
      let x = lerp(pickQ.x, cx, pullOut), y = lerp(pickQ.y, H * 0.6, pullOut), s = lerp(fromSc, 1, pullOut);
      x = lerp(x, W / 2, leave2); y = lerp(y, H * 0.7, leave2); s = lerp(s, 0.35, leave2);
      pick.style.opacity = pOp.toFixed(3);
      pick.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${s.toFixed(3)})`;
    } else pick.style.opacity = "0";
    const added = sstep(0.922, 0.928, p);
    $("#pickAdd .go").style.opacity = (1 - added).toFixed(3); $("#pickAdd .done").style.opacity = added.toFixed(3);
    $("#pickAdd").style.transform = `scale(${(1 - 0.04 * window4(p, 0.917, 0.92, 0.922, 0.925)).toFixed(3)})`;

    const cta = $("#cta"), ck = sstep(0.962, 0.985, p);
    cta.style.opacity = ck.toFixed(3); cta.style.transform = `translateY(${((1 - ck) * 14).toFixed(1)}px)`;
    cta.classList.toggle("live", ck > 0.6); $("a", cta).tabIndex = ck > 0.6 ? 0 : -1;

    // Draw only while something moves: easing toward the scroll, the light-speed jump, or a fresh change.
    const active = Math.abs(target - cur) > 1e-5 || dirty || (S.warp > 0.001 && freezeP == null && !reduced);   // a frozen frame stays still
    dirty = false;
    frames++;
    if (running && active && (visible || freezeP != null) && !disposed) raf = requestAnimationFrame(draw); else running = false;
  }
  let visible = false, frames = 0, raf = 0, disposed = false;
  function kick() { if (!running && !disposed) { running = true; last = performance.now(); raf = requestAnimationFrame(draw); } }

  // ---------- Wire up ----------
  try { if (gl) compile(); } catch (e) { console.warn("Scroll story: shader failed, showing the page without the world:", e); }
  resize(); readScroll(); cur = target;
  const onScroll = () => { readScroll(); if (visible) kick(); };
  const onResize = () => { resize(); readScroll(); kick(); };
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onResize);
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) { dirty = true; kick(); } }, { threshold: 0 });
  io.observe($("#story"));
  // "Build my roadmap" goes through the app's router
  const ctaLink = $("#cta a");
  const onCta = e => { if (onBuild) { e.preventDefault(); onBuild(); } };
  ctaLink.addEventListener("click", onCta);
  if (reduced) { dirty = true; kick(); }

  // Light / Dark switch
  const lookBtns = $$(".ss-look button");
  const onLook = e => {
    const dark = e.currentTarget.dataset.look === "dark";
    root.classList.toggle("dark", dark);
    lookBtns.forEach(b => b.setAttribute("aria-pressed", String((b.dataset.look === "dark") === dark)));
    readPalette(); dirty = true; kick();
  };
  lookBtns.forEach(b => b.addEventListener("click", onLook));

  return function cleanup() {
    lookBtns.forEach(b => b.removeEventListener("click", onLook));
    disposed = true; running = false; cancelAnimationFrame(raf);
    removeEventListener("scroll", onScroll); removeEventListener("resize", onResize);
    io.disconnect(); ctaLink.removeEventListener("click", onCta);
    const lose = gl && gl.getExtension("WEBGL_lose_context"); if (lose) lose.loseContext();   // hand the GPU back
    root.innerHTML = ""; root.classList.remove("reduced", "dark");
  };
}
