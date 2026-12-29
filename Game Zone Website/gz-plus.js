/* =====================================================================
   ✨  GAME ZONE PLUS
   Loaded right after Game Zone's main script (index.html) and uses its
   helpers. It adds:
     📊 play stats      what you play, how long and when (kept on this device)
     👤 profile         name, avatar, color, favorite game, profile code, friends
     🔔 notifications   new games, releases, events, Game of the Week, friends, Wrapped
     🚀 releases        admin: schedule a game to come out at an exact moment
     🎉 events          admin: run events with their own look, featured games and a banner
     🎁 Wrapped         every December: your year on Game Zone (the show is in gz-wrapped.js)
   ===================================================================== */
(() => {
  "use strict";
  if (typeof GAMES === "undefined" || typeof VIEW === "undefined") return;

  /* ---------------- small helpers ---------------- */
  const now = () => Date.now();
  const J = (k, d) => { try { const v = JSON.parse(store.get(k)); return v ?? d; } catch { return d; } };
  const S = (k, v) => store.set(k, JSON.stringify(v));
  const ymd = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const md = (d = new Date()) => `${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const gameOf = f => GAMES.find(g => g.file === f);
  const fmtTime = s => { s = Math.round(s || 0); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? `${h}h ${m}m` : m ? `${m} min` : `${s} sec`; };
  const isDec = (d = new Date()) => d.getMonth() === 11;
  const panelOpen = () => !!document.querySelector("#pf-panel.open");

  const css = document.createElement("style");
  css.textContent = `
  .card.rel-hidden { display: none !important; }
  .card.soon, .card.rel-new { order: -2; }
  .card.ev-feat { order: -1; }
  .card.ev-feat .card-inner { box-shadow: 0 0 0 3px var(--ev, var(--cyan)), 0 0 46px var(--ev, var(--cyan)); }
  .badge.evb { background: var(--ev, var(--cyan)); color: #0b0618; }

  /* event banner + December Wrapped banner */
  .gzp-banner { position: relative; overflow: hidden; display: flex; align-items: center; gap: 16px; flex-wrap: wrap; margin: 0 auto 26px; max-width: 980px;
    padding: 16px 18px; border-radius: 20px; border: 1px solid rgba(255,255,255,.14); animation: fade-up .6s both;
    background: linear-gradient(120deg, rgba(0,0,0,.25), rgba(0,0,0,.05)), linear-gradient(120deg, var(--b1), var(--b2)); box-shadow: 0 16px 50px -12px var(--b1); }
  .gzp-banner::after { content: ""; position: absolute; inset: 0; pointer-events: none; background: linear-gradient(110deg, transparent 35%, rgba(255,255,255,.22) 50%, transparent 65%);
    background-size: 250% 100%; animation: gzp-sheen 4.5s ease-in-out infinite; }
  @keyframes gzp-sheen { from { background-position: 150% 0; } to { background-position: -100% 0; } }
  .gzp-banner .ic { font-size: 2.6rem; line-height: 1; animation: bob 2.2s ease-in-out infinite; }
  .gzp-banner .tx { flex: 1 1 260px; min-width: 0; }
  .gzp-banner small { display: block; font-weight: 800; font-size: .72rem; letter-spacing: .18em; text-transform: uppercase; opacity: .9; }
  .gzp-banner h3 { font-size: 1.35rem; line-height: 1.15; margin: 2px 0 3px; }
  .gzp-banner p { font-size: .92rem; opacity: .92; line-height: 1.4; }
  .gzp-banner .chips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
  .gzp-banner .chips button { border: 0; cursor: pointer; font: inherit; font-weight: 800; font-size: .78rem; padding: 6px 11px; border-radius: 999px; background: rgba(0,0,0,.3); color: #fff;
    box-shadow: inset 0 0 0 1px rgba(255,255,255,.25); }
  .gzp-banner .chips button:hover { background: rgba(0,0,0,.45); }
  .gzp-banner .clk { text-align: center; padding: 8px 14px; border-radius: 14px; background: rgba(0,0,0,.3); }
  .gzp-banner .clk small { font-size: .62rem; } .gzp-banner .clk b { font: 700 1.25rem "Fredoka", sans-serif; font-variant-numeric: tabular-nums; }
  .gzp-banner .go { border: 0; cursor: pointer; font: 700 1rem "Fredoka", sans-serif; padding: 12px 20px; border-radius: 999px; color: #1a0b2e; background: #fff; box-shadow: 0 5px 0 rgba(0,0,0,.25); }
  .gzp-banner .go:hover { transform: translateY(-2px); }
  .gzp-banner .x { position: absolute; top: 6px; right: 8px; z-index: 2; border: 0; background: none; color: #fff; opacity: .6; cursor: pointer; font-size: .9rem; }
  #wr-banner { --b1: #ff3d81; --b2: #8b5cff; }
  #wr-banner .gifts { position: absolute; inset: 0; pointer-events: none; }
  #wr-banner .gifts i { position: absolute; bottom: -30px; font-style: normal; font-size: 1.4rem; animation: gzp-rise 7s linear infinite; opacity: .55; }
  @keyframes gzp-rise { to { transform: translateY(-190px) rotate(40deg); opacity: 0; } }

  /* profile button + panel */
  #pf-btn .pf-av { display: inline-grid; place-items: center; width: 1.5em; height: 1.5em; margin: -4px 6px -4px -4px; border-radius: 50%; background: rgba(255,255,255,.14);
    box-shadow: 0 0 0 2px var(--pc, var(--cyan)); text-transform: none; }
  #pf-back { position: fixed; inset: 0; z-index: 44; background: rgba(0,0,0,.5); opacity: 0; pointer-events: none; transition: opacity .25s; }
  #pf-back.open { opacity: 1; pointer-events: all; }
  #pf-panel { position: fixed; top: 0; right: 0; bottom: 0; z-index: 45; width: min(460px, 100vw); display: flex; flex-direction: column;
    background: rgba(14,9,28,.97); border-left: 1px solid rgba(255,255,255,.1); box-shadow: -20px 0 60px rgba(0,0,0,.5);
    transform: translateX(105%); transition: transform .35s cubic-bezier(.2,1,.3,1); }
  #pf-panel.open { transform: none; }
  #pf-panel .pf-body { flex: 1; overflow-y: auto; padding: 14px 16px 40px; display: grid; gap: 12px; align-content: start; }
  .pf-hero { position: relative; display: flex; gap: 14px; align-items: center; padding: 16px; border-radius: 18px; overflow: hidden;
    background: linear-gradient(135deg, var(--pc), rgba(139,92,255,.35)); }
  .pf-hero::before { content: ""; position: absolute; inset: 0; background: radial-gradient(circle at 85% 20%, rgba(255,255,255,.35), transparent 45%); }
  .pf-big { position: relative; flex: 0 0 auto; width: 74px; height: 74px; border-radius: 50%; display: grid; place-items: center; font-size: 42px; background: rgba(0,0,0,.25);
    box-shadow: 0 0 0 3px #fff, 0 8px 24px rgba(0,0,0,.35); cursor: pointer; transition: transform .2s; }
  .pf-big:hover { transform: scale(1.08) rotate(-6deg); }
  .pf-hero .grow { position: relative; min-width: 0; }
  .pf-hero b { display: block; font: 700 1.4rem/1.1 "Fredoka", sans-serif; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .pf-hero small { color: rgba(255,255,255,.85); font-weight: 700; }
  .pf-avs { display: grid; grid-template-columns: repeat(8, 1fr); gap: 4px; }
  .pf-avs button { all: unset; cursor: pointer; text-align: center; font-size: 1.35rem; padding: 4px 0; border-radius: 8px; }
  .pf-avs button:hover, .pf-avs button.on { background: rgba(255,255,255,.12); }
  .pf-code { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
  .pf-code code { flex: 1 1 auto; font: 700 1.15rem ui-monospace, Consolas, monospace; letter-spacing: .06em; padding: 9px 12px; border-radius: 10px; background: #0a0616; color: var(--yellow);
    border: 1px dashed rgba(255,210,63,.5); text-align: center; }
  .pf-stats { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
  .pf-stats div { padding: 10px 12px; border-radius: 12px; background: rgba(255,255,255,.05); }
  .pf-stats b { display: block; font: 700 1.3rem "Fredoka", sans-serif; }
  .pf-stats span { color: var(--muted); font-size: .78rem; font-weight: 700; }
  .pf-top { display: grid; gap: 6px; }
  .pf-top div { position: relative; padding: 7px 10px; border-radius: 9px; overflow: hidden; background: rgba(255,255,255,.05); font-weight: 700; font-size: .88rem; display: flex; justify-content: space-between; gap: 8px; }
  .pf-top div i { position: absolute; inset: 0 auto 0 0; background: var(--c); opacity: .3; }
  .pf-top div span { position: relative; }
  .pf-wr { position: relative; overflow: hidden; padding: 16px; border-radius: 16px; text-align: center; display: grid; gap: 8px; justify-items: center;
    background: linear-gradient(120deg, #ff3d81, #8b5cff 55%, #22e4ff); color: #fff; }
  .pf-wr b { font: 700 1.25rem "Fredoka", sans-serif; }
  .pf-wr .ab { background: #fff; color: #1a0b2e; }
  .pf-fr { display: flex; align-items: center; gap: 10px; padding: 9px 10px; border-radius: 12px; background: rgba(255,255,255,.05); }
  .pf-fr .av { position: relative; width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; font-size: 22px; background: rgba(255,255,255,.08); box-shadow: 0 0 0 2px var(--c, #555); flex: 0 0 auto; }
  .pf-fr .av i { position: absolute; right: -1px; bottom: -1px; width: 12px; height: 12px; border-radius: 50%; background: #666; box-shadow: 0 0 0 2px #120b24; }
  .pf-fr.on .av i { background: #3ddc84; box-shadow: 0 0 0 2px #120b24, 0 0 8px #3ddc84; }
  .pf-fr .grow { flex: 1; min-width: 0; }
  .pf-fr b { display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .pf-fr small { color: var(--muted); font-size: .78rem; }
  .pf-fr.on small { color: #8ff0b8; }
  .pf-note { font-size: .8rem; color: var(--muted); line-height: 1.4; }
  .pf-sw { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 8px 0; border-top: 1px solid rgba(255,255,255,.06); font-weight: 700; font-size: .9rem; }
  .pf-sw:first-of-type { border-top: 0; }
  .pf-sw input { width: 18px; height: 18px; accent-color: var(--pink); }
  .ev-kinds { display: grid; grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); gap: 6px; }
  .ev-kinds button { all: unset; cursor: pointer; padding: 9px 10px; border-radius: 10px; background: rgba(255,255,255,.06); font-weight: 800; font-size: .82rem; text-align: center; border: 2px solid transparent; }
  .ev-kinds button.on { border-color: var(--yellow); background: rgba(255,210,63,.12); }
  .ev-games { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 4px 10px; max-height: 180px; overflow: auto; padding: 4px; }

  /* event looks */
  .ev-crt { position: absolute; inset: 0; pointer-events: none; background: repeating-linear-gradient(0deg, rgba(0,0,0,.18) 0 1px, transparent 1px 3px); mix-blend-mode: multiply; }
  .ev-crt::after { content: ""; position: absolute; inset: 0; background: radial-gradient(ellipse at center, transparent 60%, rgba(0,0,0,.45)); }
  .ev-grid { position: absolute; left: -50%; right: -50%; bottom: -10%; height: 55%; pointer-events: none; opacity: .35; transform: perspective(400px) rotateX(62deg);
    background-image: linear-gradient(var(--pink) 1px, transparent 1px), linear-gradient(90deg, var(--pink) 1px, transparent 1px); background-size: 60px 60px; animation: ev-grid 3s linear infinite; }
  @keyframes ev-grid { to { background-position: 0 60px; } }
  .ev-vignette { position: absolute; inset: 0; pointer-events: none; background: radial-gradient(ellipse at center, transparent 45%, rgba(120,0,0,.45)); animation: ev-pulse 2.4s ease-in-out infinite; }
  @keyframes ev-pulse { 50% { opacity: .55; } }
  .ev-spot { position: absolute; top: -10%; width: 40vmax; height: 120vh; pointer-events: none; opacity: .14; background: linear-gradient(to bottom, #fff, transparent 80%);
    clip-path: polygon(45% 0, 55% 0, 100% 100%, 0 100%); transform-origin: 50% 0; animation: ev-sweep 7s ease-in-out infinite alternate; }
  .ev-spot.r { right: 5%; animation-delay: -3.5s; } .ev-spot.l { left: 5%; }
  @keyframes ev-sweep { from { transform: rotate(-22deg); } to { transform: rotate(22deg); } }
  .ev-sun { position: absolute; top: 6vh; right: 8vw; width: 16vmax; height: 16vmax; border-radius: 50%; pointer-events: none; opacity: .35;
    background: radial-gradient(circle, #fff6b0, #ffb703 55%, transparent 70%); animation: ev-pulse 4s ease-in-out infinite; }
  .ev-planet { position: absolute; top: 8vh; left: 6vw; width: 14vmax; height: 14vmax; border-radius: 50%; pointer-events: none; opacity: .35;
    background: radial-gradient(circle at 35% 35%, #ffd6a5, #e76f51 60%, #5a189a); box-shadow: 0 0 60px rgba(231,111,81,.5); }
  .ev-planet::after { content: ""; position: absolute; left: -30%; right: -30%; top: 44%; height: 12%; border-radius: 50%; border: 3px solid rgba(255,214,165,.7); transform: rotate(-14deg); }
  `;
  document.head.appendChild(css);

  /* =====================================================================
     📊  STATS: what you play, how long and when. Kept on this device only.
     ===================================================================== */
  const ST_KEY = "gz-stats";
  const ST = {
    data: J(ST_KEY, null),
    cur: null, lastTick: 0, dirty: false,
    year(y = new Date().getFullYear()) {
      const d = this.data.y;
      return d[y] || (d[y] = { g: {}, d: {}, v: {}, h: Array(24).fill(0), w: Array(7).fill(0), ses: 0, lng: null, qk: null, first: null,
        rnd: 0, srch: 0, news: 0, cred: 0, eggs: 0, info: 0, ev: [], wr: 0 });
    },
    save() { S(ST_KEY, this.data); this.dirty = false; },
    bump(k, n = 1) { const y = this.year(); y[k] = (y[k] || 0) + n; this.save(); },
    game(f) { const y = this.year(); return y.g[f] || (y.g[f] = { p: 0, s: 0, f: 0, l: 0, dd: [] }); },
    start(file) {
      if (!file || !gameOf(file)) return;
      this.stop();
      const t = now(), g = this.game(file), y = this.year(), day = md();
      g.p++; g.l = t; if (!g.f) g.f = t; if (!g.dd.includes(day)) g.dd.push(day);
      if (!y.first) y.first = { f: file, at: t };
      this.cur = { file, at: t, secs: 0 }; this.lastTick = t;
      this.save(); FR.beat();
    },
    tick() {
      const c = this.cur; if (!c) return;
      const t = now(), dt = Math.min(15, (t - this.lastTick) / 1000); this.lastTick = t;
      if (document.hidden || dt <= 0) return;
      const d = new Date(), y = this.year(), day = md(d), g = this.game(c.file);
      c.secs += dt; g.s += dt;
      y.d[day] = (y.d[day] || 0) + dt; y.h[d.getHours()] += dt; y.w[d.getDay()] += dt;
      this.dirty = true;
    },
    stop() {
      const c = this.cur; if (!c) return;
      this.tick(); this.cur = null;
      const y = this.year();
      y.ses++;
      if (!y.lng || c.secs > y.lng.s) y.lng = { s: Math.round(c.secs), f: c.file, at: c.at };
      if (c.secs >= 5 && c.secs < 60 && (!y.qk || c.secs < y.qk.s)) y.qk = { s: Math.round(c.secs), f: c.file, at: c.at };
      this.save(); FR.beat();
    },
  };
  if (!ST.data || typeof ST.data !== "object" || !ST.data.y) ST.data = { v: 1, since: now(), y: {} };
  {   // this visit counts
    const y = ST.year(), day = md();
    y.v[day] = (y.v[day] || 0) + 1; ST.save();
  }
  setInterval(() => { ST.tick(); }, 5000);
  setInterval(() => { if (ST.dirty) ST.save(); }, 15000);
  addEventListener("pagehide", () => { ST.tick(); ST.save(); });
  document.addEventListener("visibilitychange", () => { ST.tick(); if (document.hidden) ST.save(); });

  // count games played inside the app
  if (window.GZ_PLAYER && typeof GZ_PLAYER.open === "function") {
    const open0 = GZ_PLAYER.open;
    GZ_PLAYER.open = function (file, name) { const r = open0.call(this, file, name); ST.start(file); return r; };
  }
  addEventListener("gz-closed", () => ST.stop());

  // little things that show up in Wrapped
  document.addEventListener("click", e => {
    const t = e.target;
    if (t.closest?.("#random")) ST.bump("rnd");
    else if (t.closest?.("#news-btn")) ST.bump("news");
    else if (t.closest?.("#cr-open")) ST.bump("cred");
    else if (t.closest?.(".info-btn")) ST.bump("info");
    else if (t.closest?.(".s-egg")) ST.bump("eggs");
  }, true);
  $("#search")?.addEventListener("change", e => { if (e.target.value.trim().length >= 2) ST.bump("srch"); });

  /* Save data the games keep themselves: shows which games you tried before stats existed, and fun numbers for Wrapped */
  const SAVES = {
    "lighthouse-9.html": ["lighthouse9-dark"], "pocket-planet.html": ["pocket-planet"], "mainstage.html": ["mainstage-story-v1", "mainstage-set"], "headliner.html": ["headliner-save"], "going-once.html": ["goingonce.best", "goingonce.run"], "room-9-bart.html": ["room9"],
    "dead-miles.html": ["dm_save2", "dm_best"], "five-wilds.html": ["five-wilds-save"], "backyard-to-orbit.html": ["b2o.design", "b2o.records"],
    "monkey-bloom.html": ["monkey-bloom"], "silent-night.html": ["silentnight"], "riftbreakers.html": ["rb-settings"],
    "hexfall.html": ["hexfall-wins"], "parallel-parking-pro.html": ["ppp2"], "word-ladder.html": ["wl.stats"], "logo-sketch.html": ["logosketch-name"], "lemonade-empire.html": ["lemonade-empire-1"], "night-shift.html": ["nightshift"], "passive-aggressive-chess.html": ["pac"], "mow-money.html": ["mowmoney_v2"], "playerbase.html": ["playerbase_v1"],
    "mogul-life.html": ["mogul-life-save-v1"], "midnight-velvet.html": ["mv-casino-v1"], "VoltWheelie.html": ["volt-wheelie-save-v1"], "beatstorm.html": ["bs-stats", "bs-profile"],
    "pixel-front.html": ["pf_profile", "pf_save_v1"], "After Hours.html": ["afterhours.save"], "totally-legit-solutions.html": ["totally-legit-save-v1"],
    "SkyVault.html": ["skyvault_offline_save_v1"], "type-or-sink.html": ["tos_profile", "tos_best"], "classic-arena.html": ["arena-diff", "arena-gfx"],
    "flopfight3d.html": ["flopfight3d-settings"], "iron-atoll.html": ["iron-atoll-save-v1"],
  };
  const raw = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const obj = k => { const r = raw(k); if (r == null) return null; try { return JSON.parse(r); } catch { return r; } };
  const N = v => (typeof v === "number" && isFinite(v) ? v : typeof v === "string" && /^-?\d+(\.\d+)?$/.test(v) ? +v : NaN);
  const pickN = (o, ...ks) => { if (!o || typeof o !== "object") return NaN; for (const k of ks) { const v = N(k.split(".").reduce((a, p) => (a == null ? a : a[p]), o)); if (!isNaN(v)) return v; } return NaN; };
  const cnt = v => (Array.isArray(v) ? v.length : v && typeof v === "object" ? Object.keys(v).length : 0);
  const big = n => n >= 1e9 ? (n / 1e9).toFixed(1) + "B" : n >= 1e6 ? (n / 1e6).toFixed(1) + "M" : n >= 1e4 ? Math.round(n / 1e3) + "K" : Math.round(n).toLocaleString("en-US");
  function triedFromSaves() {
    const out = new Set();
    for (const [f, ks] of Object.entries(SAVES)) if (ks.some(k => raw(k) != null)) out.add(f);
    try { for (let i = 0; i < localStorage.length; i++) if (/^arcade_best_/.test(localStorage.key(i))) out.add("retro-arcade.html"); } catch {}
    const last = store.get("hub-last"); if (last) out.add(last);
    return out;
  }
  function highlights() {
    const H = [], add = (f, text) => { const g = gameOf(f); if (g && text) H.push({ file: f, title: g.title, color: g.color, text }); };
    const n = (v, fn) => (!isNaN(v) && v > 0 ? fn(v) : null);
    { const v = pickN(obj("lighthouse9-dark"), "ch"); add("lighthouse-9.html", n(v > 1 ? v : NaN, k => `🔦 Reached chapter ${k} of Lighthouse 9`)); }
    add("going-once.html", n(pickN(obj("goingonce.best"), "day"), v => `🔨 Kept the storage business going for ${v} day${v === 1 ? "" : "s"}`));
    add("dead-miles.html", n(N(obj("dm_best")), v => `🚗 Best road trip: ${big(v)} points`));
    add("five-wilds.html", n(cnt(obj("five-wilds-save")?.cleared), v => `⚔️ Cleared ${v} wild location${v === 1 ? "" : "s"}`));
    add("backyard-to-orbit.html", n(pickN(obj("b2o.records"), "h"), v => `🚀 Flew a rocket ${v < 1000 ? Math.round(v) + " m" : big(v / 1000) + " km"} high`));
    { const m = obj("monkey-bloom"), v = cnt(m?.best); add("monkey-bloom.html", n(v, k => `🐵 Swung through ${k} jungle level${k === 1 ? "" : "s"}`)); }
    add("silent-night.html", n(pickN(obj("silentnight"), "earned"), v => `🎁 Hauled $${big(v)} of presents`));
    add("hexfall.html", n(N(obj("hexfall-wins")), v => `🔮 Won ${big(v)} wizard duel${v === 1 ? "" : "s"}`));
    add("lemonade-empire.html", n(pickN(obj("lemonade-empire-1"), "served"), v => `🍋 Served ${big(v)} cup${v === 1 ? "" : "s"} of lemonade`));
    { const b = obj("nightshift")?.best, k = Array.isArray(b) ? b.reduce((a, x) => a + (N(x) || 0), 0) : N(b); add("night-shift.html", n(k, v => `📹 Survived ${v} night shift${v === 1 ? "" : "s"}`)); }
    { const p = obj("pac"), own = new Set([...(Array.isArray(p?.sets) ? p.sets : []), ...(Array.isArray(p?.boards) ? p.boards : [])]).size; add("passive-aggressive-chess.html", n(own > 1 ? own : NaN, v => `♟️ Collected ${v} chess themes`)); }
    add("word-ladder.html", n(pickN(obj("wl.stats"), "solved"), v => `🪜 Solved ${big(v)} word ladder${v === 1 ? "" : "s"}`));
    { const m = obj("mowmoney_v2"); add("mow-money.html", n(pickN(m, "level"), v => `🌿 Reached level ${v}${!isNaN(pickN(m, "coins")) ? ` with ${big(pickN(m, "coins"))} coins` : ""}`)); }
    { const p = obj("playerbase_v1"); add("playerbase.html", n(pickN(p, "cash", "money", "netWorth"), v => `📈 $${big(v)} on the trading floor`)); }
    { const m = obj("mogul-life-save-v1"); add("mogul-life.html", n(pickN(m, "money", "cash", "netWorth"), v => `💰 Built a $${big(v)} fortune`)); }
    { const m = obj("mv-casino-v1"); add("midnight-velvet.html", n(pickN(m, "chips", "balance"), v => `🎰 ${big(v)} chips at the casino`)); }
    { const v = obj("volt-wheelie-save-v1"); add("VoltWheelie.html", n(cnt(v?.owned), k => `⚡ Owns ${k} ride${k === 1 ? "" : "s"}${!isNaN(pickN(v, "coins")) ? ` and ${big(pickN(v, "coins"))} coins` : ""}`) || n(pickN(v, "coins"), k => `⚡ ${big(k)} coins`)); }
    { const b = obj("bs-stats"); add("beatstorm.html", n(cnt(b?.songs), k => `🎸 Played ${k} different song${k === 1 ? "" : "s"}`) || n(cnt(b?.history), k => `🎸 ${k} songs played`)); }
    { const p = obj("pf_profile"); add("pixel-front.html", n(pickN(p, "wins"), k => `🪖 Won ${k} war${k === 1 ? "" : "s"}${!isNaN(pickN(p, "games")) ? ` out of ${pickN(p, "games")}` : ""}`) || n(pickN(p, "games"), k => `🪖 Fought ${k} wars`)); }
    { const a = obj("afterhours.save"); add("After Hours.html", n(cnt(a?.ach), k => `🚪 ${k} achievement${k === 1 ? "" : "s"} in the dark`)); }
    { const t = obj("totally-legit-save-v1"); add("totally-legit-solutions.html", n(pickN(t, "day"), k => `☎️ Survived to day ${k} at the call center`)); }
    { const s = obj("skyvault_offline_save_v1"); add("SkyVault.html", n(pickN(s, "credits", "money"), k => `✈️ ${big(k)} credits in the vault`)); }
    { let games = 0, best = 0; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/^arcade_best_/.test(k)) { games++; best = Math.max(best, N(obj(k)) || 0); } } } catch {}
      add("retro-arcade.html", games ? `🕹️ High scores in ${games} arcade game${games === 1 ? "" : "s"}${best ? ` (best: ${big(best)})` : ""}` : null); }
    add("type-or-sink.html", n(N(obj("tos_best")) || pickN(obj("tos_best"), "score", "best"), v => `⌨️ Best score: ${big(v)}`));
    return H;
  }

  /* =====================================================================
     👤  PROFILE
     ===================================================================== */
  const PF_KEY = "gz-profile";
  const AVATARS = ["😎", "🤖", "👾", "🐱", "🐶", "🦊", "🐼", "🐸", "🦄", "🐉", "👻", "💀", "🥷", "🧙", "🧑‍🚀", "🦸", "🎃", "🍕", "🔥", "⚡", "🌈", "🌙", "🎮", "🏆"];
  const PCOLORS = ["#22e4ff", "#ff3d81", "#ffd23f", "#62e6a0", "#8b5cff", "#ff9a3c", "#e3604f", "#ffffff"];
  const PF = Object.assign({ name: "", av: "😎", col: "#22e4ff", fav: "", online: false,
    notif: { on: false, games: true, events: true, gotw: true, friends: true, wrapped: true } }, J(PF_KEY, {}));
  PF.notif = Object.assign({ on: false, games: true, events: true, gotw: true, friends: true, wrapped: true }, PF.notif || {});
  const pfName = () => PF.name.trim() || "Player " + ME.r;
  const pfSave = () => { S(PF_KEY, PF); paintBtn(); swSync(); };

  // the toolbar button
  const pfBtn = document.createElement("button");
  pfBtn.className = "btn ghost"; pfBtn.id = "pf-btn"; pfBtn.type = "button";
  $(".toolbar")?.insertBefore(pfBtn, $("#news-btn"));
  function paintBtn() { pfBtn.innerHTML = `<span class="pf-av">${ex(PF.av)}</span>Profile`; pfBtn.style.setProperty("--pc", PF.col); }
  paintBtn();

  const back = document.createElement("div"); back.id = "pf-back";
  const panel = document.createElement("aside"); panel.id = "pf-panel"; panel.setAttribute("aria-label", "Your profile");
  panel.innerHTML = `<div class="np-head"><h3>👤 Your profile</h3><button class="np-close" data-p="close" aria-label="Close">✕</button></div><div class="pf-body" id="pf-body"></div>`;
  document.body.append(back, panel);
  let pfTab = "me", avOpen = false;

  function yearSummary(y = new Date().getFullYear()) {
    const Y = ST.data.y[y] || ST.year(y), tried = new Set(Object.keys(Y.g).filter(f => gameOf(f)));
    if (y === new Date().getFullYear()) triedFromSaves().forEach(f => gameOf(f) && tried.add(f));
    const secs = Object.values(Y.g).reduce((a, g) => a + (g.s || 0), 0);
    const days = new Set([...Object.keys(Y.v), ...Object.keys(Y.d)]).size;
    const top = Object.entries(Y.g).filter(([f]) => gameOf(f)).sort((a, b) => (b[1].s - a[1].s) || (b[1].p - a[1].p));
    return { Y, tried, secs, days, top };
  }

  function renderPanel() {
    const body = $("#pf-body"), s = yearSummary(), yr = new Date().getFullYear();
    const shown = GAMES.filter(g => !relHidden(g.file));
    const tabs = `<div class="adm-tabs" style="padding:0;margin:-4px 0 2px">${[["me", "👤 Me"], ["friends", "👥 Friends"], ["notif", "🔔 Notifications"]]
      .map(([k, t]) => `<button data-p="tab" data-v="${k}" class="${pfTab === k ? "on" : ""}">${t}</button>`).join("")}</div>`;
    let html = "";
    if (pfTab === "me") {
      const max = s.top[0]?.[1].s || 1;
      html = `<div class="pf-hero" style="--pc:${ex(PF.col)}"><div class="pf-big" data-p="av" title="Change avatar">${ex(PF.av)}</div>
          <div class="grow"><b>${ex(pfName())}</b><small>${ex(ME.id)}</small></div></div>
        ${avOpen ? `<div class="ac"><h4>Pick an avatar</h4><div class="pf-avs">${AVATARS.map(a => `<button data-p="set-av" data-v="${a}" class="${a === PF.av ? "on" : ""}">${a}</button>`).join("")}</div></div>` : ""}
        <div class="ac"><h4>✏️ About you</h4>
          <label class="af">Name<input id="pf-name" maxlength="20" value="${ex(PF.name)}" placeholder="${ex("Player " + ME.r)}"></label>
          <div class="af">Color<div class="aswatch">${PCOLORS.map(c => `<button data-p="col" data-v="${c}" class="${c === PF.col ? "on" : ""}" style="background:${c}" aria-label="Color ${c}"></button>`).join("")}</div></div>
          <label class="af">Favorite game<select id="pf-fav"><option value="">None yet</option>${shown.map(g => `<option value="${ex(g.file)}" ${g.file === PF.fav ? "selected" : ""}>${ex(g.title)}</option>`).join("")}</select></label></div>
        <div class="ac"><h4>🆔 Your profile code</h4>
          <div class="pf-code"><code>${ex(ME.id)}</code><button class="ab" data-p="copy">📋 Copy</button>${navigator.share ? '<button class="ab" data-p="share">📤 Share</button>' : ""}</div>
          <p class="pf-note">Give this code to friends so they can add you in 👥 Friends. It's also the ID at the bottom of Game Zone.</p></div>
        ${wrappedCard()}
        <div class="ac"><h4>📊 Your ${yr} so far</h4>
          <div class="pf-stats"><div><b>${fmtTime(s.secs)}</b><span>played</span></div><div><b>${s.days}</b><span>day${s.days === 1 ? "" : "s"} on Game Zone</span></div>
            <div><b>${s.tried.size}/${shown.length}</b><span>games tried</span></div><div><b>${s.Y.ses}</b><span>game sessions</span></div></div>
          ${s.top.length ? `<div class="pf-top">${s.top.slice(0, 3).map(([f, g]) => `<div style="--c:${ex(gameOf(f).color)}"><i style="width:${Math.max(8, g.s / max * 100)}%"></i><span>${ex(gameOf(f).title)}</span><span>${g.s >= 60 ? fmtTime(g.s) : g.p + " play" + (g.p === 1 ? "" : "s")}</span></div>`).join("")}</div>` : ""}
          <p class="pf-note">Counted on this device since ${new Date(ST.data.since).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}. It all goes into your Game Zone Wrapped in December.</p></div>`;
    } else if (pfTab === "friends") {
      const ready = GOTW_API.ready(), list = FR.list();
      html = `<div class="ac"><h4>➕ Add a friend</h4>
          <div class="pf-code"><input id="pf-add" class="search" style="flex:1;min-width:0;padding:10px 12px;font-size:.95rem;text-transform:uppercase" maxlength="16" placeholder="GZ-XXXX-XXXX" autocomplete="off"><button class="ab go" data-p="add">Add</button></div>
          <p class="pf-note" id="pf-add-msg">Ask your friend for the profile code in their 👤 Profile. Your code: <b>${ex(ME.id)}</b></p></div>
        <div class="ac"><h4>🟢 Online profile</h4>
          <label class="pf-sw"><span>Show friends my profile and what I'm playing</span><input type="checkbox" data-p="online" ${PF.online ? "checked" : ""} ${ready ? "" : "disabled"}></label>
          <p class="pf-note">${ready ? "Off by default. When it's on, anyone with your code can see your name, avatar, favorite game, top game and what you're playing right now. Switch it off and your online profile is deleted." : "Friends need Game Zone's online database, which isn't switched on yet. Your friend list still works on this device."}</p></div>
        <div class="ac"><h4>👥 Friends (${list.length})</h4>
          ${list.length ? list.map(f => friendRow(f)).join("") : '<p class="ap">No friends yet. Add one with their code above!</p>'}</div>`;
    } else {
      const sup = "Notification" in window, perm = sup ? Notification.permission : "denied";
      const row = (k, t) => `<label class="pf-sw"><span>${t}</span><input type="checkbox" data-p="nf" data-v="${k}" ${PF.notif[k] ? "checked" : ""} ${PF.notif.on ? "" : "disabled"}></label>`;
      html = `<div class="ac"><h4>🔔 Notifications</h4>
          ${!sup ? '<p class="ap">This device can\'t show notifications. You still get pop-ups inside Game Zone.</p>'
            : perm === "denied" ? '<p class="ap">Notifications are blocked for Game Zone. Allow them in your browser or app settings (the 🔒 next to the address, or Site settings), then come back here.</p>'
            : `<label class="pf-sw"><span><b>${PF.notif.on && perm === "granted" ? "✅ Notifications are on" : "Get notifications"}</b></span><input type="checkbox" data-p="nf-on" ${PF.notif.on && perm === "granted" ? "checked" : ""}></label>`}
          <p class="pf-note">When Game Zone is open in the background or you're in a game, they show up as real notifications. ${"periodicSync" in (window.ServiceWorkerRegistration?.prototype || {}) ? "With the app installed, Game Zone can also check for news every now and then while it's closed." : ""}</p></div>
        <div class="ac"><h4>What to tell me about</h4>
          ${row("games", "🆕 New games and updates")}${row("events", "🎉 Events and game releases")}${row("gotw", "🏆 Game of the Week winner")}${row("friends", "👥 Friends coming online")}${row("wrapped", "🎁 Game Zone Wrapped is ready")}
          <div class="ar"><button class="ab" data-p="nf-test" ${PF.notif.on ? "" : "disabled"}>Send a test</button></div></div>`;
    }
    body.innerHTML = tabs + html;
  }
  function wrappedCard() {
    const d = new Date(), yr = d.getFullYear();
    if (isDec(d)) return `<div class="pf-wr"><b>🎁 Your Game Zone Wrapped ${yr} is here!</b><span>Your whole year on Game Zone, with music. Until December 31.</span><button class="ab" data-p="wrapped">▶ Watch it</button></div>`;
    const dec = new Date(yr, 11, 1), days = Math.ceil((dec - d) / 864e5);
    return `<div class="ac"><h4>🎁 Game Zone Wrapped</h4><p class="ap">Your year on Game Zone arrives on <b>December 1</b> (in ${days} day${days === 1 ? "" : "s"}). Keep playing!</p></div>`;
  }
  function openPanel(tab) {
    if (tab) pfTab = tab;
    avOpen = false; renderPanel();
    panel.classList.add("open"); back.classList.add("open");
    closeNews(); hideToast(false); beep(560, .08, "triangle", .04);
    if (pfTab === "friends") FR.refresh();
  }
  function closePanel() { panel.classList.remove("open"); back.classList.remove("open"); }
  pfBtn.onclick = () => openPanel();
  back.onclick = closePanel;
  $("#news-btn")?.addEventListener("click", closePanel);
  addEventListener("keydown", e => {
    if (!panelOpen()) return;
    if (e.key === "Escape") { e.stopImmediatePropagation(); closePanel(); }
    else if (!/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) e.stopImmediatePropagation();   // no shortcuts behind the panel
  }, true);
  document.addEventListener("keydown", e => {
    if (e.key.toLowerCase() !== "p" || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if (newsIsOpen() || ADM.open || !$("#credits").hidden || !$("#terms").hidden || window.GZW?.isOpen) return;
    openPanel();
  });

  panel.addEventListener("click", async e => {
    const b = e.target.closest("[data-p]"); if (!b) return;
    const a = b.dataset.p;
    if (a === "close") return closePanel();
    if (a === "tab") { pfTab = b.dataset.v; renderPanel(); if (pfTab === "friends") FR.refresh(); return; }
    if (a === "av") { avOpen = !avOpen; return renderPanel(); }
    if (a === "set-av") { PF.av = b.dataset.v; avOpen = false; pfSave(); renderPanel(); FR.beat(); const r = b.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, PF.col, 16); return beep(880, .06, "triangle", .04); }
    if (a === "col") { PF.col = b.dataset.v; pfSave(); renderPanel(); FR.beat(); return; }
    if (a === "copy") return copy(ME.id, b);
    if (a === "share") { try { await navigator.share({ title: "Add me on Game Zone!", text: `Add me as a friend on Game Zone 🎮 My profile code: ${ME.id}` }); } catch {} return; }
    if (a === "wrapped") { closePanel(); return openWrapped(false); }
    if (a === "add") return FR.add($("#pf-add").value);
    if (a === "fr-del") { if (!confirm("Remove this friend?")) return; FR.remove(b.dataset.id); return renderPanel(); }
    if (a === "fr-play") { closePanel(); return launchFile(b.dataset.f); }
    if (a === "fr-copy") return copy(b.dataset.id, b);
    if (a === "nf-test") return notify("test-" + now(), "🔔 Notifications work!", "This is what a Game Zone notification looks like.", "./", { force: true, toastToo: true });
  });
  panel.addEventListener("change", async e => {
    const t = e.target;
    if (t.id === "pf-fav") { PF.fav = t.value; pfSave(); FR.beat(); }
    if (t.dataset.p === "online") { PF.online = t.checked; pfSave(); if (PF.online) FR.beat(true); else FR.goOffline(); renderPanel(); }
    if (t.dataset.p === "nf") { PF.notif[t.dataset.v] = t.checked; pfSave(); }
    if (t.dataset.p === "nf-on") {
      if (t.checked) {
        let p = Notification.permission;
        if (p !== "granted") { try { p = await Notification.requestPermission(); } catch { p = "denied"; } }
        PF.notif.on = p === "granted"; pfSave();
        if (PF.notif.on) { swPeriodic(); notify("welcome-notif", "🔔 You're all set!", "Game Zone will let you know about new games, events and more.", "./", { force: true }); }
      } else { PF.notif.on = false; pfSave(); }
      renderPanel();
    }
  });
  panel.addEventListener("input", e => { if (e.target.id === "pf-name") { PF.name = e.target.value.slice(0, 20); pfSave(); const b = panel.querySelector(".pf-hero b"); if (b) b.textContent = pfName(); } });
  panel.addEventListener("focusout", e => { if (e.target.id === "pf-name") FR.beat(); });
  panel.addEventListener("keydown", e => { if (e.target.id === "pf-add" && e.key === "Enter") FR.add(e.target.value); });
  function copy(text, btn) {
    const done = () => { const o = btn.textContent; btn.textContent = "✓ Copied"; setTimeout(() => { btn.textContent = o; }, 1400); };
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(done, () => { prompt("Copy your code:", text); });
  }

  /* =====================================================================
     👥  FRIENDS (online profiles live in the same free Firebase database as
     Game of the Week: players/{profile code}. Only people who know a code
     can look it up, and only its owner can change it.)
     ===================================================================== */
  const FR_KEY = "gz-friends", ONLINE_MS = 3.5 * 60e3;
  const FR = {
    info: {}, lastBeat: 0, wasOn: {}, busy: false,
    list() { return J(FR_KEY, []).filter(f => f && parseId(f.id)); },
    set(l) { S(FR_KEY, l.slice(0, 40)); },
    async lib() {
      const L = await GOTW_API.lib();
      if (L.auth.authStateReady) await L.auth.authStateReady();
      if (!L.auth.currentUser) await L.authLib.signInAnonymously(L.auth);
      return L;
    },
    async add(code) {
      const p = parseId(code);
      const say2 = (t, ok) => { const msg = $("#pf-add-msg"); if (msg) { msg.textContent = t; msg.style.color = ok ? "#8ff0b8" : "#ff8fae"; } };
      if (!p) return say2("That isn't a profile code. It looks like GZ-XXXX-XXXX.");
      if (p.id === ME.id) return say2("That's your own code! 😄");
      const l = this.list(); if (l.some(f => f.id === p.id)) return say2("You already added this friend.");
      l.push({ id: p.id, name: "", added: now() }); this.set(l);
      beep(660, .08, "triangle", .05); setTimeout(() => beep(990, .1, "triangle", .05), 90);
      renderPanel(); say2(`Added ${p.id}!` + (GOTW_API.ready() ? " Their profile shows up once they switch on their online profile." : ""), true);
      this.refresh();
    },
    remove(id) { this.set(this.list().filter(f => f.id !== id)); delete this.info[id]; },
    online(i) { return !!(i && i.at && now() - i.at < ONLINE_MS); },
    async refresh() {
      if (!GOTW_API.ready() || this.busy) return;
      const l = this.list(); if (!l.length) return;
      this.busy = true;
      try {
        const { db, fs } = await GOTW_API.lib();
        await Promise.all(l.map(async f => {
          try {
            const s = await fs.getDoc(fs.doc(db, "players", f.id));
            if (!s.exists()) { this.info[f.id] = null; return; }
            const d = s.data(); this.info[f.id] = { name: String(d.name || ""), av: String(d.av || "🙂"), col: String(d.col || "#888"), fav: String(d.fav || ""), game: String(d.game || ""), top: String(d.top || ""), at: d.at?.toMillis?.() || 0 };
          } catch { /* keep what we had */ }
        }));
        // remember names, and notice friends who just came online
        const l2 = this.list().map(f => (this.info[f.id]?.name ? { ...f, name: this.info[f.id].name } : f)); this.set(l2);
        for (const f of l2) {
          const on = this.online(this.info[f.id]);
          if (on && this.wasOn[f.id] === false) notify(`fr-${f.id}-${Math.floor(now() / 36e5)}`, `🟢 ${this.info[f.id].name || f.id} is online`, this.info[f.id].game ? `Playing ${gameTitle(this.info[f.id].game)} right now.` : "They just opened Game Zone.", "./#friends", { kind: "friends" });
          this.wasOn[f.id] = on;
        }
      } catch { /* offline */ }
      finally { this.busy = false; }
      if (panelOpen() && pfTab === "friends") renderPanel();
    },
    async beat(force) {
      if (!PF.online || !GOTW_API.ready()) return;
      if (!force && now() - this.lastBeat < 20e3) { clearTimeout(this._t); this._t = setTimeout(() => this.beat(true), 20e3); return; }
      this.lastBeat = now();
      try {
        const { auth, db, fs } = await this.lib(), s = yearSummary();
        await fs.setDoc(fs.doc(db, "players", ME.id), {
          uid: auth.currentUser.uid, name: pfName().slice(0, 20), av: PF.av.slice(0, 8), col: PF.col.slice(0, 9), fav: (PF.fav || "").slice(0, 60),
          game: (ST.cur?.file || "").slice(0, 60), top: (s.top[0]?.[0] || "").slice(0, 60), tried: s.tried.size, mins: Math.round(s.secs / 60), at: fs.serverTimestamp() });
      } catch (err) { console.warn("Game Zone online profile:", err?.code || err); }
    },
    async goOffline() {
      if (!GOTW_API.ready()) return;
      try { const { db, fs } = await this.lib(); await fs.deleteDoc(fs.doc(db, "players", ME.id)); } catch { /* it may not exist */ }
    },
  };
  function friendRow(f) {
    const i = FR.info[f.id], on = FR.online(i), name = i?.name || f.name || f.id, g = i?.game && gameOf(i.game);
    const status = !GOTW_API.ready() ? "Saved on this device" : i === undefined ? "Looking them up…" : i === null ? "Hasn't switched on their online profile yet"
      : on ? (g ? `🎮 Playing ${g.title}` : "🟢 Online on Game Zone") : `Last seen ${agoTxt(i.at)}${i.fav && gameOf(i.fav) ? ` · ❤️ ${gameOf(i.fav).title}` : ""}`;
    return `<div class="pf-fr ${on ? "on" : ""}"><div class="av" style="--c:${ex(i?.col || "#555")}">${ex(i?.av || "👤")}<i></i></div>
      <div class="grow"><b>${ex(name)}</b><small>${ex(status)}</small></div>
      ${on && g && !relHidden(g.file) ? `<button class="ab sm go" data-p="fr-play" data-f="${ex(g.file)}" title="Play the same game">▶ Join</button>` : ""}
      <button class="ab sm" data-p="fr-copy" data-id="${ex(f.id)}" title="Copy their code">📋</button><button class="ab sm red" data-p="fr-del" data-id="${ex(f.id)}" title="Remove friend">✕</button></div>`;
  }
  const agoTxt = t => { if (!t) return "a while ago"; const m = Math.round((now() - t) / 60e3); return m < 60 ? `${Math.max(1, m)} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} days ago`; };
  setInterval(() => { if (!document.hidden || ST.cur) FR.beat(true); }, 2 * 60e3);
  setInterval(() => { if (PF.notif.on && PF.notif.friends || panelOpen()) FR.refresh(); }, 75e3);
  setTimeout(() => { FR.beat(true); if (PF.notif.on) FR.refresh(); }, 4000);

  /* =====================================================================
     🔔  NOTIFICATIONS
     ===================================================================== */
  const SENT_KEY = "gz-notif-sent";
  const sent = new Set(J(SENT_KEY, []));
  const firstRun = !store.get(SENT_KEY);
  const markSent = id => { sent.add(id); S(SENT_KEY, [...sent].slice(-400)); swSync(); };
  async function notify(id, title, text, url = "./", o = {}) {
    if (!o.force && sent.has(id)) return;
    if (o.kind && !PF.notif[o.kind] && !o.force) return;
    markSent(id);
    const away = document.hidden || !!(window.GZ_PLAYER && GZ_PLAYER.playing);
    const sys = PF.notif.on && "Notification" in window && Notification.permission === "granted" && (away || o.force);
    if (sys) {
      try {
        const reg = navigator.serviceWorker && await Promise.race([navigator.serviceWorker.ready, new Promise(r => setTimeout(r, 1500))]);
        const opts = { body: text, icon: "icon-192.png", badge: "favicon-48.png", tag: id, data: { url } };
        if (reg && reg.showNotification) await reg.showNotification(title, opts); else new Notification(title, opts);
      } catch { /* ignore */ }
    }
    if ((!away && !o.noToast) || o.toastToo) inToast(title, text, url, o.color);
  }
  function inToast(title, text, url, color) {
    if (launching || ADM.open || window.GZW?.isOpen) return;
    const play = /[?&]play=([^&#]+)/.exec(url || ""), file = play && decodeURIComponent(play[1]);
    showToast({ id: "nt-" + now(), game: file && gameOf(file) ? file : "", title, text });
    const t = $("#toast"); if (color) t.style.setProperty("--c", color);
    if (/#wrapped/.test(url)) { const acts = t.querySelector(".t-actions"), b = document.createElement("button"); b.className = "t-play"; b.textContent = "▶ Watch"; b.onclick = e => { e.stopPropagation(); hideToast(true); openWrapped(false); }; acts.prepend(b); }
    if (/#friends/.test(url)) { const acts = t.querySelector(".t-actions"), b = document.createElement("button"); b.className = "t-play"; b.textContent = "👥 Friends"; b.onclick = e => { e.stopPropagation(); hideToast(true); openPanel("friends"); }; acts.prepend(b); }
  }
  // what's worth telling right now (the service worker does the same check while Game Zone is closed)
  function checkNotifs() {
    if (GZ_BANNED) return;
    const t = now(), dayAgo = t - 864e5, items = [];
    for (const n of NEWS) if (n.when && now() - n.when < 2 * 864e5 && !String(n.id).startsWith("rel-")) items.push([`news-${n.id}`, n.game && gameOf(n.game) ? `${n.title}` : `📢 ${n.title}`, n.text || "", n.game ? `./?play=${encodeURIComponent(n.game)}` : "./", "games", "silent-if-toasted"]);
    for (const r of VIEW.releases || []) {
      const at = ts(r.at); if (!(at <= t && at > dayAgo && gameOf(r.game))) continue;
      items.push([`rel-${r.id}`, `🎉 ${gameTitle(r.game)} is out now!`, r.text || "Be one of the first to play it.", `./?play=${encodeURIComponent(r.game)}`, "events"]);
      // this pop-up already tells about the release, so its announcement doesn't pop up a second time
      if (!sent.has(`rel-${r.id}`) && !firstRun && PF.notif.events) { seenNews.add("rel-" + r.id); saveSeen(); renderNewsBadges(); }
    }
    for (const e of VIEW.events || []) { const s = ts(e.start); if (s <= t && s > dayAgo && ts(e.end) > t) items.push([`ev-${e.id}`, `${EV_KINDS[e.kind]?.icon || "🎉"} ${e.title || "An event"} has started!`, e.text || "Come and join the event on Game Zone.", "./", "events"]); }
    if (gotwState.champ && VIEW.gotw.on) { const wk = gotwPrev(gotwState.close); items.push([`gotw-${wk}`, `🏆 Game of the Week: ${gameTitle(gotwState.champ)}`, "The votes are in! It sits at the top of Game Zone until next Friday.", `./?play=${encodeURIComponent(gotwState.champ)}`, "gotw", "the reveal pops up by itself"]); }
    if (isDec()) { const y = new Date().getFullYear(); items.push([`wrapped-${y}`, `🎁 Your Game Zone Wrapped ${y} is ready!`, "Your whole year on Game Zone, with music. Watch it before December 31.", "./#wrapped", "wrapped", "the banner shows it"]); }
    for (const [id, title, text, url, kind, quiet] of items) {
      if (sent.has(id)) continue;
      if (firstRun && !id.startsWith("wrapped-")) { markSent(id); continue; }   // the very first time: don't flood with old things
      notify(id, title, text, url, { kind, noToast: !!quiet });   // news already pops up by itself on the page
    }
  }
  setInterval(checkNotifs, 30e3);

  // the service worker reads this when it checks for news on its own
  async function swSync() {
    try { const c = await caches.open("gz-notif"); await c.put("state.json", new Response(JSON.stringify({ prefs: PF.notif, sent: [...sent].slice(-400), at: now() }), { headers: { "Content-Type": "application/json" } })); } catch {}
  }
  async function swMerge() {   // things the service worker already told you about
    try { const c = await caches.open("gz-notif"), r = await c.match("state.json"); if (!r) return; const s = await r.json(); (s.sw || []).forEach(id => sent.add(id)); } catch {}
  }
  async function swPeriodic() {
    try {
      const reg = await navigator.serviceWorker?.ready; if (!reg?.periodicSync) return;
      const st = await navigator.permissions?.query({ name: "periodic-background-sync" }).catch(() => null);
      if (st && st.state === "denied") return;
      await reg.periodicSync.register("gz-check", { minInterval: 60 * 60e3 });
    } catch { /* not supported here */ }
  }
  swMerge().then(swSync);
  if (PF.notif.on) swPeriodic();
  // a click on a notification while Game Zone is already open
  navigator.serviceWorker?.addEventListener("message", e => { if (e.data && e.data.gz === "open") route(e.data.url || ""); });

  /* =====================================================================
     🚀  SCHEDULED RELEASES (admin tab) — the lock, badge and news parts
     are in index.html (lockInfo, manualBadge, rebuildNews)
     ===================================================================== */
  function renderReleases() {
    const t = now();
    GAMES.forEach((g, i) => {
      const card = CARDS[i], r = (VIEW.releases || []).find(x => x.game === g.file && (ts(x.at) > t || ts(x.at) > t - 3 * 864e5));
      const future = r && ts(r.at) > t;
      card.classList.toggle("rel-hidden", !!(future && r.hide));
      card.classList.toggle("soon", !!(future && !r.hide));
      card.classList.toggle("rel-new", !!(r && !future));
    });
  }
  let relSig = "";
  setInterval(() => {   // a release (or event) just started or ended: refresh everything once
    const t = now(), sig = (VIEW.releases || []).map(r => ts(r.at) > t).join() + "|" + (VIEW.events || []).map(e => ts(e.start) > t ? 0 : ts(e.end) > t ? 1 : 2).join();
    if (relSig && sig !== relSig) { applyView(); checkNotifs(); }
    relSig = sig;
  }, 1000);

  const relV = { game: "", at: "", teaser: "", hide: false, badge: true, announce: true, title: "", text: "" };
  TAB.rel = function () {
    const c = cur(), list = (c.releases || []).slice().sort((a, b) => ts(b.at) - ts(a.at)), t = now();
    const f = ADM.edit?.t === "rel" ? list.find(r => r.id === ADM.edit.id) : null;
    const v = f || { ...relV, at: new Date(t + 864e5).toISOString() };
    return `<div class="ac"><h4>${f ? "✏️ Edit release" : "🚀 Schedule a release"}</h4>
      <p class="ap">Pick a game and the exact moment it comes out. Until then its card is locked with an "Out in…" timer (or hidden). The moment it's out, everyone gets a celebration, a ✨ New game badge, an announcement and a notification. Add the game to the list in index.html first, like always.</p>
      <div class="ag"><label class="af">Game<select id="rf-game">${GAMES.map(g => `<option value="${ex(g.file)}" ${g.file === v.game ? "selected" : ""}>${ex(g.title)}</option>`).join("")}</select></label>
        <label class="af">Comes out at<input id="rf-at" type="datetime-local" value="${toLocalInput(v.at)}"><small>Your own time. Everyone sees the same moment.</small></label></div>
      <label class="af">Teaser on the card band<input id="rf-teaser" maxlength="40" value="${ex(v.teaser)}" placeholder="Coming soon"></label>
      <label class="achk"><input type="checkbox" id="rf-hide" ${v.hide ? "checked" : ""}> Keep the card completely hidden until it's out (a surprise drop)</label>
      <label class="achk"><input type="checkbox" id="rf-badge" ${v.badge !== false ? "checked" : ""}> Show a ✨ New game badge for 7 days after release</label>
      <label class="achk"><input type="checkbox" id="rf-ann" ${v.announce !== false ? "checked" : ""}> Post an announcement when it's out</label>
      <div class="ag"><label class="af">Announcement title<input id="rf-title" maxlength="90" value="${ex(v.title)}" placeholder="New game: … 🎉"></label>
        <label class="af">Announcement text<input id="rf-text" maxlength="300" value="${ex(v.text)}" placeholder="It's out now. Go play it!"></label></div>
      <div class="ar"><button class="ab go" data-a="rf-save">${f ? "💾 Save changes" : "🚀 Schedule release"}</button>${f ? '<button class="ab" data-a="cancel">Cancel</button>' : ""}</div></div>
      <div class="ac"><h4>Releases (${list.length})</h4>
      ${list.map(r => { const live = ts(r.at) > t; return `<div class="aitem ${live ? "" : "off"}"><div class="grow"><b>${ex(gameTitle(r.game))}</b>
        <small><span class="apill ${live ? "wait" : ""}">${live ? "Out in " + fmtLeft(ts(r.at) - t) : "Released"}</span> ${whenText(r.at)}${r.hide ? " · 🙈 hidden until then" : ""}</small></div>
        <button class="ab sm" data-a="rf-edit" data-id="${ex(r.id)}">Edit</button><button class="ab sm red" data-a="rf-del" data-id="${ex(r.id)}">Delete</button></div>`; }).join("") || '<p class="ap">Nothing scheduled.</p>'}
      <p class="ap">Releases that came out more than 7 days ago can be deleted; the game stays.</p></div>`;
  };

  /* =====================================================================
     🎉  EVENTS: each kind has its own look (like the seasonal events),
     shown on everyone's Game Zone between its start and end
     ===================================================================== */
  const EV_KINDS = {
    launch:   { name: "Launch Party", icon: "🚀", bg: "#08061a", colors: ["#ff3d81", "#22e4ff", "#8b5cff", "#ffd23f"], stickers: ["🚀", "🎉", "✨", "🎊"],
      fx(dt, w, h) { const k = scaleFor(w); spawn(.35 * k * dt, () => P({ ch: "🚀", x: rand(.05, .95) * w, y: h + 30, vy: -rand(140, 220), sx: 6, sf: 3, rot: -0.78, size: rand(22, 32) }));
        spawn(4 * k * dt, () => P({ kind: "confetti", color: pick(EV_KINDS.launch.colors), x: rand(0, w), y: -10, vy: rand(60, 120), sx: rand(20, 40), sf: rand(1, 2), vr: rand(-4, 4), spin: rand(4, 9) })); } },
    retro:    { name: "Retro Week", icon: "👾", bg: "#050a05", colors: ["#ff4fd8", "#39ff14", "#00e5ff", "#ffe14d"], stickers: ["👾", "🕹️", "💾", "📼"], front: () => `<div class="ev-crt"></div>`,
      fx(dt, w) { spawn(1 * scaleFor(w) * dt, () => P({ ch: pick(["👾", "🕹️", "💾", "⭐"]), x: rand(0, w), y: -30, vy: rand(40, 70), size: rand(16, 24), alpha: .8 })); } },
    horror:   { name: "Horror Nights", icon: "🩸", bg: "#0a0204", colors: ["#ff1f3d", "#b0b0b0", "#6b0f1a", "#ff6b6b"], stickers: ["🩸", "🔦", "👁️", "🕯️"], front: () => `<div class="ev-vignette"></div>`,
      fx(dt, w, h) { if (Math.random() < .12 * dt) { const left = Math.random() < .5; fxParts.push(P({ ch: "🦇", x: left ? -40 : w + 40, y: rand(.06, .4) * h, vx: (left ? 1 : -1) * rand(170, 240), sy: 40, sf: 3, size: 26, flap: 12 })); }
        if (Math.random() < .03 * dt) fxParts.push(P({ ch: "👁️", x: rand(.1, .9) * w, y: rand(.2, .8) * h, size: 26, alpha: .5, life: 1, decay: .4 })); } },
    neon:     { name: "Neon Night", icon: "🌃", bg: "#07021a", colors: ["#ff2ec4", "#00f0ff", "#9d4dff", "#fffb00"], stickers: ["🌃", "💜", "⚡", "🎧"], back: () => `<div class="ev-grid"></div>`,
      fx(dt, w, h) { spawn(3 * scaleFor(w) * dt, () => P({ kind: "dot", color: pick(EV_KINDS.neon.colors), r: rand(1.5, 3.5), x: rand(0, w), y: h + 10, vy: -rand(30, 70), sx: rand(10, 30), sf: rand(.5, 1.5), alpha: rand(.4, .9) })); } },
    tournament: { name: "Tournament", icon: "🏆", bg: "#0d0a02", colors: ["#ffd23f", "#ffffff", "#c08a1e", "#ff9a3c"], stickers: ["🏆", "🥇", "🥈", "🥉"], back: () => `<div class="ev-spot l"></div><div class="ev-spot r"></div>`,
      fx(dt, w) { spawn(.8 * scaleFor(w) * dt, () => P({ ch: pick(["🏆", "🥇", "⭐"]), x: rand(0, w), y: -30, vy: rand(40, 70), sx: rand(15, 30), sf: 1, vr: rand(-1, 1), size: rand(16, 26), alpha: .85 })); } },
    birthday: { name: "Game Zone Birthday", icon: "🎂", bg: "#12061c", colors: ["#ff6fb5", "#6fe3ff", "#c58bff", "#ffe66f"], stickers: ["🎂", "🎈", "🎁", "🥳"],
      fx(dt, w, h) { const k = scaleFor(w); spawn(.7 * k * dt, () => P({ ch: "🎈", x: rand(0, w), y: h + 40, vy: -rand(50, 90), sx: rand(15, 35), sf: rand(1, 2), size: rand(24, 40) }));
        spawn(3 * k * dt, () => P({ kind: "confetti", color: pick(EV_KINDS.birthday.colors), x: rand(0, w), y: -10, vy: rand(60, 110), sx: rand(20, 40), sf: rand(1, 2), vr: rand(-4, 4), spin: rand(4, 9) })); } },
    summer:   { name: "Summer Splash", icon: "🌊", bg: "#021624", colors: ["#ff7b54", "#3ad7ff", "#1e90c8", "#ffd166"], stickers: ["🌊", "🏖️", "🍉", "🕶️"], back: () => `<div class="ev-sun"></div>`,
      fx(dt, w, h) { spawn(2 * scaleFor(w) * dt, () => P({ kind: "dot", color: "rgba(180,240,255,.9)", r: rand(2, 6), x: rand(0, w), y: h + 10, vy: -rand(30, 70), sx: rand(10, 25), sf: rand(1, 2), alpha: rand(.3, .6) }));
        if (Math.random() < .05 * dt) fxParts.push(P({ ch: pick(["🏐", "🍉", "🕶️"]), x: -30, y: rand(.2, .6) * h, vx: rand(80, 130), sy: 40, sf: 2, vr: 2, size: 26 })); } },
    winter:   { name: "Winter Wonderland", icon: "❄️", bg: "#04101e", colors: ["#9ad8ff", "#ffffff", "#5b8cff", "#d6f0ff"], stickers: ["❄️", "⛄", "🧣", "☃️"],
      fx(dt, w) { const k = scaleFor(w); spawn(10 * k * dt, () => { const r = rand(1, 3.4); return P({ kind: "dot", color: "#fff", r, x: rand(0, w), y: -10, vy: 16 + r * 16, sx: rand(10, 30), sf: rand(.5, 1.5), alpha: rand(.45, .95) }); });
        spawn(.6 * k * dt, () => P({ ch: "❄️", x: rand(0, w), y: -30, vy: rand(30, 55), sx: rand(15, 30), sf: rand(.6, 1.2), vr: rand(-1, 1), size: rand(14, 22), alpha: .85 })); } },
    together: { name: "Play Together Night", icon: "🤝", bg: "#0c0618", colors: ["#ff5fa2", "#5fe1ff", "#a77bff", "#ffd36b"], stickers: ["🤝", "🎮", "💬", "👥"],
      fx(dt, w, h) { spawn(1.2 * scaleFor(w) * dt, () => P({ ch: pick(["💜", "🎮", "💬", "🤝"]), x: rand(0, w), y: h + 30, vy: -rand(40, 75), sx: rand(15, 35), sf: rand(1, 2), size: rand(16, 26), alpha: .75 })); } },
    lucky:    { name: "Lucky Week", icon: "🍀", bg: "#03120a", colors: ["#ffd23f", "#3ddc84", "#1fa463", "#b8ff9e"], stickers: ["🍀", "💎", "🪙", "🎰"],
      fx(dt, w) { const k = scaleFor(w); spawn(.9 * k * dt, () => P({ ch: pick(["🍀", "💎"]), x: rand(0, w), y: -30, vy: rand(35, 65), sx: rand(20, 45), sf: rand(1, 2), vr: rand(-1.5, 1.5), size: rand(16, 26), alpha: .9 }));
        spawn(.4 * k * dt, () => P({ ch: "🪙", x: rand(0, w), y: -30, vy: rand(80, 120), vr: rand(-5, 5), size: 20 })); } },
    hunt:     { name: "Treasure Hunt", icon: "🗺️", bg: "#120c04", colors: ["#ffb347", "#7fd8ff", "#c89bff", "#fff07a"], stickers: ["🗺️", "🧭", "💰", "🥚"], eggs: true,
      fx(dt, w) { spawn(.5 * scaleFor(w) * dt, () => P({ ch: pick(["✨", "⭐"]), x: rand(0, w), y: -30, vy: rand(30, 50), size: rand(12, 18), alpha: .7 })); } },
    space:    { name: "Space Week", icon: "🪐", bg: "#02020c", colors: ["#ff8c42", "#7ad7ff", "#9d7bff", "#ffe066"], stickers: ["🪐", "🚀", "👽", "🌠"], back: () => `<div class="ev-planet"></div>`,
      fx(dt, w, h) { if (Math.random() < .25 * dt) fxParts.push(P({ kind: "spark", w: 2, color: "#ffffff", x: rand(.2, 1.1) * w, y: rand(-.1, .3) * h, vx: -rand(400, 600), vy: rand(200, 300), life: 1, decay: 1.2 }));
        if (Math.random() < .03 * dt) fxParts.push(P({ ch: pick(["🛸", "👽", "🛰️"]), x: -40, y: rand(.1, .5) * h, vx: rand(70, 110), sy: 25, sf: 2, size: 28 })); } },
    spotlight: { name: "Spotlight", icon: "🔦", bg: "#0b0715", colors: ["#ffd23f", "#22e4ff", "#ff3d81", "#ffffff"], stickers: ["🔦", "⭐", "🎬", "💫"], back: () => `<div class="ev-spot l"></div><div class="ev-spot r"></div>`,
      fx(dt, w) { spawn(.8 * scaleFor(w) * dt, () => P({ ch: pick(["✨", "💫", "⭐"]), x: rand(0, w), y: -30, vy: rand(35, 60), size: rand(14, 22), alpha: .8 })); } },
    xp:       { name: "Double XP Weekend", icon: "⚡", bg: "#0b0820", colors: ["#ffe600", "#00e1ff", "#7b5cff", "#ff8a00"], stickers: ["⚡", "2️⃣", "✖️", "🔋"],
      fx(dt, w, h) { if (Math.random() < .2 * dt) fxParts.push(P({ kind: "dot", x: w / 2, y: h / 2, r: Math.max(w, h), color: "#fff", alpha: .08, life: 1, decay: 6 }));
        spawn(1 * scaleFor(w) * dt, () => P({ ch: "⚡", x: rand(0, w), y: -30, vy: rand(80, 140), size: rand(16, 26), alpha: .9 })); } },
    music:    { name: "Music Week", icon: "🎵", bg: "#0e0618", colors: ["#b56cff", "#22e4ff", "#ff3d81", "#ffd23f"], stickers: ["🎵", "🎸", "🎧", "🥁"],
      fx(dt, w, h) { spawn(1.3 * scaleFor(w) * dt, () => P({ ch: pick(["🎵", "🎶", "🎼"]), x: rand(0, w), y: h + 30, vy: -rand(40, 80), sx: rand(25, 45), sf: rand(1.5, 2.5), size: rand(16, 28), alpha: .8 })); } },
  };
  // every event kind also works as a "season": same colors, stickers and effects
  for (const [k, v] of Object.entries(EV_KINDS)) SEASONS["ev-" + k] = { ...v, event: true };

  const liveEvent = (t = now()) => (VIEW.events || []).filter(e => EV_KINDS[e.kind] && ts(e.start) <= t && ts(e.end) > t).sort((a, b) => ts(a.end) - ts(b.end))[0] || null;
  const nextEvent = (t = now()) => (VIEW.events || []).filter(e => EV_KINDS[e.kind] && ts(e.start) > t && ts(e.start) - t < 7 * 864e5).sort((a, b) => ts(a.start) - ts(b.start))[0] || null;
  // index.html asks this before using the calendar: a running event wins over the season
  window.gzEventSeason = () => { const e = liveEvent(); return e ? { key: "ev-" + e.kind, start: new Date(ts(e.start)), end: new Date(ts(e.end)), event: e } : null; };

  let lastFeat = "";
  function renderEvent() {
    const t = now(), e = liveEvent(t), up = !e && nextEvent(t);
    let el = $("#ev-banner");
    const ev = e || up, featSig = e ? e.id + "|" + e.kind + "|" + (e.games || []).join() : "";
    if (featSig !== lastFeat) {   // the featured cards only change when the event does
      lastFeat = featSig;
      GAMES.forEach((g, i) => {
        const card = CARDS[i], on = !!(e && (e.games || []).includes(g.file)), box = card.querySelector(".badges");
        card.classList.toggle("ev-feat", on); box.querySelector(".evb")?.remove();
        if (on) { card.style.setProperty("--ev", EV_KINDS[e.kind].colors[0]); const b = document.createElement("span"); b.className = "badge evb"; b.textContent = `${EV_KINDS[e.kind].icon} Event`; box.prepend(b); }
      });
    }
    if (!ev) { el?.remove(); return; }
    const k = EV_KINDS[ev.kind], sig = JSON.stringify(ev) + !!e;
    if (!el) { el = document.createElement("section"); el.id = "ev-banner"; el.className = "gzp-banner"; $("#app").insertBefore(el, $("#gotw")); }
    if (el.dataset.sig !== sig) {
      el.dataset.sig = sig;
      el.style.setProperty("--b1", k.colors[0]); el.style.setProperty("--b2", k.colors[2]);
      el.innerHTML = `<div class="ic">${k.icon}</div><div class="tx"><small>${e ? "🎉 Event on now" : "📅 Event coming up"}</small><h3></h3><p></p>
        <div class="chips">${(ev.games || []).filter(f => gameOf(f) && !relHidden(f)).map(f => `<button data-f="${ex(f)}">▶ ${ex(gameTitle(f))}</button>`).join("")}</div></div>
        <div class="clk"><small>${e ? "Ends in" : "Starts in"}</small><b class="ev-left">–</b></div>`;
      el.querySelector("h3").textContent = ev.title || k.name;
      el.querySelector("p").textContent = ev.text || "";
      el.querySelector("p").hidden = !ev.text;
      el.querySelectorAll(".chips button").forEach(b => { b.onclick = () => launchFile(b.dataset.f); });
    }
    el.querySelector(".ev-left").textContent = fmtLeft((e ? ts(e.end) : ts(up.start)) - t);
    if (e) {   // you were there: it goes into your Wrapped
      const y = ST.year(), name = ev.title || k.name;
      if (!y.ev.includes(name)) { y.ev.push(name); ST.save(); }
    }
  }
  setInterval(() => { if (!GZ_BANNED) renderEvent(); }, 1000);

  ADM.evKind = ADM.evKind || "launch";
  TAB.ev = function () {
    const c = cur(), t = now(), list = (c.events || []).slice().sort((a, b) => ts(b.start) - ts(a.start));
    const f = ADM.edit?.t === "ev" ? list.find(e => e.id === ADM.edit.id) : null;
    const kind = ADM.evKind, k = EV_KINDS[kind] || EV_KINDS.launch;
    const v = f || { title: "", text: "", start: new Date(t + 3600e3).toISOString(), end: new Date(t + 7 * 864e5).toISOString(), games: [] };
    return `<div class="ac"><h4>🎁 Game Zone Wrapped</h4><p class="ap">Every visitor's Wrapped opens from <b>December 1 to 31</b>, by itself. Watch your own any time to see what players see.</p>
        <div class="ar"><button class="ab go" data-a="wr-preview">▶ Preview my Wrapped</button></div></div>
      <div class="ac"><h4>${f ? "✏️ Edit event" : "🎉 New event"}</h4>
      <p class="ap">While an event runs, Game Zone gets its look (colors, effects, stickers), a banner with a countdown, and the games you pick glow at the top with an event badge. Players get a notification when it starts. It beats the seasonal look while it runs.</p>
      <div class="ev-kinds">${Object.entries(EV_KINDS).map(([key, e]) => `<button data-a="ev-kind" data-v="${key}" class="${key === kind ? "on" : ""}">${e.icon} ${ex(e.name)}</button>`).join("")}</div>
      <div class="ar"><button class="ab" data-a="ev-look">👁 Preview this look</button><button class="ab" data-a="ev-look-off">Back to normal</button></div>
      <label class="af">Title<input id="ef-title" maxlength="60" value="${ex(v.title)}" placeholder="${ex(k.name)}"></label>
      <label class="af">Text on the banner (optional)<input id="ef-text" maxlength="200" value="${ex(v.text)}" placeholder="What's happening? Prizes, challenges, new stuff…"></label>
      <div class="ag"><label class="af">Starts<input id="ef-start" type="datetime-local" value="${toLocalInput(v.start)}"></label><label class="af">Ends<input id="ef-end" type="datetime-local" value="${toLocalInput(v.end)}"></label></div>
      <div class="ar"><small>Quick dates:</small><button class="ab sm" data-a="ev-when" data-v="now7">Now, 7 days</button><button class="ab sm" data-a="ev-when" data-v="weekend">This weekend</button><button class="ab sm" data-a="ev-when" data-v="tonight">Tonight 18–23</button></div>
      <div class="af">Featured games<div class="ev-games">${GAMES.map(g => `<label class="achk" style="font-size:.82rem"><input type="checkbox" data-eg="${ex(g.file)}" ${(v.games || []).includes(g.file) ? "checked" : ""}> ${ex(g.title)}</label>`).join("")}</div></div>
      <div class="ar"><button class="ab go" data-a="ef-save">${f ? "💾 Save changes" : "🎉 Add event"}</button>${f ? '<button class="ab" data-a="cancel">Cancel</button>' : ""}</div></div>
      <div class="ac"><h4>Events (${list.length})</h4>
      ${list.map(e => { const st = ts(e.start) > t ? "soon" : ts(e.end) > t ? "live" : "over", K = EV_KINDS[e.kind] || {};
        return `<div class="aitem ${st === "over" ? "off" : ""}"><div class="grow"><b>${K.icon || "🎉"} ${ex(e.title || K.name || "Event")}</b>
          <small><span class="apill ${st === "live" ? "live" : st === "soon" ? "wait" : ""}">${st === "live" ? "Live · ends in " + fmtLeft(ts(e.end) - t) : st === "soon" ? "Starts in " + fmtLeft(ts(e.start) - t) : "Over"}</span> ${whenText(e.start)} → ${whenText(e.end)}${(e.games || []).length ? ` · ${e.games.length} game${e.games.length === 1 ? "" : "s"}` : ""}</small></div>
          <button class="ab sm" data-a="ef-edit" data-id="${ex(e.id)}">Edit</button><button class="ab sm red" data-a="ef-del" data-id="${ex(e.id)}">Delete</button></div>`; }).join("") || '<p class="ap">No events yet.</p>'}</div>`;
  };

  // the admin panel's buttons for releases and events
  $("#adm").addEventListener("click", e => {
    const b = e.target.closest("[data-a]"); if (!b || b.disabled) return;
    const a = b.dataset.a, val = id => $("#" + id)?.value.trim() ?? "";
    if (a === "rf-edit") { ADM.edit = { t: "rel", id: b.dataset.id }; renderAdm(); $("#adm .adm-body").scrollTop = 0; return; }
    if (a === "rf-del") { if (!confirm("Delete this release? The game itself stays.")) return; const d = D(); d.releases = (d.releases || []).filter(r => r.id !== b.dataset.id); ADM.edit = null; return changed(); }
    if (a === "rf-save") {
      const at = fromLocalInput(val("rf-at")), game = val("rf-game"), d = D();
      if (!at) { say("Pick when the game comes out.", "err"); return $("#rf-at").focus(); }
      const old = ADM.edit?.t === "rel" ? (d.releases || []).find(r => r.id === ADM.edit.id) : null;
      if (!old && ts(at) <= now()) { say("That moment is already in the past. Pick a later time.", "err"); return $("#rf-at").focus(); }
      if ((d.releases || []).some(r => r.game === game && r !== old && ts(r.at) > now())) { say("That game already has a release scheduled. Edit that one instead.", "err"); return; }
      const r = { id: old?.id || "rel-" + now(), game, at, teaser: val("rf-teaser"), hide: $("#rf-hide").checked, badge: $("#rf-badge").checked, announce: $("#rf-ann").checked, title: val("rf-title"), text: val("rf-text") };
      d.releases = old ? d.releases.map(x => (x === old ? r : x)) : [...(d.releases || []), r];
      ADM.edit = null; changed(); return say(`${gameTitle(game)} comes out ${whenText(at)} once you publish.`, "dirty");
    }
    if (a === "ev-kind") { ADM.evKind = b.dataset.v; const keep = { title: val("ef-title"), text: val("ef-text"), start: val("ef-start"), end: val("ef-end") }; renderAdm();
      for (const [id, v] of [["ef-title", keep.title], ["ef-text", keep.text], ["ef-start", keep.start], ["ef-end", keep.end]]) if ($("#" + id)) $("#" + id).value = v; return; }
    if (a === "ev-look") { previewSeason("ev-" + ADM.evKind); return say(`Previewing the ${EV_KINDS[ADM.evKind].name} look on your screen only.`, ""); }
    if (a === "ev-look-off") { previewSeason("auto"); return say("Back to what visitors see.", ""); }
    if (a === "ev-when") {
      const d = new Date(), set = (id, x) => { $("#" + id).value = toLocalInput(x.toISOString()); };
      if (b.dataset.v === "now7") { set("ef-start", new Date(now() + 60e3)); set("ef-end", new Date(now() + 7 * 864e5)); }
      if (b.dataset.v === "weekend") { const fri = new Date(d.getFullYear(), d.getMonth(), d.getDate() + ((5 - d.getDay() + 7) % 7), 18); const mon = new Date(fri.getFullYear(), fri.getMonth(), fri.getDate() + 3, 0); set("ef-start", fri < d ? new Date(now() + 60e3) : fri); set("ef-end", mon); }
      if (b.dataset.v === "tonight") { set("ef-start", new Date(d.getFullYear(), d.getMonth(), d.getDate(), 18)); set("ef-end", new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23)); }
      return;
    }
    if (a === "ef-edit") { const ev = (cur().events || []).find(x => x.id === b.dataset.id); if (ev) ADM.evKind = ev.kind; ADM.edit = { t: "ev", id: b.dataset.id }; renderAdm(); $("#adm .adm-body").scrollTop = 0; return; }
    if (a === "ef-del") { if (!confirm("Delete this event?")) return; const d = D(); d.events = (d.events || []).filter(x => x.id !== b.dataset.id); ADM.edit = null; return changed(); }
    if (a === "ef-save") {
      const start = fromLocalInput(val("ef-start")), end = fromLocalInput(val("ef-end")), d = D();
      if (!start || !end) { say("Pick when the event starts and ends.", "err"); return; }
      if (ts(end) <= ts(start)) { say("The event has to end after it starts.", "err"); return $("#ef-end").focus(); }
      if (ts(end) <= now()) { say("That event would already be over. Pick a later end.", "err"); return $("#ef-end").focus(); }
      const old = ADM.edit?.t === "ev" ? (d.events || []).find(x => x.id === ADM.edit.id) : null;
      const ev = { id: old?.id || "ev-" + now(), kind: ADM.evKind, title: val("ef-title") || EV_KINDS[ADM.evKind].name, text: val("ef-text"), start, end,
        games: [...document.querySelectorAll("#adm [data-eg]:checked")].map(x => x.dataset.eg) };
      d.events = old ? d.events.map(x => (x === old ? ev : x)) : [...(d.events || []), ev];
      ADM.edit = null; changed(); return say(`${ev.title} is saved. Publish to show everyone.`, "dirty");
    }
    if (a === "wr-preview") { admClose(); return openWrapped(true); }
  });

  /* =====================================================================
     🎁  GAME ZONE WRAPPED (December 1–31)
     ===================================================================== */
  const GENRE = { strategy: ["iron-atoll.html", "pixel-front.html", "hexfall.html", "word-ladder.html", "passive-aggressive-chess.html"],
    tycoon: ["going-once.html", "SkyVault.html", "mogul-life.html", "playerbase.html", "mow-money.html", "midnight-velvet.html", "totally-legit-solutions.html", "lemonade-empire.html"],
    action: ["room-9-bart.html", "dead-miles.html", "five-wilds.html", "riftbreakers.html", "flopfight3d.html", "VoltWheelie.html", "classic-arena.html", "parallel-parking-pro.html"], arcade: ["mainstage.html", "headliner.html", "monkey-bloom.html", "retro-arcade.html", "type-or-sink.html", "beatstorm.html"],
    builder: ["pocket-planet.html", "backyard-to-orbit.html", "logo-sketch.html"], horror: ["lighthouse-9.html", "silent-night.html", "After Hours.html", "night-shift.html"] };
  const PERSONAS = {
    strategy: ["🧠", "The Mastermind", "You think three moves ahead. Maps, wars and big plans are your thing.", "#3a7bff"],
    tycoon: ["💰", "The Tycoon", "Money, markets and empires. You can't stop growing that number.", "#f3c14b"],
    action: ["⚡", "The Daredevil", "Fast, loud and a little reckless. Speed and action keep you coming back.", "#ff5c5c"],
    arcade: ["🕹️", "The Arcade Legend", "Quick rounds, high scores and one more try. Always one more try.", "#c13cff"],
    builder: ["🛠️", "The Inventor", "Why play the game when you can build something crazy in it?", "#1fd1a5"],
    horror: ["🔦", "The Brave One", "You walked into the dark on purpose. Respect.", "#9b1b30"],
    mixed: ["🌈", "The All-Rounder", "Strategy, speed, money, scares: you play a bit of everything.", "#22e4ff"],
    rookie: ["🌱", "The Rookie", "Your Game Zone story is just getting started. Next year is yours!", "#3ddc84"],
  };
  function buildWrapped(year) {
    const Y = ST.data.y[year] || ST.year(year), shown = GAMES.filter(g => !relHidden(g.file));
    const extra = year === new Date().getFullYear() ? triedFromSaves() : new Set();
    const files = new Set([...Object.keys(Y.g).filter(f => gameOf(f)), ...[...extra].filter(f => gameOf(f))]);
    const played = [...files].map(f => { const g = Y.g[f] || { p: 0, s: 0, dd: [] }, G = gameOf(f); return { file: f, title: G.title, color: G.color, secs: g.s || 0, plays: g.p || 0, days: (g.dd || []).length, first: g.f || 0 }; })
      .sort((a, b) => (b.secs - a.secs) || (b.plays - a.plays));
    const secs = played.reduce((a, p) => a + p.secs, 0);
    if (played[0]) { const p = played[0], share = secs ? p.secs / secs : 0;
      p.line = share >= .5 ? `That's ${Math.round(share * 100)}% of all your play time. It's officially YOUR game.` : p.plays > 4 ? `You kept coming back to it: ${p.plays} sessions this year.` : "Out of every game on Game Zone, this one was your favorite."; }
    const activeDays = [...new Set([...Object.keys(Y.v), ...Object.keys(Y.d)])].sort();
    // longest streak of days in a row
    let streak = { n: 0, from: "", to: "" }, run = 0, from = "";
    const dayNum = s => { const [m, d] = s.split("-").map(Number); return Math.round(new Date(year, m - 1, d) / 864e5); };
    activeDays.forEach((d, i) => { if (i && dayNum(d) - dayNum(activeDays[i - 1]) === 1) run++; else { run = 1; from = d; } if (run > streak.n) streak = { n: run, from, to: d }; });
    const busiestE = Object.entries(Y.d).sort((a, b) => b[1] - a[1])[0];
    const firstPlayed = played.filter(p => p.first).sort((a, b) => a.first - b.first);
    const loyal = played.slice().sort((a, b) => b.days - a.days)[0];
    // gamer type
    const gs = {}; for (const [g, list] of Object.entries(GENRE)) gs[g] = played.filter(p => list.includes(p.file)).reduce((a, p) => a + (p.secs || p.plays * 60 || 30), 0);
    const tot = Object.values(gs).reduce((a, b) => a + b, 0), topG = Object.entries(gs).sort((a, b) => b[1] - a[1])[0];
    const pk = !tot ? "rookie" : topG[1] / tot < .4 && played.length >= 6 ? "mixed" : topG[0];
    const hours = Y.h.slice(), peak = hours.indexOf(Math.max(...hours));
    const traits = [];
    if (secs >= 60) traits.push(peak >= 5 && peak < 12 ? "🌅 Early Bird" : peak < 17 && peak >= 12 ? "☀️ Afternoon Ace" : peak >= 17 && peak < 22 ? "🌆 Evening Hero" : "🦉 Night Owl");
    if (played.length >= 10) traits.push("🧭 Explorer");
    if (played[0] && secs && played[0].secs / secs > .5) traits.push("💖 Loyal");
    if (FR.list().length) traits.push("👥 Social");
    const wsum = Y.w.reduce((a, b) => a + b, 0); if (wsum && (Y.w[0] + Y.w[6]) / wsum > .45) traits.push("🛋️ Weekend Warrior");
    // community
    const votes = []; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i), m = /^gz-vote-(\d+)$/.exec(k); if (m && new Date(+m[1]).getFullYear() === year) votes.push(localStorage.getItem(k)); } } catch {}
    const vc = {}; votes.forEach(v => { vc[v] = (vc[v] || 0) + 1; }); const vf = Object.entries(vc).sort((a, b) => b[1] - a[1])[0];
    // Game Zone's own year
    const inYear = n => n.when && n.when.getFullYear() === year;
    const allNews = NEWS.filter(inYear);
    const site = { games: shown.length, newGames: allNews.filter(n => /^new game/i.test(n.title)).length, updates: allNews.filter(n => n.game && !/^new game/i.test(n.title)).length,
      events: (VIEW.events || []).filter(e => new Date(ts(e.start)).getFullYear() === year && ts(e.start) <= now()).length
        + seasonWindows(year).filter(w => w.start.getFullYear() === year && w.end > new Date(2026, 9, 20) && w.start <= new Date()).length };   // seasonal events started on Oct 20, 2026
    const lng = Y.lng && gameOf(Y.lng.f) ? { secs: Y.lng.s, title: gameTitle(Y.lng.f), at: Y.lng.at } : null;
    const qk = Y.qk && gameOf(Y.qk.f) ? { secs: Y.qk.s, title: gameTitle(Y.qk.f) } : null;
    const since = new Date(ST.data.since);
    return {
      year, name: pfName(), av: PF.av, col: PF.col, id: ME.id,
      games: shown.map(g => ({ file: g.file, title: g.title, color: g.color })), total: shown.length, tried: played.length, played, secs, sessions: Y.ses || 0,
      activeDays, visits: Object.values(Y.v).reduce((a, b) => a + b, 0), streak, hours, wd: Y.w.slice(),
      longest: lng, busiest: busiestE ? { day: busiestE[0], secs: busiestE[1] } : null, quickest: qk,
      first: firstPlayed[0] ? { title: firstPlayed[0].title, at: firstPlayed[0].first } : null,
      newest: firstPlayed.length > 1 ? { title: firstPlayed[firstPlayed.length - 1].title, at: firstPlayed[firstPlayed.length - 1].first } : null,
      loyal: loyal && loyal.days > 1 ? { title: loyal.title, days: loyal.days } : null,
      highlights: year === new Date().getFullYear() ? highlights() : [],
      persona: { emoji: PERSONAS[pk][0], name: PERSONAS[pk][1], desc: PERSONAS[pk][2], color: PERSONAS[pk][3], traits: traits.slice(0, 4) },
      community: { votes: votes.length, voteFav: vf && vf[1] > 1 ? gameTitle(vf[0]) : "", events: Y.ev || [], news: Y.news || 0, friends: FR.list().length, eggs: Y.eggs || 0, cred: Y.cred || 0, rnd: Y.rnd || 0, info: Y.info || 0, srch: Y.srch || 0 },
      site, trackedFrom: since.getFullYear() === year && since.getMonth() > 0 ? since.toLocaleDateString("en-GB", { day: "numeric", month: "long" }) : "",
    };
  }
  let wrLoading = null;
  function loadWrapped() {
    if (window.GZW) return Promise.resolve();
    return wrLoading || (wrLoading = new Promise((res, rej) => { const s = document.createElement("script"); s.src = "gz-wrapped.js"; s.onload = res; s.onerror = () => { wrLoading = null; rej(); }; document.head.appendChild(s); }));
  }
  let musicWas = false;
  async function openWrapped(preview) {
    if (!isDec() && !preview) { inToast("🎁 Game Zone Wrapped", "Your year on Game Zone arrives on December 1. Keep playing!", "./"); return; }
    if (window.GZW?.isOpen) return;
    try { await loadWrapped(); } catch { inToast("😕 Couldn't open Wrapped", "Check your internet and try again.", "./"); return; }
    const year = new Date().getFullYear();
    ST.tick(); ST.save();
    musicWas = !music.paused; music.pause(); hideToast(false); closeNews(); closePanel(); closeInfo();
    GZW.open(buildWrapped(year), {
      song: "wrapped-music.mp3", beep,
      onDone() { if (!preview) { const y = ST.year(); y.wr = (y.wr || 0) + 1; ST.save(); } },
      onClose() { if (musicWas) { music.volume = musicVol; playMusic(); } },
    });
  }
  window.gzOpenWrapped = openWrapped;

  // the December banner on Game Zone
  function renderWrappedBanner() {
    const d = new Date(), y = d.getFullYear(), hide = store.get("gz-wr-hide") === String(y);
    let el = $("#wr-banner");
    if (!isDec(d) || hide || GZ_BANNED) { el?.remove(); return; }
    if (el) return;
    el = document.createElement("section"); el.id = "wr-banner"; el.className = "gzp-banner";
    el.innerHTML = `<div class="gifts">${["🎁", "🎮", "⭐", "🎁", "🏆", "✨", "🎁"].map((g, i) => `<i style="left:${6 + i * 14}%;animation-delay:${-i * 1.1}s">${g}</i>`).join("")}</div>
      <div class="ic">🎁</div><div class="tx"><small>December only · until the 31st</small><h3>Your Game Zone Wrapped ${y} is here!</h3><p>Your top games, play time, records, gamer type and more. Turn the sound up! 🔊</p></div>
      <button class="go">▶ Watch my Wrapped</button><button class="x" title="Hide until next year" aria-label="Hide">✕</button>`;
    el.querySelector(".go").onclick = () => openWrapped(false);
    el.querySelector(".x").onclick = () => { store.set("gz-wr-hide", String(y)); el.remove(); };
    const anchor = $("#ev-banner") || $("#gotw");
    $("#app").insertBefore(el, anchor);
  }
  renderWrappedBanner();
  setInterval(renderWrappedBanner, 60e3);
  // a one-time invite at the start of December
  setTimeout(() => {
    const y = new Date().getFullYear();
    if (isDec() && store.get("gz-wr-invite") !== String(y) && $("#terms").hidden && !GZ_BANNED) {
      store.set("gz-wr-invite", String(y));
      inToast(`🎁 Game Zone Wrapped ${y}`, "Your year on Game Zone is ready. Every game, every minute, every late night.", "./#wrapped", "#ff3d81");
    }
  }, 6000);

  /* ---------------- links from notifications, and on start-up ---------------- */
  function route(url) {
    const u = new URL(url, location.href), play = u.searchParams.get("play");
    if (u.hash === "#wrapped") return setTimeout(() => openWrapped(false), 400);
    if (u.hash === "#friends" || u.hash === "#profile") return openPanel(u.hash === "#friends" ? "friends" : "me");
    if (play && gameOf(play)) setTimeout(() => launchFile(play), 300);
  }
  if (/[?&]play=|#(wrapped|friends|profile)$/.test(location.search + location.hash)) {
    const url = location.href;
    history.replaceState(history.state, "", location.pathname);
    setTimeout(() => route(url), 1200);
  }

  /* ---------------- run with every settings change ---------------- */
  const followSeason = () => { const w = activeSeason(); if ((w?.key || null) !== seasonKey) applySeason(w); else { if (w && !seasonPreview) seasonWin = w; updateChip(); } };
  VIEW_HOOKS.push(() => { renderReleases(); renderEvent(); followSeason(); });
  renderReleases(); renderEvent(); followSeason();
  setTimeout(checkNotifs, 5000);
})();
