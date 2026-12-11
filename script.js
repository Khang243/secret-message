(() => {
  const TOTAL = 24, BASE = 90, START = 0.45;
  const STAGES = [
    { h: 215, t: "Got it" }, { h: 262, t: "Keep going" }, { h: 310, t: "It moves, so chase it" },
    { h: 350, t: "It’s getting big" }, { h: 28, t: "Almost there" }, { h: 48, t: "Last few" },
  ];
  const COLORS = ["#ff4d6d", "#ffd23f", "#3ddc97", "#4cc9f0", "#b388ff", "#ff9f1c", "#ffffff"];
  const $ = (id) => document.getElementById(id);
  const stage = $("stage"), wrap = $("wrap"), dot = $("dot"), hud = $("hud"), bar = $("bar"),
    hint = $("hint"), count = $("count"), done = $("done"), reveal = $("reveal"),
    msg = $("msg"), lines = $("lines"), fx = $("fx"), ctx = fx.getContext("2d");

  let curHue = STAGES[0].h, clicks = 0, pos = { x: 0, y: 0 }, locked = false, raining = false, raf = 0, W = 0, H = 0, finalScale = 1, particles = [];
  const root = document.documentElement;
  const scaleAt = (p) => START * Math.pow(finalScale / START, p);
  const apply = () => {
    wrap.style.transform = `translate(${pos.x - W / 2}px, ${pos.y - H / 2}px) scale(${scaleAt(clicks / TOTAL)})`;
  };
  // Pick a random spot where the dot (at its next size) stays fully on screen and
  // is a decent distance from where it was, so it never just jiggles in place.
  function pickPos() {
    const m = (BASE * scaleAt(clicks / TOTAL)) / 2 + 18;
    const span = (size) => (size - 2 * m > 0 ? [m, size - m] : [size / 2, size / 2]);
    const [x0, x1] = span(W), [y0, y1] = span(H);
    const far = Math.min(W, H) * 0.25;
    let next;
    for (let i = 0; i < 12; i++) {
      next = { x: rand(x0, x1), y: rand(y0, y1) };
      if (Math.hypot(next.x - pos.x, next.y - pos.y) >= far) break;
    }
    pos = next;
  }
  const rand = (a, b) => a + Math.random() * (b - a);

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    fx.width = W * dpr; fx.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    finalScale = (Math.hypot(W, H) * 1.1) / BASE; // a circle must span the diagonal to cover the screen
    if (!clicks || locked) pos = { x: W / 2, y: H / 2 };
    else { pos.x = Math.min(Math.max(pos.x, 0), W); pos.y = Math.min(Math.max(pos.y, 0), H); }
    apply();
    if (msg.classList.contains("open")) fit();
  }

  /* ---------- particles ---------- */
  function burst(x, y, n, hue, color) {
    for (let i = 0; i < n; i++) {
      const a = rand(0, Math.PI * 2), s = rand(2, 7);
      particles.push({ k: "spark", x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: rand(2, 5), a: 1,
        c: color || `hsl(${(hue + rand(-30, 30)) | 0} 100% 78%)` });
    }
    kick();
  }
  // Sparks that pop out of the edge of a button (an ellipse of radius rx, ry around cx, cy).
  function edgePop(cx, cy, rx, ry, n, color) {
    for (let i = 0; i < n; i++) {
      const a = rand(0, Math.PI * 2), sp = rand(1.8, 5), x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      if (x < 0 || x > W || y < 0 || y > H) continue;
      particles.push({ k: "spark", x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 0.8, r: rand(2, 4.5), a: 1, c: color });
    }
    kick();
  }
  function confetti(x, y, n, spread = 1) {
    for (let i = 0; i < n; i++) {
      const a = rand(-Math.PI, 0) , s = rand(6, 17) * spread;
      particles.push({ k: "conf", x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, w: rand(7, 13), h: rand(4, 8),
        rot: rand(0, 6.28), vr: rand(-.3, .3), tilt: rand(0, 6.28), c: COLORS[(Math.random() * COLORS.length) | 0], a: 1 });
    }
    kick();
  }
  function rain() { // confetti falling from above
    particles.push({ k: "conf", x: rand(0, W), y: -20, vx: rand(-1.5, 1.5), vy: rand(2, 5), w: rand(7, 12), h: rand(4, 8),
      rot: rand(0, 6.28), vr: rand(-.2, .2), tilt: rand(0, 6.28), c: COLORS[(Math.random() * COLORS.length) | 0], a: 1 });
  }
  function loop() {
    ctx.clearRect(0, 0, W, H);
    if (raining) for (let i = 0; i < 2; i++) rain();
    particles = particles.filter((p) => p.a > 0.02 && p.y < H + 40);
    for (const p of particles) {
      if (p.k === "spark") {
        p.x += p.vx; p.y += p.vy; p.vx *= .93; p.vy = p.vy * .93 + .12; p.a -= .03;
        ctx.globalAlpha = Math.max(p.a, 0); ctx.fillStyle = p.c;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      } else {
        p.x += p.vx; p.y += p.vy; p.vx *= .985; p.vy = Math.min(p.vy * .99 + .22, 7); p.rot += p.vr; p.tilt += .12;
        ctx.globalAlpha = 1; ctx.fillStyle = p.c; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.scale(1, Math.cos(p.tilt)); ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore();
      }
    }
    ctx.globalAlpha = 1;
    raf = particles.length || raining ? requestAnimationFrame(loop) : 0;
    if (!raf) ctx.clearRect(0, 0, W, H);
  }
  function kick() { if (!raf) raf = requestAnimationFrame(loop); }

  /* ---------- gameplay ---------- */
  function ripple(x, y) {
    const r = document.createElement("div"); r.className = "ripple"; r.style.left = x + "px"; r.style.top = y + "px";
    document.body.appendChild(r); setTimeout(() => r.remove(), 750);
  }
  function update() {
    const p = clicks / TOTAL, st = STAGES[Math.min(Math.floor(p * STAGES.length), STAGES.length - 1)];
    if (clicks >= TOTAL) pos = { x: W / 2, y: H / 2 }; // the last click lands dead center so it covers everything
    else if (clicks) pickPos();
    apply();
    bar.style.width = p * 100 + "%";
    count.textContent = `${clicks} of ${TOTAL}`;
    hint.textContent = clicks ? st.t : "Click the dot";
    root.style.setProperty("--h", st.h); curHue = st.h;
    return st;
  }
  dot.addEventListener("click", (e) => {
    if (locked) return;
    clicks++;
    const keyboard = e.detail === 0;
    const x = keyboard ? W / 2 : e.clientX, y = keyboard ? H / 2 : e.clientY;
    const st = update();
    ripple(x, y); burst(x, y, 10 + clicks, st.h);
    dot.classList.remove("pop"); void dot.offsetWidth; dot.classList.add("pop");
    if (clicks >= TOTAL) finish();
  });
  dot.addEventListener("animationend", () => dot.classList.remove("pop"));

  function finish() {
    locked = true; hint.textContent = "";
    setTimeout(() => { // wait for the dot to finish covering the screen
      stage.classList.add("celebrate"); hud.classList.add("off"); done.classList.add("show");
      raining = true;
      [0.2, 0.5, 0.8].forEach((f, i) => setTimeout(() => confetti(W * f, H * 0.85, 90), i * 220));
      kick();
      setTimeout(() => done.classList.add("ready"), 1400);
    }, 750);
  }

  /* ---------- message reveal ---------- */
  function build() {
    const rows = String(window.__MESSAGE__).replace(/\r\n?/g, "\n").split("\n");
    const step = Math.min(0.4, 7 / Math.max(rows.length, 1));
    lines.textContent = "";
    rows.forEach((row, i) => {
      const d = document.createElement("div");
      d.className = "line" + (row.trim() ? "" : " gap");
      d.textContent = row.trim() ? row : "\u00a0";
      d.style.setProperty("--d", (i * step).toFixed(2) + "s");
      lines.appendChild(d);
    });
  }
  function fit() { // largest font size that keeps the whole message on screen
    let size = Math.min(W * 0.15, 200); // handwriting runs small, so start bigger
    const room = () => lines.scrollHeight <= H * 0.84 && lines.scrollWidth <= lines.clientWidth + 1;
    lines.style.fontSize = size + "px";
    for (let i = 0; i < 60 && size > 22 && !room(); i++) { size *= 0.93; lines.style.fontSize = size + "px"; }
  }
  reveal.addEventListener("click", (e) => {
    const r = reveal.getBoundingClientRect();
    msg.style.setProperty("--x", r.left + r.width / 2 + "px"); msg.style.setProperty("--y", r.top + r.height / 2 + "px");
    raining = false; confetti(r.left + r.width / 2, r.top, 140, 1.25);
    build(); msg.classList.add("open"); fit();
    if (document.fonts && document.fonts.load) {
      const cs = getComputedStyle(lines);
      document.fonts.load(`${cs.fontWeight} 48px ${cs.fontFamily}`).then(fit, () => {});
    }
    setTimeout(() => lines.classList.add("play"), 650);
    reveal.disabled = true;
  });

  /* ---------- glow that follows the cursor ---------- */
  const glow = $("glow");
  let gx = 0, gy = 0, tx = 0, ty = 0, graf = 0, seen = false;
  function glowTick() {
    gx += (tx - gx) * 0.22; gy += (ty - gy) * 0.22;
    glow.style.transform = `translate(${gx - 170}px, ${gy - 170}px)`;
    graf = Math.hypot(tx - gx, ty - gy) > 0.5 ? requestAnimationFrame(glowTick) : 0;
  }
  function glowTo(e) {
    tx = e.clientX; ty = e.clientY;
    if (!seen) { gx = tx; gy = ty; seen = true; }
    glow.classList.add("on");
    if (!graf) graf = requestAnimationFrame(glowTick);
  }
  window.addEventListener("pointermove", glowTo, { passive: true });
  window.addEventListener("pointerdown", glowTo, { passive: true });
  window.addEventListener("pointerup", (e) => { if (e.pointerType !== "mouse") setTimeout(() => glow.classList.remove("on"), 500); });
  document.addEventListener("mouseleave", () => glow.classList.remove("on"));

  /* ---------- buttons keep popping out sparks ---------- */
  setInterval(() => { // the dot
    if (document.hidden || locked) return;
    const r = (BASE * scaleAt(clicks / TOTAL)) / 2;
    edgePop(pos.x, pos.y, r, r, 3, `hsl(${curHue} 100% 82%)`);
  }, 650);
  const popReveal = (n) => {
    const b = reveal.getBoundingClientRect();
    edgePop(b.left + b.width / 2, b.top + b.height / 2, b.width / 2, b.height / 2, n, COLORS[(Math.random() * COLORS.length) | 0]);
  };
  setInterval(() => { // the reveal button
    if (document.hidden || reveal.disabled || !done.classList.contains("ready")) return;
    popReveal(5);
  }, 650);
  reveal.addEventListener("pointerenter", () => { if (!reveal.disabled) popReveal(16); });

  window.addEventListener("resize", resize);
  resize(); update();
})();
