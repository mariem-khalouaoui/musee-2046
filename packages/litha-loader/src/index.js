/**
 * litha-espresso-modal-loader
 * Loader en fenêtre modale : une machine à café Litha Espresso remplit un verre pendant le chargement.
 * JavaScript pur (aucune dépendance, aucun framework). Le composant vit dans un Shadow DOM : ses styles
 * n'affectent pas la page et la page n'affecte pas ses styles.
 */

export const VERSION = "1.0.0";

/* ------------------------------------------------------------------ boissons */

/**
 * `layers` : couches du verre, de bas en haut. Une couche se remplit entre `from` et `to`
 * (parts de la progression 0–1). `max` : hauteur du verre remplie à 100 % (0–1).
 */
export const DRINKS = {
  espresso: {
    max: 0.7,
    crema: true,
    layers: [{ key: "coffee", from: 0, to: 1 }],
  },
  long: {
    max: 0.94,
    crema: true,
    layers: [{ key: "long", from: 0, to: 1 }],
  },
  cappuccino: {
    max: 0.97,
    crema: false,
    layers: [
      { key: "coffee", from: 0, to: 0.55 },
      { key: "milk", from: 0.55, to: 0.85 },
      { key: "foam", from: 0.85, to: 1 },
    ],
  },
};

/* ------------------------------------------------------------------ textes */

const I18N = {
  fr: {
    title: "Litha Espresso",
    preparing: (drink) => `${drink} en préparation`,
    prepared: (drink) => `${drink} prêt`,
    ready: "Votre café est prêt ! Bonne dégustation.",
    readyScreen: "PRÊT",
    enjoy: "Déguster",
    close: "Fermer",
    progress: "Progression du chargement",
    drinks: { espresso: "Espresso", long: "Café long", cappuccino: "Cappuccino" },
    funny: {
      espresso: [
        "Mouture des grains en cours…",
        "Chauffe de l'eau à 92 °C, pas un degré de plus…",
        "Tassage de la mouture, tout en douceur…",
        "Les octets infusent, ne les brusquez pas…",
        "Extraction de la crème, patience dorée…",
        "Dernières gouttes de motivation…",
      ],
      long: [
        "Mouture des grains en cours…",
        "On rallonge l'eau, pas le délai (promis)…",
        "Un café long, c'est un espresso qui prend son temps…",
        "Les serveurs boivent le leur en attendant…",
        "Extraction lente et généreuse…",
        "Presque à ras bord…",
      ],
      cappuccino: [
        "Mouture des grains en cours…",
        "Extraction de l'espresso de base…",
        "Chauffe du lait à la vapeur…",
        "Moussage : on y met tout son cœur…",
        "Dessin de la mousse (talent non garanti)…",
        "Saupoudrage de bonne humeur…",
      ],
    },
    neutral: ["Préparation de votre boisson…", "Chargement en cours…", "Presque prêt…"],
  },
  en: {
    title: "Litha Espresso",
    preparing: (drink) => `${drink} brewing`,
    prepared: (drink) => `${drink} ready`,
    ready: "Your coffee is ready! Enjoy.",
    readyScreen: "READY",
    enjoy: "Enjoy",
    close: "Close",
    progress: "Loading progress",
    drinks: { espresso: "Espresso", long: "Long coffee", cappuccino: "Cappuccino" },
    funny: {
      espresso: [
        "Grinding the beans…",
        "Heating the water to 92 °C, not a degree more…",
        "Tamping the grounds, gently…",
        "The bytes are brewing, don't rush them…",
        "Pulling the crema, golden patience…",
        "Last drops of motivation…",
      ],
      long: [
        "Grinding the beans…",
        "We lengthen the water, not the wait (promise)…",
        "A long coffee is an espresso taking its time…",
        "The servers are drinking theirs meanwhile…",
        "Slow and generous extraction…",
        "Almost to the brim…",
      ],
      cappuccino: [
        "Grinding the beans…",
        "Pulling the base espresso…",
        "Steaming the milk…",
        "Frothing: putting our heart into it…",
        "Drawing the foam (talent not guaranteed)…",
        "Sprinkling some good mood…",
      ],
    },
    neutral: ["Preparing your drink…", "Loading…", "Almost ready…"],
  },
};

/* ------------------------------------------------------------------ thème */

/** Variables CSS personnalisables (option `theme`). Valeur par défaut = palette « torréfaction ». */
export const DEFAULT_THEME = {
  backdrop: "rgba(26, 14, 8, 0.74)",
  panel: "#fbf3e6",
  text: "#2a1810",
  muted: "#6b4a38",
  accent: "#c8742e",
  accentText: "#ffffff",
  machine: "#3a2217",
  machineLight: "#5a3624",
  machineTrim: "#c8742e",
  screen: "#1d120c",
  screenText: "#ffd9a8",
  glass: "#ffffff",
  coffee: "#3b1d0e",
  long: "#6a3b1c",
  crema: "#c98b4f",
  milk: "#f1dcc0",
  foam: "#fff8ec",
  tray: "#8d6a52",
  bar: "#e6d2b6",
};

const THEME_VARS = {
  backdrop: "--litha-backdrop",
  panel: "--litha-panel",
  text: "--litha-text",
  muted: "--litha-muted",
  accent: "--litha-accent",
  accentText: "--litha-accent-text",
  machine: "--litha-machine",
  machineLight: "--litha-machine-light",
  machineTrim: "--litha-machine-trim",
  screen: "--litha-screen",
  screenText: "--litha-screen-text",
  glass: "--litha-glass",
  coffee: "--litha-coffee",
  long: "--litha-long",
  crema: "--litha-crema",
  milk: "--litha-milk",
  foam: "--litha-foam",
  tray: "--litha-tray",
  bar: "--litha-bar",
};

/* ------------------------------------------------------------------ options */

const DEFAULTS = {
  drink: "espresso",
  title: null,
  lang: null,
  messages: null,
  humor: true,
  messageInterval: 2600,
  theme: {},
  sound: false,
  volume: 0.25,
  autoClose: true,
  closeDelay: 1600,
  minDuration: 0,
  dismissible: false,
  lockBackground: true,
  showPercent: true,
  reduceMotion: "auto",
  indeterminateDuration: 7000,
  container: null,
  zIndex: 2147483000,
  onOpen: null,
  onProgress: null,
  onComplete: null,
  onClose: null,
};

const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
const hasDom = () => typeof document !== "undefined" && typeof window !== "undefined";

/* Géométrie du verre (voir le SVG) */
const GLASS = { bottom: 236, height: 70, spoutY: 138 };

/* ------------------------------------------------------------------ styles */

const CSS = `
:host{all:initial}
*,*::before,*::after{box-sizing:border-box}
.backdrop{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;padding:max(12px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));
  background:var(--litha-backdrop);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);animation:fade-in .25s ease-out both;font-family:system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif}
.backdrop[data-closing]{animation:fade-out .22s ease-in both}
.dialog{position:relative;width:min(92vw,420px);max-height:94vh;max-height:94dvh;overflow:auto;padding:22px 22px 20px;border-radius:24px;background:var(--litha-panel);color:var(--litha-text);
  box-shadow:0 0 0 1px rgba(255,255,255,.35) inset,0 24px 60px rgba(0,0,0,.45);text-align:center;outline:none;animation:pop-in .32s cubic-bezier(.2,.9,.3,1.2) both}
.dialog:focus,.dialog:focus-visible{outline:none}
.kicker{margin:0;font-size:11px;font-weight:700;letter-spacing:.22em;text-transform:uppercase;color:var(--litha-accent)}
.title{margin:2px 0 0;font-size:clamp(19px,5vw,23px);font-weight:800;letter-spacing:-.01em}
.art{display:block;margin:6px auto 0;width:min(78%,260px);max-height:38vh;height:auto;overflow:visible}
.status{min-height:2.7em;margin:6px 0 0;font-size:15px;line-height:1.35;font-weight:600}
.bar{margin:12px auto 0;width:min(100%,300px);height:8px;border-radius:99px;background:var(--litha-bar);overflow:hidden}
.bar>i{display:block;height:100%;width:100%;border-radius:inherit;background:var(--litha-accent);transform-origin:0 50%;transform:scaleX(var(--litha-level,0))}
.bar[data-indeterminate]>i{width:40%;transform:none;animation:slide 1.4s ease-in-out infinite}
.percent{margin:6px 0 0;font-size:13px;font-variant-numeric:tabular-nums;color:var(--litha-muted)}
.btn{margin-top:14px;appearance:none;border:0;border-radius:99px;padding:11px 24px;font:inherit;font-size:15px;font-weight:700;cursor:pointer;background:var(--litha-accent);color:var(--litha-accent-text)}
.btn:hover{filter:brightness(1.08)}
.btn:focus-visible,.x:focus-visible{outline:3px solid var(--litha-text);outline-offset:3px}
.btn[hidden],.x[hidden],.percent[hidden]{display:none}
.x{position:absolute;top:10px;right:10px;width:36px;height:36px;border:0;border-radius:50%;background:transparent;color:var(--litha-muted);font-size:24px;line-height:1;cursor:pointer}
.x:hover{background:rgba(0,0,0,.07)}
.sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}

/* machine */
.m-body{fill:var(--litha-machine)}
.m-light{fill:var(--litha-machine-light)}
.m-trim{fill:var(--litha-machine-trim)}
.m-screen{fill:var(--litha-screen)}
.m-screen-text{fill:var(--litha-screen-text);font:700 15px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;text-anchor:middle}
.m-brand{fill:var(--litha-panel);font:800 11px system-ui,sans-serif;letter-spacing:.32em;text-anchor:middle}
.m-tray{fill:var(--litha-tray)}
.glass-fill{fill:var(--litha-glass);opacity:.16}
.glass-line{fill:none;stroke:var(--litha-glass);stroke-width:2.2;stroke-linejoin:round;opacity:.9}
.glare{fill:none;stroke:#fff;stroke-width:2.4;stroke-linecap:round;opacity:.5}
.l-coffee{fill:var(--litha-coffee)}.l-long{fill:var(--litha-long)}.l-milk{fill:var(--litha-milk)}.l-foam{fill:var(--litha-foam)}.l-crema{fill:var(--litha-crema)}
.stream{stroke:var(--litha-coffee);stroke-width:3.4;stroke-linecap:round;stroke-dasharray:7 5;fill:none;animation:flow .55s linear infinite}
.stream[data-tone="long"]{stroke:var(--litha-long)}
.stream[data-tone="milk"]{stroke:var(--litha-milk)}
.stream[data-tone="foam"]{stroke:var(--litha-foam)}
.steam path{fill:none;stroke:var(--litha-text);stroke-width:3;stroke-linecap:round;opacity:0;animation:steam 2.8s ease-in-out infinite}
.steam path:nth-child(2){animation-delay:.9s}.steam path:nth-child(3){animation-delay:1.8s}
.root[data-state="done"] .steam path{animation-duration:2.2s}
.bubbles circle{fill:var(--litha-foam);opacity:.5;animation:bubble 2.4s ease-in infinite}
.bubbles circle:nth-child(2){animation-delay:.8s}.bubbles circle:nth-child(3){animation-delay:1.6s}
.bean{fill:var(--litha-machine);animation:float 4s ease-in-out infinite}
.bean-slit{fill:none;stroke:var(--litha-panel);stroke-width:1.4;stroke-linecap:round}
.led{fill:var(--litha-accent);animation:blink 1.2s ease-in-out infinite}
.root[data-state="done"] .led{animation:none;fill:#3fbf6b}
.dot{fill:var(--litha-screen-text);animation:blink 1.1s ease-in-out infinite}
.dot:nth-child(2){animation-delay:.18s}.dot:nth-child(3){animation-delay:.36s}

@keyframes fade-in{from{opacity:0}to{opacity:1}}
@keyframes fade-out{from{opacity:1}to{opacity:0}}
@keyframes pop-in{from{opacity:0;transform:translateY(14px) scale(.96)}to{opacity:1;transform:none}}
@keyframes flow{to{stroke-dashoffset:-12}}
@keyframes steam{0%{opacity:0;transform:translateY(8px)}30%{opacity:.5}100%{opacity:0;transform:translateY(-14px)}}
@keyframes bubble{0%{opacity:0;transform:translateY(10px)}25%{opacity:.6}100%{opacity:0;transform:translateY(-22px)}}
@keyframes float{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-5px) rotate(14deg)}}
@keyframes blink{0%,100%{opacity:.25}50%{opacity:1}}
@keyframes slide{0%{transform:translateX(-110%)}100%{transform:translateX(260%)}}

/* Réduction des animations : demandée par le système OU forcée par l'option reduceMotion */
.root[data-reduced] *,.root[data-reduced] *::before,.root[data-reduced] *::after{animation:none!important;transition:none!important}
.root[data-reduced] .steam,.root[data-reduced] .bubbles{display:none}
.root[data-reduced] .bean{opacity:.9}
.root[data-reduced] .bar[data-indeterminate]>i{width:100%;transform:scaleX(.4)}
@media (prefers-reduced-motion:reduce){
  .root[data-motion-auto] *,.root[data-motion-auto] *::before,.root[data-motion-auto] *::after{animation:none!important;transition:none!important}
  .root[data-motion-auto] .steam,.root[data-motion-auto] .bubbles{display:none}
}
@media (max-height:520px){.art{max-height:30vh}.dialog{padding:14px 18px 14px}}
@media (forced-colors:active){.dialog{border:2px solid CanvasText}.bar>i{background:Highlight}.btn{border:2px solid ButtonText}}
`;

/* ------------------------------------------------------------------ SVG */

const BEAN = (x, y, r, delay) =>
  `<g transform="translate(${x} ${y}) rotate(${r})"><ellipse class="bean" style="animation-delay:-${delay}s" cx="0" cy="0" rx="7" ry="4.6"/><path class="bean-slit" d="M-5 0 Q0 -2.4 5 0"/></g>`;

const ART = `
<svg class="art" viewBox="0 0 260 268" aria-hidden="true" focusable="false">
  <defs>
    <clipPath id="litha-glass-clip"><path d="M91 166 H169 L158 232 Q157.4 236.5 153 236.5 H107 Q102.6 236.5 102 232 Z"/></clipPath>
  </defs>
  <!-- grains décoratifs -->
  ${BEAN(18, 70, -20, 0.4)}${BEAN(244, 104, 25, 1.7)}${BEAN(22, 150, 60, 2.9)}
  <!-- machine -->
  <rect class="m-body" x="34" y="12" width="192" height="128" rx="18"/>
  <rect class="m-light" x="34" y="12" width="192" height="34" rx="18"/>
  <rect class="m-light" x="34" y="30" width="192" height="16"/>
  <rect class="m-trim" x="34" y="46" width="192" height="3"/>
  <text class="m-brand" x="130" y="35">LITHA</text>
  <rect class="m-screen" x="52" y="58" width="86" height="38" rx="7"/>
  <text class="m-screen-text" id="screen" x="95" y="83">···</text>
  <g id="dots"><circle class="dot" cx="80" cy="77" r="3.4"/><circle class="dot" cx="95" cy="77" r="3.4"/><circle class="dot" cx="110" cy="77" r="3.4"/></g>
  <circle class="led" cx="168" cy="70" r="5"/>
  <circle class="m-trim" cx="194" cy="70" r="9"/><circle class="m-light" cx="194" cy="70" r="5.5"/>
  <rect class="m-light" x="52" y="104" width="156" height="11" rx="5.5"/>
  <path class="m-light" d="M112 115 H148 L142 134 H118 Z"/>
  <rect class="m-trim" x="116" y="132" width="28" height="6" rx="3"/>
  <!-- flux de boisson -->
  <line class="stream" id="stream" x1="130" y1="${GLASS.spoutY}" x2="130" y2="${GLASS.spoutY}" data-tone="coffee"/>
  <!-- verre -->
  <path class="glass-fill" d="M91 166 H169 L158 232 Q157.4 236.5 153 236.5 H107 Q102.6 236.5 102 232 Z"/>
  <g clip-path="url(#litha-glass-clip)">
    <rect id="layer-coffee" class="l-coffee" x="90" y="236" width="80" height="0"/>
    <rect id="layer-long" class="l-long" x="90" y="236" width="80" height="0"/>
    <rect id="layer-milk" class="l-milk" x="90" y="236" width="80" height="0"/>
    <rect id="layer-foam" class="l-foam" x="90" y="236" width="80" height="0"/>
    <rect id="layer-crema" class="l-crema" x="90" y="236" width="80" height="0"/>
    <g class="bubbles"><circle cx="118" cy="232" r="2.4"/><circle cx="134" cy="230" r="1.9"/><circle cx="146" cy="233" r="2.6"/></g>
  </g>
  <path class="glass-line" d="M91 166 H169 L158 232 Q157.4 236.5 153 236.5 H107 Q102.6 236.5 102 232 Z"/>
  <path class="glare" d="M98 175 L104 223"/>
  <!-- vapeur -->
  <g class="steam"><path d="M114 160 q-4 -6 0 -10 t0 -10"/><path d="M130 160 q-4 -6 0 -10 t0 -10"/><path d="M146 160 q-4 -6 0 -10 t0 -10"/></g>
  <!-- plateau -->
  <rect class="m-tray" x="66" y="240" width="128" height="11" rx="5.5"/>
  <rect class="m-body" x="48" y="253" width="164" height="8" rx="4" opacity=".25"/>
</svg>`;

/* ------------------------------------------------------------------ son (optionnel) */

function createSound(volume) {
  const Ctx = typeof window !== "undefined" ? window.AudioContext || window.webkitAudioContext : null;
  if (!Ctx) return null;
  let ctx;
  try {
    ctx = new Ctx();
  } catch {
    return null;
  }
  const master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);
  // souffle de la machine : bruit filtré
  const len = ctx.sampleRate * 2;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02; // bruit « brun », plus doux
    data[i] = last * 3.2;
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buf;
  noise.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 520;
  noise.connect(filter);
  filter.connect(master);
  let dripTimer = 0;
  const drip = () => {
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(900, t);
    o.frequency.exponentialRampToValueAtTime(420, t + 0.07);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(volume * 0.5, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
    o.connect(g);
    g.connect(ctx.destination);
    o.start(t);
    o.stop(t + 0.12);
  };
  return {
    start() {
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
      try {
        noise.start();
      } catch {
        /* déjà démarré */
      }
      master.gain.setTargetAtTime(volume * 0.35, ctx.currentTime, 0.4);
      dripTimer = setInterval(drip, 650);
    },
    ding() {
      clearInterval(dripTimer);
      master.gain.setTargetAtTime(0, ctx.currentTime, 0.15);
      const t = ctx.currentTime;
      [1318.5, 1976].forEach((f, i) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = "sine";
        o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t + i * 0.12);
        g.gain.exponentialRampToValueAtTime(volume * 0.6, t + i * 0.12 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.12 + 0.9);
        o.connect(g);
        g.connect(ctx.destination);
        o.start(t + i * 0.12);
        o.stop(t + i * 0.12 + 1);
      });
    },
    stop() {
      clearInterval(dripTimer);
      try {
        master.gain.setTargetAtTime(0, ctx.currentTime, 0.1);
        setTimeout(() => ctx.close().catch(() => {}), 1400);
      } catch {
        /* ignoré */
      }
    },
  };
}

/* ------------------------------------------------------------------ composant */

export class LithaLoader {
  /** @param {Partial<typeof DEFAULTS>} [options] */
  constructor(options = {}) {
    this._opts = { ...DEFAULTS, ...options, theme: { ...(options.theme || {}) } };
    this._state = "idle"; // idle | loading | done
    this._target = 0; // progression visée (0–1)
    this._shown = 0; // progression affichée (0–1), rattrape _target
    this._determinate = false;
    this._listeners = new Map();
    this._host = null;
    this._timers = { sim: 0, msg: 0, close: 0, finish: 0 };
    this._raf = 0;
    this._startedAt = 0;
    this._msgIndex = 0;
    this._lastMsg = "";
    this._inerted = [];
    this._prevFocus = null;
    this._prevOverflow = null;
    this._sound = null;
    this._reducedQuery = null;
    this._onReducedChange = null;
    this._pinnedMessage = null;
    this._lastProgress = -1;
  }

  /* ---------------------------------------------------------------- API publique */

  /** Boissons disponibles : ['espresso', 'long', 'cappuccino']. */
  static get drinks() {
    return Object.keys(DRINKS);
  }

  static get version() {
    return VERSION;
  }

  /** `true` tant que la fenêtre est affichée. */
  get isOpen() {
    return this._state !== "idle";
  }

  /** Progression affichée, de 0 à 100. */
  get progress() {
    return Math.round(this._shown * 100);
  }

  /** Abonnement : 'open' | 'progress' | 'complete' | 'close'. Retourne une fonction de désabonnement. */
  on(event, fn) {
    if (!this._listeners.has(event)) this._listeners.set(event, new Set());
    this._listeners.get(event).add(fn);
    return () => this.off(event, fn);
  }

  off(event, fn) {
    this._listeners.get(event)?.delete(fn);
    return this;
  }

  /** Modifie des options (boisson, thème, messages…) même fenêtre ouverte. */
  setOptions(partial = {}) {
    const next = { ...this._opts, ...partial };
    if (partial.theme) next.theme = { ...this._opts.theme, ...partial.theme };
    this._opts = next;
    if (this._host) {
      this._applyTheme();
      this._applyDrinkTexts();
      this._applyMotionMode();
      this._render();
      this._rotateMessage(true);
    }
    return this;
  }

  /**
   * Ouvre la fenêtre. Sans `setProgress()`, le chargement est de durée indéterminée :
   * le verre se remplit lentement jusqu'à environ 92 % puis attend `complete()`.
   */
  start(options) {
    if (options) this.setOptions(options);
    if (!hasDom() || this._state !== "idle") return this;
    this._state = "loading";
    this._determinate = false;
    this._target = 0;
    this._shown = 0;
    this._msgIndex = 0;
    this._lastMsg = "";
    this._startedAt = Date.now();
    this._lastProgress = -1;
    this._mount();
    this._startMessages();
    this._startSimulation();
    if (this._opts.sound) {
      this._sound = createSound(this._opts.volume);
      this._sound?.start();
    }
    this._emit("open");
    return this;
  }

  /** Progression réelle de 0 à 100. À 100, équivaut à `complete()`. Ouvre la fenêtre si besoin. */
  setProgress(percent) {
    const p = Number(percent);
    if (!Number.isFinite(p)) return this;
    if (this._state === "idle") this.start();
    if (this._state !== "loading") return this;
    this._determinate = true;
    clearInterval(this._timers.sim);
    this._target = Math.max(this._target, clamp(p, 0, 100) / 100);
    this._rotateMessage(false); // le message suit la progression réelle
    this._kick();
    this._updateBar();
    this._emitProgress(Math.round(this._target * 100));
    if (p >= 100) this.complete();
    return this;
  }

  /** Message affiché sous la machine (remplace la rotation automatique jusqu'à `setMessage(null)`). */
  setMessage(text) {
    this._pinnedMessage = text == null ? null : String(text);
    if (this._host) this._rotateMessage(true);
    return this;
  }

  /** Chargement terminé : le verre se remplit, « café prêt », puis la fenêtre se ferme (si `autoClose`). */
  complete() {
    if (this._state === "idle") return this;
    if (this._state === "done") return this;
    const wait = Math.max(0, this._opts.minDuration - (Date.now() - this._startedAt));
    clearTimeout(this._timers.finish);
    if (wait > 0) {
      // le verre continue de se remplir pendant l'attente
      this._timers.finish = setTimeout(() => this._finish(), wait);
      return this;
    }
    this._finish();
    return this;
  }

  /** Ferme tout de suite (chargement annulé ou déjà fini). */
  stop() {
    return this.close("stop");
  }

  close(reason = "close") {
    if (this._state === "idle") return this;
    this._clearTimers();
    cancelAnimationFrame(this._raf);
    const sound = this._sound;
    this._sound = null;
    sound?.stop();
    const completed = this._state === "done";
    this._state = "idle";
    const host = this._host;
    const els = this._els;
    const calm = this._isReduced();
    this._host = null;
    this._els = null;
    this._releasePage();
    const remove = () => {
      host?.remove();
      this._emit("close", { reason, completed });
    };
    if (els && host && !calm) {
      els.backdrop.setAttribute("data-closing", "");
      setTimeout(remove, 210);
    } else {
      remove();
    }
    return this;
  }

  /** Libère tout (timers, DOM, écouteurs). L'instance ne doit plus être utilisée. */
  destroy() {
    if (this._state !== "idle") {
      this._clearTimers();
      cancelAnimationFrame(this._raf);
      this._sound?.stop();
      this._sound = null;
      this._host?.remove();
      this._host = null;
      this._els = null;
      this._state = "idle";
      this._releasePage();
    }
    this._listeners.clear();
  }

  /**
   * Suit une promesse (ou une fonction qui en retourne une) : ouvre, attend, termine.
   * En cas d'erreur la fenêtre se ferme et l'erreur est relancée.
   */
  async track(promiseOrFn) {
    this.start();
    try {
      const value = await (typeof promiseOrFn === "function" ? promiseOrFn() : promiseOrFn);
      this.complete();
      return value;
    } catch (err) {
      this.close("error");
      throw err;
    }
  }

  /* ---------------------------------------------------------------- interne : DOM */

  _t() {
    const lang = this._opts.lang || (hasDom() && document.documentElement.lang) || "fr";
    return I18N[String(lang).toLowerCase().slice(0, 2)] || I18N.fr;
  }

  _drinkName() {
    return DRINKS[this._opts.drink] ? this._opts.drink : "espresso";
  }

  _mount() {
    const doc = document;
    const host = doc.createElement("div");
    host.setAttribute("data-litha-loader", "");
    host.style.cssText = "all:initial;position:fixed;inset:0;display:block;z-index:" + this._opts.zIndex;
    const root = host.attachShadow({ mode: "open" });
    const uid = "litha-" + Math.random().toString(36).slice(2, 8);
    root.innerHTML = `
      <style>${CSS}</style>
      <div class="root" id="root" data-state="loading">
        <div class="backdrop" id="backdrop">
          <div class="dialog" id="dialog" role="dialog" aria-modal="true" aria-labelledby="${uid}-t" aria-describedby="${uid}-s" tabindex="-1">
            <button class="x" id="x" type="button" hidden>×</button>
            <p class="kicker" id="kicker"></p>
            <h2 class="title" id="${uid}-t"></h2>
            ${ART}
            <p class="status" id="${uid}-s" role="status" aria-live="polite"></p>
            <div class="bar" id="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100"><i></i></div>
            <p class="percent" id="percent"></p>
            <button class="btn" id="btn" type="button" hidden></button>
          </div>
        </div>
      </div>`;
    const $ = (id) => root.querySelector("#" + id);
    this._els = {
      root: $("root"),
      backdrop: $("backdrop"),
      dialog: $("dialog"),
      x: $("x"),
      kicker: $("kicker"),
      title: root.querySelector(".title"),
      status: root.querySelector(".status"),
      bar: $("bar"),
      percent: $("percent"),
      btn: $("btn"),
      screen: $("screen"),
      dots: $("dots"),
      stream: $("stream"),
      layers: {
        coffee: $("layer-coffee"),
        long: $("layer-long"),
        milk: $("layer-milk"),
        foam: $("layer-foam"),
        crema: $("layer-crema"),
      },
    };
    this._host = host;
    this._applyTheme();
    this._applyDrinkTexts();
    this._applyMotionMode();
    this._bindEvents(root);

    const container = this._opts.container || doc.body;
    this._prevFocus = doc.activeElement;
    container.appendChild(host);
    this._lockBackground(container, host);
    this._els.dialog.focus({ preventScroll: true });
    this._render();
    this._updateBar();
  }

  _bindEvents(root) {
    const { dialog, x, btn, backdrop } = this._els;
    x.addEventListener("click", () => this.close("dismiss"));
    btn.addEventListener("click", () => this.close("done"));
    backdrop.addEventListener("mousedown", (e) => {
      if (e.target === backdrop && this._opts.dismissible) this.close("dismiss");
    });
    root.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && this._opts.dismissible) {
        e.stopPropagation();
        this.close("dismiss");
        return;
      }
      if (e.key === "Tab") {
        // piège à focus : seuls le bouton de fermeture et le bouton « Déguster » sont focalisables
        const items = [x, btn].filter((el) => !el.hidden);
        if (items.length === 0) {
          e.preventDefault();
          dialog.focus({ preventScroll: true });
          return;
        }
        const active = root.activeElement;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && (active === first || active === dialog)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && active === last) {
          e.preventDefault();
          first.focus();
        } else if (active === dialog || !active) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  _lockBackground(container, host) {
    if (!this._opts.lockBackground) return;
    this._inerted = [];
    for (const el of Array.from(container.children)) {
      if (el === host || el.tagName === "SCRIPT" || el.tagName === "STYLE") continue;
      if (!el.hasAttribute("inert")) {
        el.setAttribute("inert", "");
        this._inerted.push(el);
      }
    }
    const scroller = container === document.body ? document.documentElement : container;
    this._scrollEl = scroller;
    this._prevOverflow = scroller.style.overflow;
    scroller.style.overflow = "hidden";
  }

  /** Rend la page comme avant : contenu réactivé, défilement, focus. */
  _releasePage() {
    for (const el of this._inerted) el.removeAttribute("inert");
    this._inerted = [];
    if (this._scrollEl && this._prevOverflow !== null) this._scrollEl.style.overflow = this._prevOverflow;
    this._prevOverflow = null;
    this._scrollEl = null;
    if (this._reducedQuery && this._onReducedChange) {
      this._reducedQuery.removeEventListener?.("change", this._onReducedChange);
    }
    this._reducedQuery = null;
    const prev = this._prevFocus;
    this._prevFocus = null;
    if (prev && typeof prev.focus === "function" && document.contains(prev)) {
      try {
        prev.focus({ preventScroll: true });
      } catch {
        /* ignoré */
      }
    }
  }

  _applyTheme() {
    const style = this._host.style;
    const theme = { ...DEFAULT_THEME, ...this._opts.theme };
    for (const [key, cssVar] of Object.entries(THEME_VARS)) style.setProperty(cssVar, String(theme[key]));
    // accepte aussi directement des variables CSS : theme: { '--litha-accent': '#f00' }
    for (const [key, value] of Object.entries(this._opts.theme)) {
      if (key.startsWith("--")) style.setProperty(key, String(value));
    }
  }

  _applyDrinkTexts() {
    const t = this._t();
    const drink = this._drinkName();
    const els = this._els;
    els.kicker.textContent = t.preparing(t.drinks[drink]);
    els.title.textContent = this._opts.title || t.title;
    els.x.setAttribute("aria-label", t.close);
    els.x.hidden = !this._opts.dismissible;
    els.bar.setAttribute("aria-label", t.progress);
    els.btn.textContent = t.enjoy;
    els.percent.hidden = !this._opts.showPercent;
    els.stream.setAttribute("data-tone", DRINKS[drink].layers[0].key === "long" ? "long" : "coffee");
  }

  _isReduced() {
    const mode = this._opts.reduceMotion;
    if (mode === true) return true;
    if (mode === false) return false;
    return !!(hasDom() && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  _applyMotionMode() {
    const root = this._els.root;
    const mode = this._opts.reduceMotion;
    root.toggleAttribute("data-reduced", this._isReduced());
    root.toggleAttribute("data-motion-auto", mode === "auto");
    if (mode === "auto" && hasDom() && window.matchMedia && !this._reducedQuery) {
      this._reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
      this._onReducedChange = () => {
        if (this._els) {
          this._els.root.toggleAttribute("data-reduced", this._isReduced());
          this._kick();
        }
      };
      this._reducedQuery.addEventListener?.("change", this._onReducedChange);
    }
  }

  /* ---------------------------------------------------------------- interne : rendu */

  _kick() {
    cancelAnimationFrame(this._raf);
    if (!this._els) return;
    if (this._isReduced()) {
      this._shown = this._target;
      this._render();
      return;
    }
    const step = () => {
      if (!this._els) return;
      const diff = this._target - this._shown;
      if (Math.abs(diff) < 0.0015) {
        this._shown = this._target;
        this._render();
        return;
      }
      this._shown += diff * 0.085 + Math.sign(diff) * 0.0006;
      this._render();
      this._raf = requestAnimationFrame(step);
    };
    this._raf = requestAnimationFrame(step);
  }

  _render() {
    const els = this._els;
    if (!els) return;
    const spec = DRINKS[this._drinkName()];
    const level = clamp(this._shown, 0, 1);
    const maxH = GLASS.height * spec.max;
    const total = maxH * level;
    let topTone = "coffee";
    for (const key of Object.keys(els.layers)) {
      els.layers[key].setAttribute("height", "0");
    }
    for (const layer of spec.layers) {
      const rect = els.layers[layer.key];
      const upper = clamp(level, 0, layer.to);
      const h = maxH * clamp(level - layer.from, 0, layer.to - layer.from);
      const yTop = GLASS.bottom - maxH * upper;
      rect.setAttribute("y", yTop.toFixed(2));
      rect.setAttribute("height", Math.max(0, h).toFixed(2));
      if (level > layer.from) topTone = layer.key === "long" ? "long" : layer.key;
    }
    // crème : fine bande claire en surface
    const crema = els.layers.crema;
    if (spec.crema && total > 1) {
      const band = Math.min(4.5, total);
      crema.setAttribute("y", (GLASS.bottom - total).toFixed(2));
      crema.setAttribute("height", band.toFixed(2));
    } else {
      crema.setAttribute("height", "0");
    }
    // jet : de la buse jusqu'à la surface du liquide
    const surface = GLASS.bottom - total;
    const showStream = this._state !== "done" || level < 0.999;
    els.stream.setAttribute("y2", String(Math.max(GLASS.spoutY, level > 0 ? surface : GLASS.bottom - 2)));
    els.stream.setAttribute("data-tone", topTone);
    els.stream.style.opacity = showStream ? "1" : "0";
    const pct = Math.round(level * 100);
    // écran de la machine
    if (this._state === "done" && level >= 0.995) {
      els.screen.textContent = this._t().readyScreen;
      els.dots.style.display = "none";
    } else if (this._determinate) {
      els.screen.textContent = `${pct} %`;
      els.dots.style.display = "none";
    } else {
      els.screen.textContent = "";
      els.dots.style.display = "";
    }
    els.root.style.setProperty("--litha-level", String(level));
    els.percent.textContent = this._determinate || this._state === "done" ? `${pct} %` : "";
  }

  _updateBar() {
    const els = this._els;
    if (!els) return;
    if (this._determinate || this._state === "done") {
      els.bar.removeAttribute("data-indeterminate");
      els.bar.setAttribute("aria-valuenow", String(Math.round(this._target * 100)));
    } else {
      els.bar.setAttribute("data-indeterminate", "");
      els.bar.removeAttribute("aria-valuenow");
    }
  }

  /* ---------------------------------------------------------------- interne : logique */

  _startSimulation() {
    // Durée inconnue : le verre se remplit vers ~92 % en suivant une courbe douce, sans jamais « finir » seul.
    const tau = Math.max(500, this._opts.indeterminateDuration);
    const t0 = Date.now();
    const tick = () => {
      if (this._determinate || this._state !== "loading") return;
      const t = Date.now() - t0;
      this._target = Math.max(this._target, 0.92 * (1 - Math.exp(-t / tau)));
      this._kick();
    };
    tick();
    this._timers.sim = setInterval(tick, 250);
  }

  _messages() {
    const t = this._t();
    const custom = this._opts.messages;
    if (Array.isArray(custom) && custom.length) return custom;
    if (custom && Array.isArray(custom.loading) && custom.loading.length) return custom.loading;
    return this._opts.humor ? t.funny[this._drinkName()] : t.neutral;
  }

  _readyMessage() {
    const custom = this._opts.messages;
    if (custom && !Array.isArray(custom) && custom.ready) return custom.ready;
    return this._t().ready;
  }

  _startMessages() {
    this._rotateMessage(true);
    this._timers.msg = setInterval(() => this._rotateMessage(false), Math.max(900, this._opts.messageInterval));
  }

  _rotateMessage(refresh) {
    if (!this._els || this._state === "done") return;
    let text;
    if (this._pinnedMessage != null) {
      text = this._pinnedMessage;
    } else {
      const list = this._messages();
      if (this._determinate) {
        // le texte suit la progression réelle
        this._msgIndex = Math.min(list.length - 1, Math.floor(this._target * list.length));
      } else if (!refresh) {
        this._msgIndex = (this._msgIndex + 1) % list.length;
      }
      text = list[this._msgIndex % list.length];
    }
    if (text !== this._lastMsg) {
      this._lastMsg = text;
      this._els.status.textContent = text;
    }
  }

  _finish() {
    if (this._state !== "loading") return;
    this._state = "done";
    clearInterval(this._timers.sim);
    clearInterval(this._timers.msg);
    this._determinate = true; // l'écran affichera 100 % puis « PRÊT »
    this._target = 1;
    this._els.root.setAttribute("data-state", "done");
    this._lastMsg = this._readyMessage();
    this._els.status.textContent = this._lastMsg;
    this._els.kicker.textContent = this._t().prepared(this._t().drinks[this._drinkName()]);
    this._updateBar();
    this._kick();
    this._sound?.ding();
    const btn = this._els.btn;
    btn.hidden = false;
    if (!this._opts.autoClose || this._opts.dismissible) {
      // pas de fermeture automatique : on amène le focus sur le bouton
      btn.focus({ preventScroll: true });
    }
    this._emitProgress(100);
    this._emit("complete");
    if (this._opts.autoClose) {
      // laisse le temps au verre d'atteindre le haut puis d'admirer le café
      const fill = this._isReduced() ? 0 : 900;
      this._timers.close = setTimeout(() => this.close("done"), fill + Math.max(0, this._opts.closeDelay));
    }
  }

  _clearTimers() {
    clearInterval(this._timers.sim);
    clearInterval(this._timers.msg);
    clearTimeout(this._timers.close);
    clearTimeout(this._timers.finish);
  }

  _emitProgress(value) {
    if (value === this._lastProgress) return;
    this._lastProgress = value;
    this._emit("progress", value);
  }

  _emit(event, payload) {
    const handler = this._opts["on" + event.charAt(0).toUpperCase() + event.slice(1)];
    for (const fn of [handler, ...(this._listeners.get(event) || [])]) {
      if (typeof fn !== "function") continue;
      try {
        fn(payload, this);
      } catch (err) {
        // un écouteur qui plante ne doit pas bloquer le loader
        if (typeof console !== "undefined") console.error("[litha-loader]", err);
      }
    }
    if (hasDom() && typeof CustomEvent === "function") {
      document.dispatchEvent(new CustomEvent("litha:" + event, { detail: payload }));
    }
  }
}

/** Raccourci : `createLoader(options)` équivaut à `new LithaLoader(options)`. */
export function createLoader(options) {
  return new LithaLoader(options);
}

export default LithaLoader;
