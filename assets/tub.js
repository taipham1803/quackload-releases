// The tub on the first page: ten ducks, two gates, and the order decides. Real ducks are counted, as in the game.
(() => {
  const box = document.querySelector(".tub"), c = box.querySelector("canvas"), g = c.getContext("2d");
  const num = box.querySelector(".count b"), say = box.querySelector(".say"), calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const W = 470, H = 520, k = Math.min(2, devicePixelRatio || 1);
  c.width = W * k; c.height = H * k;
  const duck = new Image(); duck.src = "assets/ducks/run.webp";
  const dirt = document.createElement("canvas"); dirt.width = W; dirt.height = H; const d = dirt.getContext("2d");
  const LINES = [345, 205], KIND = { plus: { t: "+50", c: "#1f7fe8", f: n => n + 50 }, times: { t: "×3", c: "#12a07f", f: n => n * 3 } };
  let order = ["times", "plus"], ducks = [], left = 0, due = 0, next = 0, last = 0, bump = [0, 0], over = true, seen = new Set(), sent = 0, given = 0, quiet = false, audio;
  const soil = () => {
    d.globalCompositeOperation = "source-over"; d.fillStyle = "#a792bb"; d.fillRect(0, 0, W, H);
    for (let i = 0; i < 90; i++) { d.fillStyle = `rgba(84,66,112,${.05 + (i * 7 % 10) / 90})`; d.beginPath(); d.arc(i * 137.5 % W, i * 89.3 % H, 14 + i * 13 % 34, 0, 7); d.fill() }
    d.globalCompositeOperation = "destination-out";
  };
  const tone = (f, t = .09, v = .05) => {
    if (quiet || !audio) return; const o = audio.createOscillator(), a = audio.createGain(), n = audio.currentTime;
    o.type = "triangle"; o.frequency.setValueAtTime(f * .8, n); o.frequency.exponentialRampToValueAtTime(f, n + .03);
    a.gain.setValueAtTime(v, n); a.gain.exponentialRampToValueAtTime(.0001, n + t); o.connect(a).connect(audio.destination); o.start(n); o.stop(n + t);
  };
  const add = (x, y, at) => ducks.push({ x, y, at, s: .92 + Math.random() * .16, p: Math.random() * 6 });
  const fire = () => { audio ||= new (window.AudioContext || webkitAudioContext)(); audio.resume?.(); soil(); ducks = []; due = 10; next = 0; sent = given = 0; over = false; say.textContent = "Ten ducks go in." };
  const end = () => {
    over = true; const n = ducks.length, a = order.map(o => KIND[o].t); seen.add(order.join());
    say.textContent = n > 100 ? `${a[0]} first, then ${a[1]}: ${n} ducks. That is how you win.` : `${a[0]} first, then ${a[1]}: only ${n} ducks. ${seen.size < 2 ? "Swap the gates and try again." : "The other way round was better."}`;
    [523, 659, 784].slice(0, n > 100 ? 3 : 1).forEach((f, i) => setTimeout(() => tone(f, .3, .08), i * 90));
  };
  const step = dt => {
    next -= dt; if (due && next <= 0) { add(W / 2 + (due % 3 - 1) * 9, H - 60, 0); due--; next = .11; tone(620 + due * 12) }
    const born = [];
    for (const u of ducks) {
      const stop = 70 + u.p * 9, was = u.y; u.y = Math.max(stop, u.y - 165 * dt);
      for (let i = 0; i < 2; i++) if (u.at === i && was > LINES[i] && u.y <= LINES[i]) {
        u.at = i + 1; bump[i] = 1; let more = 0;
        // Plus gives its fifty once, to the first few that come; times gives to every duck.
        if (order[i] === "times") more = 2; else if (given < 50) { more = Math.min(50 - given, 5); given += more }
        for (let m = 0; m < more; m++) born.push([u.x + (Math.random() - .5) * 60, u.y - Math.random() * 26, i + 1]);
        tone(i ? 880 : 740, .07, .03);
      }
    }
    for (const b of born) add(...b);
    // They make room for each other.
    const cell = new Map(), key = (x, y) => (x / 20 | 0) * 1000 + (y / 20 | 0);
    for (const u of ducks) { const q = key(u.x, u.y); (cell.get(q) || cell.set(q, []).get(q)).push(u) }
    for (const u of ducks) for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const o of cell.get(key(u.x + i * 20, u.y + j * 20)) || []) {
      const x = u.x - o.x, y = u.y - o.y, r = Math.hypot(x, y); if (o !== u && r < 17 && r > .01) { const f = (17 - r) / r * .22; u.x += x * f; u.y += y * f * .6 }
    }
    for (const u of ducks) { u.x = Math.min(W - 34, Math.max(34, u.x)); u.y = Math.min(H - 40, Math.max(44, u.y)); d.beginPath(); d.arc(u.x, u.y + 6, 15, 0, 7); d.fill() }
    for (let i = 0; i < 2; i++) bump[i] = Math.max(0, bump[i] - dt * 6);
    if (!over && !due && ducks.every(u => u.at === 2 && u.y < LINES[1] - 34)) { left += dt; if (left > .5) { left = 0; end() } } else left = 0;
  };
  const gate = (i) => {
    const s = KIND[order[i]], y = LINES[i], w = 268, x = (W - w) / 2, up = 62 + bump[i] * 7;
    g.fillStyle = s.c + "b8"; g.beginPath(); g.roundRect(x, y - up, w, up, 10); g.fill();
    g.fillStyle = "#ffffff40"; g.fillRect(x + 8, y - up + 8, w - 16, 6);
    for (const p of [x, x + w]) { g.fillStyle = s.c; g.beginPath(); g.roundRect(p - 6, y - up - 6, 12, up + 12, 6); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(p, y - up - 8, 10, 0, 7); g.fill() }
    g.font = "800 50px Baloo,sans-serif"; g.textAlign = "center"; g.lineJoin = "round"; g.lineWidth = 11; g.strokeStyle = "#16234a"; g.strokeText(s.t, W / 2, y - up / 2 + 17); g.fillStyle = "#fff"; g.fillText(s.t, W / 2, y - up / 2 + 17);
  };
  const draw = t => {
    g.setTransform(k, 0, 0, k, 0, 0);
    g.fillStyle = "#d3f4f5"; g.fillRect(0, 0, W, H); g.strokeStyle = "#b7e3e7"; g.lineWidth = 2; g.beginPath();
    for (let x = 47; x < W; x += 47) { g.moveTo(x, 0); g.lineTo(x, H) } for (let y = 40; y < H; y += 47) { g.moveTo(0, y); g.lineTo(W, y) } g.stroke();
    g.drawImage(dirt, 0, 0);
    ducks.sort((a, b) => a.y - b.y);
    const layer = (lo, hi) => { for (const u of ducks) if (u.y >= lo && u.y < hi) { const s = 34 * u.s, hop = calm || over ? 0 : Math.abs(Math.sin(t * 11 + u.p)) * 4; g.fillStyle = "#16234a26"; g.beginPath(); g.ellipse(u.x, u.y + 13, 12, 5, 0, 0, 7); g.fill(); if (duck.complete) g.drawImage(duck, u.x - s / 2, u.y - s / 2 - hop, s, s) } };
    layer(-99, LINES[1]); gate(1); layer(LINES[1], LINES[0]); gate(0); layer(LINES[0], 999);
    g.fillStyle = "#dfe9f2"; g.beginPath(); g.roundRect(W / 2 - 13, H - 36, 26, 60, 10); g.fill(); g.fillStyle = "#ffc313"; g.beginPath(); g.ellipse(W / 2, H - 40, 46, 17, 0, 0, 7); g.fill(); g.fillStyle = "#eef5fa"; g.beginPath(); g.ellipse(W / 2, H - 43, 38, 12, 0, 0, 7); g.fill();
    num.textContent = ducks.length || (over ? 10 : due);
  };
  const run = n => { const t = n / 1000, dt = Math.min(.033, t - last || 0); last = t; if (!over) step(dt); else for (let i = 0; i < 2; i++) bump[i] = Math.max(0, bump[i] - dt * 6); if (!document.hidden) draw(t); requestAnimationFrame(run) };
  box.querySelector(".go").onclick = fire;
  box.querySelector(".swap").onclick = () => { order.reverse(); bump = [1, 1]; ducks = []; due = 0; over = true; soil(); say.textContent = `Now ${KIND[order[0]].t} comes first. Shoot!`; tone(500) };
  box.querySelector(".sound").onclick = e => { quiet = !quiet; e.currentTarget.setAttribute("aria-pressed", String(!quiet)) };
  soil();
  // For pictures of the page: one moment, standing still.
  if (location.search === "?still") { duck.onload = () => { quiet = true; order.reverse(); fire(); for (let i = 0; i < 150; i++) step(.02); draw(0) }; return }
  requestAnimationFrame(run);
})();
