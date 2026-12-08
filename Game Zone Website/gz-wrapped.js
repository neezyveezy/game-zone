/* =====================================================================
   🎁  GAME ZONE WRAPPED
   Your year on Game Zone as a story you tap through, with its own song.
   Game Zone (index.html) collects the numbers on this device and calls
   GZW.open(data, options). This file only shows them.
   Song: "Christmas Upbeat Funk" by grossmusic2000 (Pixabay).
   ===================================================================== */
(function () {
  "use strict";
  if (window.GZW) return;

  /* ---------------- look ---------------- */
  const css = `
#gzw { position: fixed; inset: 0; z-index: 2147483000; background: #0b0618; color: #fff; overflow: hidden; user-select: none; -webkit-user-select: none;
  font-family: "Nunito", "Trebuchet MS", system-ui, sans-serif; touch-action: manipulation; }
#gzw * { box-sizing: border-box; margin: 0; padding: 0; }
#gzw .w-fx { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 4; pointer-events: none; }
#gzw .w-bars { position: absolute; top: 12px; left: 12px; right: 12px; z-index: 6; display: flex; gap: 4px; }
#gzw .w-bars i { flex: 1; height: 4px; border-radius: 4px; background: rgba(255,255,255,.25); overflow: hidden; }
#gzw .w-bars b { display: block; height: 100%; width: 0; background: #fff; border-radius: 4px; }
#gzw .w-top { position: absolute; top: 24px; left: 14px; right: 14px; z-index: 6; display: flex; align-items: center; gap: 8px; }
#gzw .w-brand { flex: 1; font: 800 .72rem "Nunito", sans-serif; letter-spacing: .26em; text-transform: uppercase; opacity: .85; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
#gzw .w-ib { border: 0; cursor: pointer; width: 38px; height: 38px; border-radius: 50%; background: rgba(0,0,0,.28); color: #fff; font-size: 1rem; display: grid; place-items: center;
  box-shadow: inset 0 0 0 1px rgba(255,255,255,.18); }
#gzw .w-ib:hover { background: rgba(0,0,0,.45); }
#gzw .w-paused { position: absolute; left: 50%; bottom: 22px; transform: translateX(-50%); z-index: 6; font-weight: 800; font-size: .8rem; letter-spacing: .2em; padding: 6px 12px;
  border-radius: 999px; background: rgba(0,0,0,.4); opacity: 0; transition: opacity .2s; pointer-events: none; }
#gzw.paused .w-paused { opacity: 1; }
#gzw .w-stage { position: absolute; inset: 0; z-index: 2; }
#gzw .w-slide { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; text-align: center;
  padding: 86px 20px 56px; overflow: hidden; background: var(--b0); animation: w-slide-in .55s cubic-bezier(.2,.9,.3,1) both; }
#gzw .w-slide.out { animation: w-slide-out .45s ease-in both; }
@keyframes w-slide-in { from { opacity: 0; transform: scale(1.06); } }
@keyframes w-slide-out { to { opacity: 0; transform: scale(.94); } }
#gzw .w-slide::before, #gzw .w-slide::after { content: ""; position: absolute; width: 75vmax; height: 75vmax; border-radius: 50%; filter: blur(70px); opacity: .6; pointer-events: none; }
#gzw .w-slide::before { background: var(--b1); top: -28vmax; left: -24vmax; animation: w-blob 9s ease-in-out infinite alternate; }
#gzw .w-slide::after { background: var(--b2); bottom: -32vmax; right: -26vmax; animation: w-blob 11s ease-in-out -5s infinite alternate-reverse; }
@keyframes w-blob { to { transform: translate(14vmax, 10vmax) scale(1.25) rotate(50deg); } }
#gzw .w-slide > * { position: relative; z-index: 1; max-width: 640px; }
#gzw .w-in { opacity: 0; animation: w-up .75s cubic-bezier(.2,1.35,.4,1) forwards; animation-delay: var(--d, 0s); }
#gzw .w-in.pop { animation-name: w-pop; animation-duration: .8s; }
#gzw .w-in.drop { animation-name: w-drop; animation-duration: .9s; }
#gzw .w-in.zoom { animation-name: w-zoom; animation-duration: 1.1s; }
#gzw .w-in.flip { animation-name: w-flip; animation-duration: .9s; }
#gzw .w-in.left { animation-name: w-left; }
@keyframes w-up { from { opacity: 0; transform: translateY(46px) scale(.92); } to { opacity: 1; transform: none; } }
@keyframes w-pop { 0% { opacity: 0; transform: scale(.2) rotate(-14deg); } 65% { opacity: 1; transform: scale(1.14) rotate(4deg); } 100% { opacity: 1; transform: none; } }
@keyframes w-drop { 0% { opacity: 0; transform: translateY(-120px) rotate(-8deg); } 60% { opacity: 1; transform: translateY(12px) rotate(2deg); } 100% { opacity: 1; transform: none; } }
@keyframes w-zoom { 0% { opacity: 0; transform: scale(3.2); filter: blur(12px); } 100% { opacity: 1; transform: none; filter: none; } }
@keyframes w-flip { 0% { opacity: 0; transform: perspective(600px) rotateY(-100deg); } 100% { opacity: 1; transform: none; } }
@keyframes w-left { from { opacity: 0; transform: translateX(-60px); } to { opacity: 1; transform: none; } }
#gzw .w-kick { font-weight: 800; font-size: .82rem; letter-spacing: .32em; text-transform: uppercase; opacity: .88; }
#gzw .w-h { font: 700 clamp(1.9rem, 6.6vw, 3.3rem)/1.06 "Fredoka", "Nunito", sans-serif; text-wrap: balance; }
#gzw .w-big { font: 700 clamp(4.2rem, 19vw, 9.5rem)/.92 "Fredoka", "Nunito", sans-serif; font-variant-numeric: tabular-nums; letter-spacing: -.02em;
  text-shadow: 0 6px 0 rgba(0,0,0,.18), 0 0 50px rgba(255,255,255,.25); }
#gzw .w-unit { font: 700 clamp(1.3rem, 4.5vw, 2rem) "Fredoka", sans-serif; opacity: .95; }
#gzw .w-sub { font-size: clamp(1rem, 3.3vw, 1.25rem); line-height: 1.45; max-width: 34ch; opacity: .93; text-wrap: balance; }
#gzw .w-small { font-size: .85rem; opacity: .7; max-width: 40ch; line-height: 1.4; }
#gzw .w-row { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; }
#gzw .w-chip { display: inline-flex; align-items: center; gap: 7px; padding: 8px 14px; border-radius: 999px; background: rgba(255,255,255,.16); font-weight: 800; font-size: .95rem;
  box-shadow: inset 0 0 0 1px rgba(255,255,255,.2); }
#gzw .w-btn { border: 0; cursor: pointer; font: 700 1.05rem "Fredoka", "Nunito", sans-serif; padding: 13px 24px; border-radius: 999px; color: #1a0b2e; background: #fff;
  box-shadow: 0 6px 0 rgba(0,0,0,.25), 0 12px 30px rgba(0,0,0,.25); transition: transform .12s; }
#gzw .w-btn:hover { transform: translateY(-2px); } #gzw .w-btn:active { transform: translateY(2px); }
#gzw .w-btn.ghost { background: rgba(255,255,255,.16); color: #fff; box-shadow: inset 0 0 0 1px rgba(255,255,255,.3); }

/* intro */
#gzw .w-logo { display: flex; gap: .02em; justify-content: center; font: 700 clamp(3rem, 15vw, 7.6rem)/1 "Fredoka", sans-serif; letter-spacing: .02em; }
#gzw .w-logo span { display: inline-block; opacity: 0; animation: w-letter .9s cubic-bezier(.2,1.6,.4,1) forwards, w-wave 2.4s ease-in-out infinite;
  animation-delay: calc(var(--i) * .08s + .2s), calc(var(--i) * .12s + 1.4s); color: var(--lc); text-shadow: 0 6px 0 rgba(0,0,0,.25); }
@keyframes w-letter { from { opacity: 0; transform: translateY(-140px) rotate(-30deg) scale(.3); } to { opacity: 1; transform: none; } }
@keyframes w-wave { 50% { transform: translateY(-12px) rotate(-4deg); } }
#gzw .w-year { display: inline-block; font: 700 clamp(2.6rem, 10vw, 5rem)/1 "Fredoka", sans-serif; background: linear-gradient(90deg, #ffd23f, #ff3d81, #22e4ff, #ffd23f); background-size: 300% 100%;
  -webkit-background-clip: text; background-clip: text; color: transparent; animation: w-shim 3s linear infinite; }
@keyframes w-shim { to { background-position: 300% 0; } }
#gzw .w-float { position: absolute; font-size: 2.2rem; animation: w-floaty 6s ease-in-out infinite; opacity: .9; z-index: 0 !important; }
@keyframes w-floaty { 50% { transform: translateY(-26px) rotate(14deg); } }

/* hello */
#gzw .w-av { width: 150px; height: 150px; border-radius: 50%; display: grid; place-items: center; font-size: 84px; background: rgba(255,255,255,.14);
  box-shadow: 0 0 0 6px var(--pc), 0 0 0 14px rgba(255,255,255,.12), 0 0 70px var(--pc); }
#gzw .w-av.spin { animation: w-pop .8s cubic-bezier(.2,1.35,.4,1) both, w-glow 2.2s ease-in-out .8s infinite; }
@keyframes w-glow { 50% { box-shadow: 0 0 0 10px var(--pc), 0 0 0 20px rgba(255,255,255,.1), 0 0 110px var(--pc); } }

/* marquee */
#gzw .w-marq { width: 120vw; max-width: none !important; overflow: hidden; transform: rotate(-4deg); }
#gzw .w-marq > div { display: flex; gap: 10px; width: max-content; animation: w-marq 22s linear infinite; }
#gzw .w-marq.rev > div { animation-direction: reverse; }
#gzw .w-marq span { padding: 9px 16px; border-radius: 12px; font: 700 1rem "Fredoka", sans-serif; color: #120a20; background: var(--c); white-space: nowrap; }
@keyframes w-marq { to { transform: translateX(-50%); } }

/* compare list */
#gzw .w-cmp { display: grid; gap: 8px; width: min(420px, 100%); }
#gzw .w-cmp div { display: flex; align-items: center; gap: 12px; padding: 10px 14px; border-radius: 14px; background: rgba(0,0,0,.22); text-align: left; font-weight: 700; }
#gzw .w-cmp b { font-size: 1.6rem; }

/* calendar */
#gzw .w-cal { display: grid; gap: 3px; width: min(420px, 100%); }
#gzw .w-cal .m { display: grid; grid-template-columns: 26px repeat(31, 1fr); gap: 2px; align-items: center; }
#gzw .w-cal .m small { font-size: .6rem; font-weight: 800; opacity: .7; text-align: left; letter-spacing: .05em; }
#gzw .w-cal i { aspect-ratio: 1; border-radius: 2px; background: rgba(255,255,255,.1); }
#gzw .w-cal i.x { visibility: hidden; }
#gzw .w-cal i.on { animation: w-cell .5s ease-out forwards; animation-delay: calc(var(--i) * 6ms + .5s); }
@keyframes w-cell { to { background: #fff; box-shadow: 0 0 8px #fff; } }

/* explorer */
#gzw .w-tiles { display: grid; grid-template-columns: repeat(auto-fill, minmax(84px, 1fr)); gap: 7px; width: min(560px, 100%); }
#gzw .w-tile { aspect-ratio: 1.25; border-radius: 12px; display: grid; place-items: center; padding: 6px; font: 700 .72rem/1.15 "Fredoka", sans-serif; background: rgba(0,0,0,.3);
  color: rgba(255,255,255,.35); box-shadow: inset 0 0 0 1px rgba(255,255,255,.12); opacity: 0; animation: w-flip .6s ease-out forwards; animation-delay: calc(var(--i) * .07s + .5s); }
#gzw .w-tile.on { background: var(--c); color: #120a20; box-shadow: 0 0 18px var(--c); }

/* drumroll + reveal */
#gzw .w-dots { display: flex; gap: 14px; } #gzw .w-dots i { width: 18px; height: 18px; border-radius: 50%; background: #fff; animation: w-bounce .6s ease-in-out infinite alternate; }
#gzw .w-dots i:nth-child(2) { animation-delay: .2s; } #gzw .w-dots i:nth-child(3) { animation-delay: .4s; }
@keyframes w-bounce { to { transform: translateY(-22px); opacity: .5; } }
#gzw .w-reveal { font: 700 clamp(2.6rem, 11vw, 6rem)/1 "Fredoka", sans-serif; color: var(--gc); text-shadow: 0 0 40px var(--gc), 0 6px 0 rgba(0,0,0,.3); text-wrap: balance; }
#gzw .w-rays { position: absolute; left: 50%; top: 50%; width: 160vmax; height: 160vmax; margin: -80vmax 0 0 -80vmax; z-index: 0 !important; opacity: .22; max-width: none !important;
  background: repeating-conic-gradient(from 0deg, var(--gc) 0 8deg, transparent 8deg 20deg); animation: w-rot 30s linear infinite; }
@keyframes w-rot { to { transform: rotate(360deg); } }

/* top 5 */
#gzw .w-top5 { display: grid; gap: 10px; width: min(520px, 100%); }
#gzw .w-t5 { display: grid; grid-template-columns: 34px 1fr; gap: 10px; align-items: center; text-align: left; }
#gzw .w-t5 > b { font: 700 1.6rem "Fredoka", sans-serif; opacity: .9; }
#gzw .w-t5 .bar { position: relative; height: 46px; border-radius: 12px; background: rgba(0,0,0,.25); overflow: hidden; }
#gzw .w-t5 .bar i { position: absolute; inset: 0 auto 0 0; width: 0; background: var(--c); border-radius: 12px; transition: width 1.3s cubic-bezier(.2,.9,.3,1); box-shadow: 0 0 20px var(--c); }
#gzw .w-t5 .bar span { position: absolute; left: 12px; right: 12px; top: 50%; transform: translateY(-50%); display: flex; justify-content: space-between; gap: 8px;
  font: 700 1rem "Fredoka", sans-serif; color: #fff; text-shadow: 0 1px 3px rgba(0,0,0,.6); white-space: nowrap; }
#gzw .w-t5 .bar em { font-style: normal; opacity: .9; font-size: .88rem; }

/* clock */
#gzw .w-clock { width: min(300px, 70vw); aspect-ratio: 1; }
#gzw .w-clock line.h { stroke: #fff; stroke-width: 7; stroke-linecap: round; stroke-dasharray: var(--l) 400; stroke-dashoffset: var(--l); animation: w-dash .8s ease-out forwards;
  animation-delay: calc(var(--i) * 45ms + .4s); }
#gzw .w-clock line.h.peak { stroke: #ffd23f; filter: drop-shadow(0 0 6px #ffd23f); }
@keyframes w-dash { to { stroke-dashoffset: 0; } }
#gzw .w-clock text { fill: rgba(255,255,255,.75); font: 700 11px "Nunito", sans-serif; text-anchor: middle; dominant-baseline: middle; }
#gzw .w-week { display: flex; gap: 6px; align-items: flex-end; height: 70px; }
#gzw .w-week div { display: flex; flex-direction: column; align-items: center; gap: 4px; font-size: .7rem; font-weight: 800; }
#gzw .w-week i { width: 26px; border-radius: 6px 6px 3px 3px; background: rgba(255,255,255,.85); height: 0; transition: height 1s cubic-bezier(.2,.9,.3,1); }
#gzw .w-week .fav i { background: #ffd23f; box-shadow: 0 0 12px #ffd23f; }

/* record tiles */
#gzw .w-recs { display: grid; gap: 10px; width: min(500px, 100%); }
#gzw .w-rec { display: flex; align-items: center; gap: 14px; padding: 14px 16px; border-radius: 18px; background: rgba(0,0,0,.25); text-align: left; box-shadow: inset 0 0 0 1px rgba(255,255,255,.14); }
#gzw .w-rec > b { font-size: 2.1rem; }
#gzw .w-rec small { display: block; font-size: .72rem; font-weight: 800; letter-spacing: .16em; text-transform: uppercase; opacity: .75; }
#gzw .w-rec strong { display: block; font: 700 1.25rem "Fredoka", sans-serif; }
#gzw .w-rec span { font-size: .9rem; opacity: .85; }

/* personality card */
#gzw .w-pcard { position: relative; width: min(300px, 76vw); aspect-ratio: .72; border-radius: 26px; padding: 22px 18px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px;
  background: linear-gradient(160deg, var(--pc), #1a0b2e 75%); box-shadow: 0 30px 80px rgba(0,0,0,.45), 0 0 0 2px rgba(255,255,255,.35), 0 0 60px var(--pc); overflow: hidden; }
#gzw .w-pcard::after { content: ""; position: absolute; inset: -50%; background: linear-gradient(115deg, transparent 40%, rgba(255,255,255,.45) 50%, transparent 60%);
  animation: w-holo 3.2s ease-in-out 1.2s infinite; }
@keyframes w-holo { from { transform: translateX(-60%); } to { transform: translateX(60%); } }
#gzw .w-pcard .e { font-size: 5rem; line-height: 1; filter: drop-shadow(0 6px 10px rgba(0,0,0,.3)); }
#gzw .w-pcard small { font-weight: 800; letter-spacing: .3em; font-size: .7rem; opacity: .85; }
#gzw .w-pcard h3 { font: 700 2rem/1 "Fredoka", sans-serif; text-transform: uppercase; }
#gzw .w-pcard p { font-size: .92rem; line-height: 1.4; opacity: .92; }

/* highlight + stat tiles */
#gzw .w-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; width: min(560px, 100%); }
#gzw .w-hl { padding: 14px; border-radius: 18px; background: rgba(0,0,0,.25); text-align: left; box-shadow: inset 0 0 0 1px rgba(255,255,255,.14), inset 4px 0 0 var(--c); }
#gzw .w-hl small { display: block; color: var(--c); font-weight: 800; font-size: .72rem; letter-spacing: .12em; text-transform: uppercase; margin-bottom: 4px; filter: brightness(1.3); }
#gzw .w-hl b { font: 700 1.05rem/1.25 "Fredoka", sans-serif; }
#gzw .w-st { padding: 14px 10px; border-radius: 18px; background: rgba(0,0,0,.25); box-shadow: inset 0 0 0 1px rgba(255,255,255,.14); }
#gzw .w-st b { display: block; font: 700 2rem/1 "Fredoka", sans-serif; }
#gzw .w-st span { font-size: .82rem; font-weight: 700; opacity: .85; }

/* poster */
#gzw .w-poster { width: min(340px, 82vw); border-radius: 24px; padding: 18px 18px 16px; text-align: left; display: grid; gap: 10px;
  background: linear-gradient(165deg, #ff3d81, #8b5cff 45%, #22e4ff); color: #fff; box-shadow: 0 30px 80px rgba(0,0,0,.5), 0 0 0 2px rgba(255,255,255,.4); }
#gzw .w-poster header { display: flex; align-items: center; gap: 10px; }
#gzw .w-poster header i { font-style: normal; width: 50px; height: 50px; border-radius: 50%; display: grid; place-items: center; font-size: 30px; background: rgba(0,0,0,.25); box-shadow: 0 0 0 3px var(--pc); }
#gzw .w-poster header b { display: block; font: 700 1.25rem/1.1 "Fredoka", sans-serif; }
#gzw .w-poster header small { font-weight: 800; letter-spacing: .18em; font-size: .62rem; opacity: .9; }
#gzw .w-poster ol { list-style: none; display: grid; gap: 4px; padding: 10px 12px; border-radius: 14px; background: rgba(0,0,0,.22); }
#gzw .w-poster ol li { display: flex; gap: 8px; font: 700 .95rem "Fredoka", sans-serif; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
#gzw .w-poster ol li em { font-style: normal; opacity: .7; width: 1.1em; }
#gzw .w-poster .ps { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
#gzw .w-poster .ps div { padding: 8px 10px; border-radius: 12px; background: rgba(0,0,0,.22); }
#gzw .w-poster .ps b { display: block; font: 700 1.25rem/1.1 "Fredoka", sans-serif; }
#gzw .w-poster .ps span { font-size: .7rem; font-weight: 800; letter-spacing: .08em; text-transform: uppercase; opacity: .85; }
#gzw .w-poster footer { font-size: .66rem; font-weight: 800; letter-spacing: .18em; text-transform: uppercase; opacity: .85; text-align: center; }
@media (max-height: 680px) { #gzw .w-slide { gap: 9px; padding-top: 74px; } #gzw .w-big { font-size: clamp(3.4rem, 15vw, 6rem); } #gzw .w-av { width: 110px; height: 110px; font-size: 60px; } }
@media (prefers-reduced-motion: reduce) { #gzw *, #gzw *::before, #gzw *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; animation-delay: 0s !important; } }
`;

  /* ---------------- helpers ---------------- */
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const fmtN = n => Math.round(n).toLocaleString("en-US");
  function fmtDur(s) {
    s = Math.round(s || 0);
    if (s < 60) return s + " sec";
    const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60);
    return h ? `${h}h ${m}m` : `${m} min${s % 60 && m < 10 ? " " + (s % 60) + "s" : ""}`;
  }
  const dayName = md => { const [m, d] = md.split("-").map(Number); return `${MONTHS[m - 1]} ${d}`; };
  const dateOf = ms => { const d = new Date(ms); return `${MONTHS[d.getMonth()]} ${d.getDate()}`; };
  const dl = (i, base = 0, step = .12) => `style="--d:${(base + i * step).toFixed(2)}s"`;
  const plural = (n, one, many = one + "s") => `${fmtN(n)} ${n === 1 ? one : many}`;
  function hourPersona(peak) {
    if (peak >= 5 && peak < 12) return ["🌅", "Early Bird", "You were gaming while everyone else was still waking up."];
    if (peak >= 12 && peak < 17) return ["☀️", "Afternoon Ace", "Afternoons were your prime time. Homework can wait, right?"];
    if (peak >= 17 && peak < 22) return ["🌆", "Evening Hero", "When the sun went down, you logged on."];
    return ["🦉", "Night Owl", "Lights off, screen on. You did your best gaming in the dark."];
  }

  /* ---------------- particles ---------------- */
  function makeFx(cv) {
    const c = cv.getContext("2d"), parts = [], sprites = {};
    let raf = 0, last = 0, rain = null, works = 0, W = 0, H = 0, dpr = 1;
    const size = () => { dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0); };
    const sprite = ch => {
      if (sprites[ch]) return sprites[ch];
      const s = document.createElement("canvas"), x = s.getContext("2d"), f = '64px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';
      x.font = f; s.width = Math.ceil(x.measureText(ch).width) + 10; s.height = 84; x.font = f; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(ch, s.width / 2, 44);
      return sprites[ch] = s;
    };
    const R = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
    function loop(now) {
      const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
      c.clearRect(0, 0, W, H);
      if (rain && now < rain.until) for (let k = rain.rate * dt + Math.random(); k >= 1; k--)
        parts.push({ ch: pick(rain.chars), x: R(0, W), y: -40, vx: R(-20, 20), vy: R(rain.up ? -260 : 90, rain.up ? -140 : 200), g: rain.up ? -10 : 0, vr: R(-2, 2), r: 0, s: R(22, 40), life: 9, up: rain.up });
      if (rain && rain.up) for (const p of parts) if (p.up && p.y === -40) p.y = H + 40;
      if (works && Math.random() < works * dt) { const x = R(.15, .85) * W, y = R(.12, .45) * H, col = pick(["#ffd23f", "#ff3d81", "#22e4ff", "#3ddc84", "#ffffff", "#8b5cff"]); boom(x, y, col, 70); }
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.vy += (p.g || 0) * dt; if (p.drag) { p.vx *= 1 - p.drag * dt; p.vy *= 1 - p.drag * dt; }
        p.x += p.vx * dt; p.y += p.vy * dt; p.r += (p.vr || 0) * dt; p.life -= dt;
        if (p.life <= 0 || p.y > H + 80 || p.y < -120 || p.x < -80 || p.x > W + 80) { parts.splice(i, 1); continue; }
        c.globalAlpha = Math.min(1, p.life * 1.6);
        if (p.ch) { const sp = sprite(p.ch), k = p.s / 84; c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.drawImage(sp, -sp.width * k / 2, -42 * k, sp.width * k, 84 * k); c.restore(); }
        else if (p.spark) { c.strokeStyle = p.col; c.lineWidth = 2.2; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * .04, p.y - p.vy * .04); c.stroke(); }
        else { c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.scale(1, Math.cos(p.r * 3)); c.fillStyle = p.col; c.fillRect(-4, -6, 8, 12); c.restore(); }
      }
      c.globalAlpha = 1;
      raf = parts.length || (rain && now < rain.until) || works ? requestAnimationFrame(loop) : 0;
    }
    const go = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } };
    function boom(x, y, col, n) {
      for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, sp = R(120, 300); parts.push({ spark: 1, col, x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 120, drag: 1.4, life: R(.8, 1.4) }); }
      go();
    }
    addEventListener("resize", size);
    return {
      size,
      confetti(n = 120, cols = ["#ffd23f", "#ff3d81", "#22e4ff", "#3ddc84", "#ffffff", "#8b5cff"], x = W / 2, y = H * .35) {
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        for (let i = 0; i < n; i++) { const a = R(0, Math.PI * 2), sp = R(200, 620); parts.push({ col: pick(cols), x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 260, g: 640, drag: .9, vr: R(-8, 8), r: R(0, 6), life: R(2.2, 3.6) }); }
        go();
      },
      emoji(chars, n = 24, x = W / 2, y = H / 2) {
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        for (let i = 0; i < n; i++) { const a = R(0, Math.PI * 2), sp = R(160, 420); parts.push({ ch: pick(chars), x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 200, g: 700, vr: R(-5, 5), r: 0, s: R(24, 42), life: R(1.6, 2.6) }); }
        go();
      },
      rain(chars, rate = 6, secs = 6, up = false) { if (matchMedia("(prefers-reduced-motion: reduce)").matches) return; rain = { chars, rate, until: performance.now() + secs * 1000, up }; go(); },
      fireworks(on) { works = on ? 2.2 : 0; if (on) go(); },
      boom,
      clear() { parts.length = 0; rain = null; works = 0; },
      stop() { cancelAnimationFrame(raf); raf = 0; parts.length = 0; rain = null; works = 0; removeEventListener("resize", size); },
    };
  }

  /* ---------------- the slides ---------------- */
  function buildSlides(D) {
    const S = [], top = D.played.filter(p => p.secs > 0 || p.plays > 0), first = top[0];
    const pc = D.col || "#22e4ff", Y = D.year;
    const PAL = {
      intro: ["#14082b", "#8b5cff", "#ff3d81"], hello: ["#0d1b3d", "#22e4ff", "#8b5cff"], site: ["#1d0a2a", "#ff3d81", "#ffd23f"],
      time: ["#062a2a", "#1fd1a5", "#22a6ff"], days: ["#2a1400", "#ff9a3c", "#ff3d81"], explore: ["#0e2a12", "#3ddc84", "#22e4ff"],
      drum: ["#000000", "#3a1e66", "#1b0f33"], top5: ["#25082c", "#c13cff", "#ff3d81"], clock: ["#0a0f2c", "#3a5bff", "#8b5cff"],
      recs: ["#2c0a12", "#ff5c5c", "#ff9a3c"], hl: ["#0b2236", "#22e4ff", "#3ddc84"], comm: ["#2a2300", "#ffd23f", "#ff9a3c"],
      firsts: ["#170b33", "#8b5cff", "#22e4ff"], end: ["#12061f", "#ff3d81", "#8b5cff"],
    };
    const add = (key, dur, html, enter) => S.push({ key, dur, html, enter, pal: PAL[key] || PAL.intro });

    // 1. intro
    add("intro", 0, () => {
      const word = "WRAPPED", cols = ["#ffd23f", "#ff3d81", "#22e4ff", "#3ddc84", "#ff9a3c", "#c13cff", "#ffffff"];
      const floats = ["🎮", "🕹️", "👾", "🏆", "🎁", "⭐", "🔥", "🎉"].map((e, i) => `<span class="w-float" style="left:${8 + i * 11.5}%;top:${i % 2 ? 14 : 78}%;animation-delay:${-i * .7}s">${e}</span>`).join("");
      return `${floats}<p class="w-kick w-in" ${dl(0, .1)}>Game Zone</p>
        <div class="w-logo">${[...word].map((ch, i) => `<span style="--i:${i};--lc:${cols[i % cols.length]}">${ch}</span>`).join("")}</div>
        <div class="w-in pop" ${dl(0, 1)}><span class="w-year">${Y}</span></div>
        <p class="w-sub w-in" ${dl(0, 1.3)}>Your year on Game Zone, every game, every minute, every late night. Turn the sound up! 🔊</p>
        <button class="w-btn w-in pop" ${dl(0, 1.7)} data-w="start">▶ Let's go!</button>`;
    }, fx => setTimeout(() => fx.confetti(90), 900));

    // 2. hello
    add("hello", 6500, () => `
      <div class="w-av spin" style="--pc:${pc}">${esc(D.av)}</div>
      <p class="w-kick w-in" ${dl(0, .5)}>Hey there</p>
      <h2 class="w-h w-in" ${dl(0, .7)}>${esc(D.name)}!</h2>
      <p class="w-sub w-in" ${dl(0, 1.2)}>${D.secs > 0 ? `${Y} was a big year on Game Zone, and you were part of it. Let's see what you got up to.` : `Welcome to your very first Game Zone Wrapped. Let's see how your story starts.`}</p>
      <p class="w-chip w-in" ${dl(0, 1.7)}>🆔 ${esc(D.id)}</p>`, fx => fx.emoji(["✨", "💫", "⭐"], 26));

    // 3. Game Zone's own year
    add("site", 7500, () => {
      const chips = D.games.map(g => `<span style="--c:${g.color}">${esc(g.title)}</span>`).join("");
      return `<p class="w-kick w-in" ${dl(0, .1)}>Game Zone in ${Y}</p>
        <div class="w-big w-in pop" ${dl(0, .3)}><span data-count="${D.site.games}">0</span></div>
        <p class="w-unit w-in" ${dl(0, .5)}>games to play</p>
        <div class="w-marq w-in" ${dl(0, .8)}><div>${chips}${chips}</div></div>
        <div class="w-marq rev w-in" ${dl(0, .9)}><div>${chips}${chips}</div></div>
        <div class="w-row">${[[D.site.newGames, "brand-new games", "✨"], [D.site.updates, "updates", "🛠️"], [D.site.events, "events", "🎉"]].filter(x => x[0] > 0)
          .map((x, i) => `<span class="w-chip w-in" ${dl(i, 1.2, .15)}>${x[2]} ${fmtN(x[0])} ${x[1]}</span>`).join("")}</div>`;
    });

    // 4. play time
    add("time", 8500, () => {
      const mins = D.secs / 60, cmp = [];
      if (D.secs >= 60) {
        if (D.secs >= 5400) cmp.push(["🍿", `${(D.secs / 7200).toFixed(D.secs < 72000 ? 1 : 0)} movies back to back`]);
        if (D.secs >= 3600 * 8) cmp.push(["✈️", `${(D.secs / (3600 * 8)).toFixed(1)} flights from Amsterdam to New York`]);
        if (D.secs >= 1200) cmp.push(["🎵", `${fmtN(D.secs / 200)} songs on repeat`]);
        cmp.push(["⏱️", `${fmtN(D.sessions)} game sessions`]);
      }
      return `<p class="w-kick w-in" ${dl(0, .1)}>Time on the clock</p>
        <h2 class="w-h w-in" ${dl(0, .3)}>You played for</h2>
        <div class="w-big w-in zoom" ${dl(0, .5)}><span data-count="${Math.round(mins)}">0</span></div>
        <p class="w-unit w-in" ${dl(0, .7)}>minutes${mins >= 120 ? ` · that's ${fmtDur(D.secs)}` : ""}</p>
        ${D.secs >= 60 ? `<div class="w-cmp">${cmp.slice(0, 3).map((c, i) => `<div class="w-in left" ${dl(i, 1.3, .35)}><b>${c[0]}</b>${esc(c[1])}</div>`).join("")}</div>`
          : `<p class="w-sub w-in" ${dl(0, 1.2)}>Your clock is only just getting started. Every minute you play from now on counts!</p>`}
        ${D.trackedFrom ? `<p class="w-small w-in" ${dl(0, 2.6)}>⏳ Game Zone started counting play time on ${esc(D.trackedFrom)}.</p>` : ""}`;
    }, fx => setTimeout(() => fx.rain(["⏱️", "🎮", "⭐"], 5, 4), 600));

    // 5. days + calendar
    add("days", 8500, () => {
      const on = new Set(D.activeDays), now = new Date(), lastM = D.year === now.getFullYear() ? now.getMonth() : 11;
      // from the first month you showed up (at least 3 months, so it still looks like a calendar)
      const firstM = Math.max(0, Math.min(D.activeDays.length ? +D.activeDays[0].slice(0, 2) - 1 : lastM, lastM - 2));
      let k = 0, rows = "";
      for (let m = firstM; m <= lastM; m++) {
        const n = new Date(D.year, m + 1, 0).getDate();
        let cells = "";
        for (let d = 1; d <= 31; d++) {
          const key = `${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
          cells += d > n ? '<i class="x"></i>' : `<i class="${on.has(key) ? "on" : ""}" style="--i:${k++}"></i>`;
        }
        rows += `<div class="m"><small>${MONTHS[m]}</small>${cells}</div>`;
      }
      return `<p class="w-kick w-in" ${dl(0, .1)}>Showing up</p>
        <h2 class="w-h w-in" ${dl(0, .3)}>You came to Game Zone on</h2>
        <div class="w-big w-in pop" ${dl(0, .5)}><span data-count="${D.activeDays.length}">0</span></div>
        <p class="w-unit w-in" ${dl(0, .7)}>${D.activeDays.length === 1 ? "day" : "different days"}</p>
        <div class="w-cal w-in" ${dl(0, .4)}>${rows}</div>
        <div class="w-row">${D.streak.n > 1 ? `<span class="w-chip w-in pop" ${dl(0, 2.2)}>🔥 ${D.streak.n} days in a row</span>` : ""}${D.visits > 1 ? `<span class="w-chip w-in pop" ${dl(0, 2.4)}>🚪 opened ${plural(D.visits, "time")}</span>` : ""}</div>`;
    });

    // 6. explorer
    add("explore", 8000, () => {
      const played = new Set(D.played.map(p => p.file)), pct = D.total ? D.tried / D.total : 0;
      const badge = pct >= 1 ? ["🏅", "Game Zone Completionist", "You played EVERY single game. Legend."] : pct >= .6 ? ["🧭", "True Explorer", "You've been almost everywhere on Game Zone."]
        : pct >= .3 ? ["🗺️", "Adventurer", "A nice mix of games. There's still more to find!"] : D.tried ? ["🌱", "Just Getting Started", `${D.total - D.tried} games are still waiting for you.`] : ["📦", "Fresh Start", "Every game is still a surprise for you!"];
      return `<p class="w-kick w-in" ${dl(0, .1)}>Explorer</p>
        <h2 class="w-h w-in" ${dl(0, .3)}>You tried <span data-count="${D.tried}">0</span> of ${D.total} games</h2>
        <div class="w-tiles">${D.games.map((g, i) => `<div class="w-tile ${played.has(g.file) ? "on" : ""}" style="--i:${i};--c:${g.color}">${played.has(g.file) ? esc(g.title) : "?"}</div>`).join("")}</div>
        <p class="w-chip w-in pop" ${dl(0, 2.2)}>${badge[0]} ${badge[1]}</p><p class="w-sub w-in" ${dl(0, 2.5)}>${badge[2]}</p>`;
    });

    if (first) {
      // 7. drumroll
      add("drum", 3600, () => `<p class="w-kick w-in" ${dl(0, .1)}>The big one</p><h2 class="w-h w-in" ${dl(0, .3)}>Your #1 game of ${Y} is…</h2><div class="w-dots w-in" ${dl(0, .6)}><i></i><i></i><i></i></div>`,
        (fx, o) => { [0, 150, 300, 450, 600, 750, 900, 1050, 1200, 1350, 1500, 1650, 1800, 1950].forEach((t, k) => setTimeout(() => o.beep?.(160 + k * 25, .07, "triangle", .05), t)); });
      // 8. reveal
      add("reveal", 7500, () => `<div class="w-rays" style="--gc:${first.color}"></div>
        <p class="w-kick w-in" ${dl(0, .1)}>🏆 Your #1</p>
        <div class="w-reveal w-in zoom" style="--gc:${first.color};--d:.2s">${esc(first.title)}</div>
        <div class="w-row">${first.secs ? `<span class="w-chip w-in" ${dl(0, 1.1)}>⏱️ ${fmtDur(first.secs)}</span>` : ""}${first.plays ? `<span class="w-chip w-in" ${dl(0, 1.25)}>▶ ${plural(first.plays, "session")}</span>` : ""}${first.days > 1 ? `<span class="w-chip w-in" ${dl(0, 1.4)}>📅 ${first.days} different days</span>` : ""}</div>
        <p class="w-sub w-in" ${dl(0, 1.8)}>${esc(first.line)}</p>`,
        (fx, o) => { o.beep?.(300, .2, "triangle", .06); setTimeout(() => o.beep?.(600, .2, "triangle", .06), 160); setTimeout(() => o.beep?.(900, .4, "triangle", .06), 320); fx.confetti(160, [first.color, "#ffffff", "#ffd23f"]); });
    }

    // 9. top 5
    if (top.length > 1) add("top5", 8000, () => {
      const five = top.slice(0, 5), max = Math.max(...five.map(p => p.secs || p.plays));
      return `<p class="w-kick w-in" ${dl(0, .1)}>Your top ${five.length}</p><h2 class="w-h w-in" ${dl(0, .3)}>The games you couldn't put down</h2>
        <div class="w-top5">${five.map((p, i) => `<div class="w-t5 w-in left" ${dl(i, .6, .22)}><b>${i + 1}</b><div class="bar"><i style="--c:${p.color}" data-w="${Math.max(18, (p.secs || p.plays) / max * 100)}"></i>
          <span>${esc(p.title)}<em>${p.secs ? fmtDur(p.secs) : plural(p.plays, "play")}</em></span></div></div>`).join("")}</div>`;
    }, (fx, o, el) => setTimeout(() => el.querySelectorAll(".bar i").forEach((b, i) => setTimeout(() => { b.style.width = b.dataset.w + "%"; }, i * 220)), 700));

    // 10. clock
    if (D.secs >= 60) add("clock", 8500, () => {
      const max = Math.max(...D.hours, 1), peak = D.hours.indexOf(Math.max(...D.hours)), [em, nm, txt] = hourPersona(peak);
      let lines = "";
      for (let h = 0; h < 24; h++) {
        const a = (h / 24) * Math.PI * 2 - Math.PI / 2, len = 6 + (D.hours[h] / max) * 70, r0 = 52;
        lines += `<line class="h ${h === peak ? "peak" : ""}" style="--i:${h};--l:${len.toFixed(1)}" x1="${(150 + Math.cos(a) * r0).toFixed(1)}" y1="${(150 + Math.sin(a) * r0).toFixed(1)}" x2="${(150 + Math.cos(a) * (r0 + len)).toFixed(1)}" y2="${(150 + Math.sin(a) * (r0 + len)).toFixed(1)}"/>`;
      }
      const lbl = [[0, "midnight"], [6, "6am"], [12, "noon"], [18, "6pm"]].map(([h, t]) => { const a = (h / 24) * Math.PI * 2 - Math.PI / 2; return `<text x="${150 + Math.cos(a) * 140}" y="${150 + Math.sin(a) * 140}">${t}</text>`; }).join("");
      const wmax = Math.max(...D.wd, 1), fav = D.wd.indexOf(Math.max(...D.wd));
      return `<p class="w-kick w-in" ${dl(0, .1)}>When you play</p>
        <svg class="w-clock w-in" ${dl(0, .2)} viewBox="0 0 300 300"><circle cx="150" cy="150" r="44" fill="rgba(255,255,255,.12)"/><text x="150" y="150" style="font-size:26px">${em}</text>${lines}${lbl}</svg>
        <h2 class="w-h w-in pop" ${dl(0, 1.6)}>${em} ${nm}</h2><p class="w-sub w-in" ${dl(0, 1.9)}>${txt} Your busiest hour: ${peak}:00.</p>
        <div class="w-week w-in" ${dl(0, 2.2)}>${D.wd.map((v, i) => `<div class="${i === fav ? "fav" : ""}"><i data-h="${Math.max(4, v / wmax * 54)}"></i>${DAYS[i][0]}</div>`).join("")}</div>
        <p class="w-small w-in" ${dl(0, 2.6)}>Favorite day: ${DAYS[fav]}</p>`;
    }, (fx, o, el) => setTimeout(() => el.querySelectorAll(".w-week i").forEach(i => { i.style.height = i.dataset.h + "px"; }), 2400));

    // 11. records
    const recs = [];
    if (D.longest && D.longest.secs >= 60) recs.push(["🏃", "Longest session", fmtDur(D.longest.secs), `${D.longest.title} · ${dateOf(D.longest.at)}`]);
    if (D.busiest && D.busiest.secs >= 60) recs.push(["📆", "Busiest day", dayName(D.busiest.day), `${fmtDur(D.busiest.secs)} of gaming`]);
    if (D.quickest) recs.push(["😅", "Fastest goodbye", fmtDur(D.quickest.secs), `in ${D.quickest.title}. Rage quit?`]);
    if (D.streak.n > 1) recs.push(["🔥", "Longest streak", `${D.streak.n} days`, `${dayName(D.streak.from)} to ${dayName(D.streak.to)}`]);
    if (recs.length) add("recs", 8000, () => `<p class="w-kick w-in" ${dl(0, .1)}>Personal records</p><h2 class="w-h w-in" ${dl(0, .3)}>Your biggest moments</h2>
      <div class="w-recs">${recs.map((r, i) => `<div class="w-rec w-in flip" ${dl(i, .7, .4)}><b>${r[0]}</b><div><small>${r[1]}</small><strong>${esc(r[2])}</strong><span>${esc(r[3])}</span></div></div>`).join("")}</div>`,
      fx => setTimeout(() => fx.emoji(["🏆", "⭐", "🔥"], 20), 1200));

    // 12. game highlights
    if (D.highlights.length) add("hl", 8000, () => `<p class="w-kick w-in" ${dl(0, .1)}>Inside the games</p><h2 class="w-h w-in" ${dl(0, .3)}>What you pulled off</h2>
      <div class="w-grid">${D.highlights.slice(0, 6).map((h, i) => `<div class="w-hl w-in pop" style="--c:${h.color};--d:${(.6 + i * .25).toFixed(2)}s"><small>${esc(h.title)}</small><b>${esc(h.text)}</b></div>`).join("")}</div>`);

    // 13. personality
    add("persona", 8500, () => `<p class="w-kick w-in" ${dl(0, .1)}>Your gamer type</p>
      <div class="w-pcard w-in flip" style="--pc:${D.persona.color};--d:.4s"><small>YOU ARE</small><div class="e">${D.persona.emoji}</div><h3>${esc(D.persona.name)}</h3><p>${esc(D.persona.desc)}</p></div>
      <div class="w-row">${D.persona.traits.map((t, i) => `<span class="w-chip w-in" ${dl(i, 1.6, .18)}>${esc(t)}</span>`).join("")}</div>`,
      fx => setTimeout(() => fx.emoji([D.persona.emoji, "✨"], 30), 1100));

    // 14. community
    const cm = D.community, tiles = [
      [cm.votes, "🗳️", "Game of the Week votes"], [cm.events.length, "🎉", "events joined"], [cm.news, "📢", "times you read the news"], [cm.friends, "👥", "friends added"],
      [cm.eggs, "🥚", "hidden eggs found"], [cm.cred, "🎬", "credits watched"], [cm.rnd, "🎲", "random game spins"], [cm.info, "ℹ️", "game infos opened"], [cm.srch, "🔍", "searches"],
    ].filter(t => t[0] > 0);
    add("comm", 7500, () => `<p class="w-kick w-in" ${dl(0, .1)}>Around Game Zone</p>
      <h2 class="w-h w-in" ${dl(0, .3)}>${tiles.length ? "You were all over the place" : "You kept it all about the games"}</h2>
      ${tiles.length ? `<div class="w-grid">${tiles.slice(0, 6).map((t, i) => `<div class="w-st w-in pop" style="--d:${(.6 + i * .2).toFixed(2)}s"><b>${t[1]} ${fmtN(t[0])}</b><span>${t[2]}</span></div>`).join("")}</div>`
        : `<p class="w-sub w-in" ${dl(0, .7)}>No votes, no news, no egg hunts… just pure gaming. Next year: vote for the Game of the Week and add some friends!</p>`}
      ${cm.voteFav ? `<p class="w-sub w-in" ${dl(0, 2)}>You voted for <b>${esc(cm.voteFav)}</b> the most.</p>` : ""}
      ${cm.events.length ? `<p class="w-small w-in" ${dl(0, 2.3)}>Events: ${esc(cm.events.slice(0, 4).join(" · "))}</p>` : ""}`);

    // 15. firsts
    const fs = [];
    if (D.first) fs.push(["🥇", `First game of ${Y}`, D.first.title, dateOf(D.first.at)]);
    if (D.newest && (!D.first || D.newest.title !== D.first.title)) fs.push(["🆕", "Newest discovery", D.newest.title, `first played ${dateOf(D.newest.at)}`]);
    if (D.loyal && D.loyal.days > 1) fs.push(["💖", "Most loyal", D.loyal.title, `you came back on ${D.loyal.days} days`]);
    if (fs.length) add("firsts", 7500, () => `<p class="w-kick w-in" ${dl(0, .1)}>Firsts &amp; favorites</p><h2 class="w-h w-in" ${dl(0, .3)}>Remember these?</h2>
      <div class="w-recs">${fs.map((r, i) => `<div class="w-rec w-in flip" ${dl(i, .7, .45)}><b>${r[0]}</b><div><small>${r[1]}</small><strong>${esc(r[2])}</strong><span>${esc(r[3])}</span></div></div>`).join("")}</div>`);

    // 16. the poster
    add("end", 0, () => `<p class="w-kick w-in" ${dl(0, .1)}>That's a wrap</p>
      ${posterHTML(D)}
      <div class="w-row w-in" ${dl(0, 1)}><button class="w-btn" data-w="save">💾 Save picture</button>${navigator.share ? '<button class="w-btn ghost" data-w="share">📤 Share</button>' : ""}</div>
      <div class="w-row w-in" ${dl(0, 1.2)}><button class="w-btn ghost" data-w="replay">↺ Watch again</button><button class="w-btn ghost" data-w="close">🎮 Back to Game Zone</button></div>
      <p class="w-small w-in" ${dl(0, 1.5)}>See you in ${Y + 1}! 🎆 Your Wrapped is made from what you did on this device.</p>`,
      fx => { fx.confetti(200); fx.fireworks(true); setTimeout(() => fx.fireworks(false), 9000); });
    return S;
  }

  function posterHTML(D) {
    const five = D.played.filter(p => p.secs > 0 || p.plays > 0).slice(0, 5);
    return `<div class="w-poster w-in pop" style="--pc:${D.col};--d:.3s">
      <header><i>${esc(D.av)}</i><div><small>GAME ZONE WRAPPED ${D.year}</small><b>${esc(D.name)}</b></div></header>
      <ol>${five.length ? five.map((p, i) => `<li><em>${i + 1}</em>${esc(p.title)}</li>`).join("") : "<li>Your top games show up here next year!</li>"}</ol>
      <div class="ps"><div><b>${fmtN(D.secs / 60)}</b><span>minutes</span></div><div><b>${D.activeDays.length}</b><span>days</span></div>
        <div><b>${D.tried}/${D.total}</b><span>games tried</span></div><div><b>${D.persona.emoji}</b><span>${esc(D.persona.name)}</span></div></div>
      <footer>🎮 Game Zone · ${esc(D.id)}</footer></div>`;
  }

  // the same poster as a picture (1080 × 1350) to save or share
  async function posterPNG(D) {
    const W = 1080, H = 1350, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const c = cv.getContext("2d");
    try { await document.fonts?.load?.('700 60px "Fredoka"'); } catch { /* ignore */ }
    const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#ff3d81"); g.addColorStop(.45, "#8b5cff"); g.addColorStop(1, "#22e4ff");
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(255,255,255,${Math.random() * .25})`; c.beginPath(); c.arc(Math.random() * W, Math.random() * H, Math.random() * 4 + 1, 0, 7); c.fill(); }
    const F = (w, s) => `${w} ${s}px "Fredoka","Nunito","Trebuchet MS",sans-serif`, box = (x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
    c.textBaseline = "middle"; c.fillStyle = "#fff";
    c.font = F(800, 34); c.globalAlpha = .9; c.fillText(`GAME ZONE WRAPPED ${D.year}`, 80, 96); c.globalAlpha = 1;
    c.fillStyle = "rgba(0,0,0,.25)"; c.beginPath(); c.arc(150, 220, 70, 0, 7); c.fill(); c.strokeStyle = D.col; c.lineWidth = 8; c.stroke();
    c.font = '80px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif'; c.textAlign = "center"; c.fillStyle = "#fff"; c.fillText(D.av, 150, 226);
    c.textAlign = "left"; c.font = F(700, 64); c.fillText(D.name.slice(0, 22), 250, 210); c.font = F(700, 30); c.globalAlpha = .85; c.fillText(D.id, 252, 262); c.globalAlpha = 1;
    c.fillStyle = "rgba(0,0,0,.22)"; box(80, 330, W - 160, 470, 36);
    c.fillStyle = "#fff"; c.font = F(800, 30); c.globalAlpha = .8; c.fillText("TOP GAMES", 124, 380); c.globalAlpha = 1;
    const five = D.played.filter(p => p.secs > 0 || p.plays > 0).slice(0, 5);
    if (!five.length) { c.font = F(700, 42); c.fillText("Your top games show up here next year!", 124, 470); }
    five.forEach((p, i) => { const y = 450 + i * 74; c.font = F(700, 50); c.globalAlpha = .6; c.fillText(String(i + 1), 124, y); c.globalAlpha = 1; c.fillText(p.title.slice(0, 26), 184, y);
      c.fillStyle = p.color; c.beginPath(); c.arc(W - 130, y, 14, 0, 7); c.fill(); c.fillStyle = "#fff"; });
    const st = [[fmtN(D.secs / 60), "MINUTES PLAYED"], [String(D.activeDays.length), "DAYS ON GAME ZONE"], [`${D.tried}/${D.total}`, "GAMES TRIED"], [D.persona.name, "GAMER TYPE"]];
    st.forEach((s, i) => { const x = 80 + (i % 2) * 470, y = 840 + Math.floor(i / 2) * 200; c.fillStyle = "rgba(0,0,0,.22)"; box(x, y, 450, 180, 30); c.fillStyle = "#fff";
      c.font = F(700, s[0].length > 10 ? 44 : 70); c.fillText(s[0], x + 36, y + 80); c.font = F(800, 24); c.globalAlpha = .8; c.fillText(s[1], x + 38, y + 140); c.globalAlpha = 1; });
    c.textAlign = "center"; c.font = F(800, 28); c.globalAlpha = .9; c.fillText("🎮 GAME ZONE · NEEZYVEEZY", W / 2, H - 60);
    return new Promise(res => cv.toBlob(res, "image/png"));
  }

  /* ---------------- the player ---------------- */
  let open = false;
  window.GZW = {
    get isOpen() { return open; },
    open(D, O = {}) {
      if (open) return;
      open = true;
      if (!document.getElementById("gzw-css")) { const st = document.createElement("style"); st.id = "gzw-css"; st.textContent = css; document.head.appendChild(st); }
      const root = document.createElement("div"); root.id = "gzw"; root.setAttribute("role", "dialog"); root.setAttribute("aria-modal", "true"); root.setAttribute("aria-label", `Game Zone Wrapped ${D.year}`);
      const slides = buildSlides(D);
      root.innerHTML = `<div class="w-stage"></div><canvas class="w-fx"></canvas>
        <div class="w-bars">${slides.map(() => "<i><b></b></i>").join("")}</div>
        <div class="w-top"><span class="w-brand">🎁 Game Zone Wrapped ${D.year}</span><button class="w-ib" data-w="mute" aria-label="Music on or off">🔊</button><button class="w-ib" data-w="close" aria-label="Close">✕</button></div>
        <div class="w-paused">❚❚ PAUSED</div>`;
      document.body.appendChild(root);
      const stage = root.querySelector(".w-stage"), bars = [...root.querySelectorAll(".w-bars b")], fx = makeFx(root.querySelector(".w-fx"));
      fx.size();
      const song = new Audio(O.song || "wrapped-music.mp3"); song.loop = true; song.volume = 0; song.preload = "auto";
      let muted = false, idx = -1, t0 = 0, elapsed = 0, paused = false, raf = 0, holdT = 0, held = false, cur = null, fadeT = 0;
      const fadeTo = (v, ms = 900) => { clearInterval(fadeT); const step = (v - song.volume) / (ms / 50); fadeT = setInterval(() => { const n = song.volume + step; if ((step >= 0 && n >= v) || (step < 0 && n <= v)) { song.volume = Math.max(0, Math.min(1, v)); clearInterval(fadeT); if (!v) song.pause(); } else song.volume = Math.max(0, Math.min(1, n)); }, 50); };
      const startSong = () => { if (muted) return; song.play().then(() => fadeTo(.75)).catch(() => {}); };

      function countUp(el) {
        el.querySelectorAll("[data-count]").forEach(n => {
          const to = +n.dataset.count || 0, d = Math.min(1900, 700 + to * 4), t = performance.now() + 450;
          const tick = now => { const k = Math.max(0, Math.min(1, (now - t) / d)), e = 1 - Math.pow(1 - k, 3); n.textContent = fmtN(to * e); if (k < 1 && root.isConnected) requestAnimationFrame(tick); };
          requestAnimationFrame(tick);
        });
      }
      function show(i) {
        if (i < 0 || i >= slides.length) return;
        const prev = cur; idx = i; elapsed = 0; t0 = performance.now(); fx.clear();
        bars.forEach((b, k) => { b.style.width = k < i ? "100%" : "0%"; });
        const s = slides[i], el = document.createElement("section");
        el.className = "w-slide"; el.style.setProperty("--b0", s.pal[0]); el.style.setProperty("--b1", s.pal[1]); el.style.setProperty("--b2", s.pal[2]);
        el.innerHTML = s.html(); stage.appendChild(el); cur = el;
        if (prev) { prev.classList.add("out"); setTimeout(() => prev.remove(), 460); }
        countUp(el); s.enter?.(fx, O, el);
        if (i === slides.length - 1) O.onDone?.();
      }
      const next = () => { if (idx < slides.length - 1) show(idx + 1); };
      const prevS = () => { if (idx > 0) show(idx - 1); else show(0); };
      function frame(now) {
        raf = requestAnimationFrame(frame);
        const s = slides[idx]; if (!s) return;
        if (!paused) elapsed += now - t0; t0 = now;
        if (s.dur) { const k = Math.min(1, elapsed / s.dur); bars[idx].style.width = (k * 100) + "%"; if (k >= 1) next(); }
        else bars[idx].style.width = idx === 0 ? "0%" : "100%";
      }
      const setPause = p => { paused = p; root.classList.toggle("paused", p); };
      function close() {
        if (!open) return; open = false;
        cancelAnimationFrame(raf); fx.stop(); fadeTo(0, 500); setTimeout(() => { song.pause(); song.src = ""; }, 600);
        removeEventListener("keydown", onKey, true); document.removeEventListener("visibilitychange", onVis);
        root.style.transition = "opacity .4s"; root.style.opacity = "0"; setTimeout(() => root.remove(), 420);
        O.onClose?.();
      }
      async function save(share) {
        const b = await posterPNG(D); if (!b) return;
        const name = `game-zone-wrapped-${D.year}.png`;
        if (share && navigator.canShare) {
          const f = new File([b], name, { type: "image/png" });
          if (navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], title: `My Game Zone Wrapped ${D.year}` }); return; } catch { return; } }
        }
        const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      }
      root.addEventListener("click", e => {
        const b = e.target.closest("[data-w]");
        if (b) {
          const w = b.dataset.w; e.stopPropagation();
          if (w === "start") { startSong(); next(); }
          else if (w === "close") close();
          else if (w === "mute") { muted = !muted; b.textContent = muted ? "🔇" : "🔊"; muted ? fadeTo(0, 300) : startSong(); }
          else if (w === "replay") { show(1); }
          else if (w === "save") save(false);
          else if (w === "share") save(true);
          return;
        }
        if (held) { held = false; return; }
        if (idx === 0) { startSong(); return next(); }
        if (!slides[idx].dur) return;
        (e.clientX < innerWidth * .3 ? prevS : next)();
      });
      root.addEventListener("pointerdown", e => { if (e.target.closest("[data-w]")) return; clearTimeout(holdT); holdT = setTimeout(() => { held = true; setPause(true); }, 220); });
      const release = () => { clearTimeout(holdT); if (paused && held) setPause(false); };
      root.addEventListener("pointerup", release); root.addEventListener("pointercancel", release); root.addEventListener("pointerleave", release);
      function onKey(e) {
        if (!open) return;
        if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); close(); }
        else if (e.key === "ArrowRight") { e.preventDefault(); e.stopImmediatePropagation(); if (idx === 0) startSong(); next(); }
        else if (e.key === "ArrowLeft") { e.preventDefault(); e.stopImmediatePropagation(); prevS(); }
        else if (e.key === " " || e.key === "Enter") { e.preventDefault(); e.stopImmediatePropagation(); if (idx === 0) { startSong(); next(); } else setPause(!paused); }
        else e.stopImmediatePropagation();
      }
      function onVis() { if (document.hidden) { setPause(true); song.pause(); } else if (!muted && idx > 0) song.play().catch(() => {}); }
      addEventListener("keydown", onKey, true); document.addEventListener("visibilitychange", onVis);
      show(0); raf = requestAnimationFrame(frame);
      setTimeout(() => root.querySelector("[data-w=start]")?.focus(), 60);
    },
  };
})();
