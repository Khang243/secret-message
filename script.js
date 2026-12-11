@property --h { syntax: "<number>"; inherits: true; initial-value: 215; }
:root { --h: 215; transition: --h 1.1s ease; }
* { box-sizing: border-box; margin: 0; }
html, body { height: 100%; overflow: hidden; background: #05060f; color: #fff;
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; -webkit-tap-highlight-color: transparent; }

.stage { position: fixed; inset: 0; display: grid; place-items: center; overflow: hidden;
  background:
    radial-gradient(60vmax 60vmax at 15% 10%, hsl(var(--h) 70% 14% / .9), transparent 60%),
    radial-gradient(50vmax 50vmax at 90% 95%, hsl(calc(var(--h) + 70) 70% 12% / .9), transparent 60%),
    #05060f; }

.wrap { width: 90px; height: 90px; will-change: transform;
  transition: transform .6s cubic-bezier(.25, .9, .3, 1.1); }
.dot { display: block; width: 100%; height: 100%; border: 0; border-radius: 50%; cursor: pointer; padding: 0;
  background: radial-gradient(circle at 32% 28%, hsl(var(--h) 95% 85%), hsl(var(--h) 85% 60%) 45%, hsl(calc(var(--h) + 35) 80% 42%));
  box-shadow: 0 0 36px hsl(var(--h) 95% 60% / .65), 0 0 120px hsl(var(--h) 95% 55% / .35);
  animation: breathe 3.2s ease-in-out infinite; outline-offset: 6px; }
.dot:focus-visible { outline: 3px solid #fff; }
.dot.pop { animation: pop .38s ease-out; }
.stage.celebrate .dot { animation: hue 9s linear infinite; cursor: default; }
@keyframes breathe { 50% { transform: scale(1.09); } }
@keyframes pop { 0% { transform: scale(.9); } 55% { transform: scale(1.12); } 100% { transform: scale(1); } }
@keyframes hue { to { filter: hue-rotate(360deg); } }

.hud { position: fixed; inset: 0; pointer-events: none; z-index: 10; text-shadow: 0 1px 12px rgba(0,0,0,.45);
  transition: opacity .5s; }
.hud.off { opacity: 0; }
.bar { position: absolute; left: 0; right: 0; top: 0; height: 6px; background: rgba(255,255,255,.12); }
.bar i { display: block; height: 100%; width: 0; background: linear-gradient(90deg, #fff, hsl(var(--h) 100% 80%));
  box-shadow: 0 0 14px #fff; transition: width .5s ease; }
.hint { position: absolute; left: 0; right: 0; top: 9vh; text-align: center; font-size: clamp(1.1rem, 3.4vw, 1.8rem);
  font-weight: 600; letter-spacing: .01em; }
.count { position: absolute; left: 0; right: 0; bottom: 7vh; text-align: center; font-size: 1rem; opacity: .85;
  font-variant-numeric: tabular-nums; }

.done { position: fixed; inset: 0; z-index: 20; display: flex; flex-direction: column; align-items: center;
  justify-content: center; gap: .6rem; text-align: center; padding: 6vmin; opacity: 0; pointer-events: none;
  transition: opacity .8s; color: #22103a; }
.done.show { opacity: 1; pointer-events: auto; }
.done h1, .done p, .reveal { font-family: "Caveat", "Segoe Print", "Bradley Hand", "Comic Sans MS", cursive; }
.done h1 { font-size: clamp(5rem, 28vw, 13rem); line-height: .9; font-weight: 700; letter-spacing: 0;
  transform: rotate(-3deg) scale(.7); transition: transform .8s cubic-bezier(.2, 1.3, .3, 1); }
.done.show h1 { transform: rotate(-3deg) scale(1); }
.done p { font-size: clamp(1.8rem, 6vw, 2.8rem); font-weight: 600; }
.reveal { margin-top: 1.4rem; padding: .7rem 2.2rem .8rem; border: 0; cursor: pointer; color: #fff6e6; background: #22103a;
  font-weight: 700; font-size: clamp(1.8rem, 6vw, 2.6rem); line-height: 1.1;
  border-radius: 255px 18px 225px 18px / 18px 225px 18px 255px; /* slightly lopsided, hand-drawn pill */
  opacity: 0; transform: translateY(24px) rotate(-2deg); box-shadow: 0 0 0 0 rgba(34,16,58,.45);
  transition: opacity .7s, transform .25s; }
.done.ready .reveal { opacity: 1; transform: rotate(-2deg); animation: ring 1.3s ease-out infinite, beat 1.3s ease-in-out infinite; }
.reveal:hover { transform: rotate(-2deg) scale(1.06) !important; }
.reveal:active { transform: rotate(-2deg) scale(.95) !important; }
.reveal:focus-visible { outline: 3px solid #22103a; outline-offset: 5px; }
@keyframes beat { 0%, 100% { transform: rotate(-2deg) scale(1); } 50% { transform: rotate(-2deg) scale(1.09); } }
@keyframes ring { to { box-shadow: 0 0 0 26px rgba(34,16,58,0); } }

.glow { position: fixed; left: 0; top: 0; width: 340px; height: 340px; z-index: 35; pointer-events: none; opacity: 0;
  border-radius: 50%; mix-blend-mode: screen; transition: opacity .35s; will-change: transform;
  background: radial-gradient(circle, rgba(255,255,255,.7) 0, rgba(255,255,255,.28) 30%, rgba(255,255,255,0) 68%); }
.glow.on { opacity: 1; }

.msg { position: fixed; inset: 0; z-index: 30; display: flex; overflow: auto; padding: 6vmin; text-align: center;
  visibility: hidden; clip-path: circle(0 at var(--x, 50%) var(--y, 50%));
  transition: clip-path 1.1s cubic-bezier(.7, 0, .2, 1);
  background:
    radial-gradient(70vmax 70vmax at 15% 15%, hsl(var(--h) 75% 26%), transparent 60%),
    radial-gradient(70vmax 70vmax at 90% 90%, hsl(calc(var(--h) + 70) 75% 22%), transparent 60%), #070816; }
.msg.open { visibility: visible; clip-path: circle(150vmax at var(--x, 50%) var(--y, 50%)); }
.lines { margin: auto; width: 100%; max-width: 1500px; color: #fff6e6; text-wrap: balance;
  font-family: var(--msg-font), "Segoe Print", "Bradley Hand", "Comic Sans MS", cursive; font-weight: var(--msg-weight, 700);
  line-height: 1.12; overflow-wrap: anywhere; }
.line { opacity: 0; white-space: pre-wrap; }
.line.gap { height: .6em; }
.lines.play .line { animation: rise 1.2s ease forwards; animation-delay: var(--d); }
@keyframes rise { from { opacity: 0; } to { opacity: 1; } }

#fx { position: fixed; inset: 0; width: 100%; height: 100%; z-index: 40; pointer-events: none; }
.ripple { position: fixed; z-index: 5; border: 3px solid rgba(255,255,255,.85); border-radius: 50%; pointer-events: none;
  transform: translate(-50%, -50%); animation: ripple .7s ease-out forwards; }
@keyframes ripple { from { width: 0; height: 0; opacity: 1; } to { width: 180px; height: 180px; opacity: 0; } }

@media (prefers-reduced-motion: reduce) {
  .dot, .stage.celebrate .dot, .done.ready .reveal { animation: none !important; }
  .wrap, .msg { transition-duration: .01s; }
}
