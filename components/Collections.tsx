"use client";

import Link from "next/link";
import { Manrope } from "next/font/google";
import { useEffect, useRef, useState } from "react";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

/* Position of the glowing line, as a fraction of the screen width. */
const LINE = 0.6;

type Item = { title: string; text: string };

type Collection = {
  number: string;
  label: string;
  short: string;
  title: string;
  lead: string;
  leadMuted: string;
  items: Item[];
};

const collections: Collection[] = [
  {
    number: "01",
    label: "Protect",
    short: "Environment",
    title: "Environment",
    lead: "Protect the living world.",
    leadMuted: "Repair what we broke.",
    items: [
      { title: "Measure", text: "Satellites and sensors that track every ecosystem." },
      { title: "Restore", text: "Forests, reefs and soils brought back to life." },
      { title: "Clean", text: "Oceans and skies relieved of plastic and carbon." },
      { title: "Sustain", text: "Energy and food systems that give back." },
    ],
  },
  {
    number: "02",
    label: "Heal",
    short: "Health",
    title: "Health & Medicine",
    lead: "Care that reaches everyone.",
    leadMuted: "Cure before symptoms appear.",
    items: [
      { title: "Detect", text: "Illness caught years before the first symptom." },
      { title: "Personalize", text: "Treatments designed for one body, not the average." },
      { title: "Repair", text: "Tissues and organs grown, not waited for." },
      { title: "Reach", text: "Care delivered where no hospital could go." },
    ],
  },
  {
    number: "03",
    label: "Explore",
    short: "Space",
    title: "Space Exploration",
    lead: "Leave the cradle.",
    leadMuted: "Carry the lessons with us.",
    items: [
      { title: "Launch", text: "Reusable rockets that made orbit routine." },
      { title: "Settle", text: "Lunar bases built to last." },
      { title: "Observe", text: "Telescopes reading the air of distant worlds." },
      { title: "Return", text: "Space technology that now serves life on Earth." },
    ],
  },
  {
    number: "04",
    label: "Think",
    short: "AI",
    title: "Artificial Intelligence",
    lead: "Tools that think with us.",
    leadMuted: "Humans stay in charge.",
    items: [
      { title: "Assist", text: "Everyday help in every language." },
      { title: "Discover", text: "Models that speed up science." },
      { title: "Create", text: "New forms of art made with machines." },
      { title: "Govern", text: "Rules that keep people in control." },
    ],
  },
  {
    number: "05",
    label: "Invent",
    short: "Innovations",
    title: "Innovations",
    lead: "Ideas that refuse limits.",
    leadMuted: "Built by anyone, shared with all.",
    items: [
      { title: "Invent", text: "Garage tinkerers and lab pioneers." },
      { title: "Connect", text: "Networks that link every village." },
      { title: "Power", text: "Clean energy stored and shared." },
      { title: "Share", text: "Open designs that anyone can build." },
    ],
  },
];

export default function Collections() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cardEls = useRef<(HTMLElement | null)[]>([]);
  const contentEls = useRef<(HTMLDivElement | null)[]>([]);
  const distanceRef = useRef(0);
  const speedRef = useRef(0);
  const visibleRef = useRef(false);

  /* Desktop with motion allowed = horizontal scroll. Otherwise = stacked cards. */
  const [enhanced, setEnhanced] = useState(false);
  const [distance, setDistance] = useState(0);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia(
      "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
    );
    const sync = () => setEnhanced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  /* Scroll: move the track sideways and reveal each card behind the line. */
  useEffect(() => {
    if (!enhanced) return;
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;

    let raf = 0;
    let lastY = window.scrollY;

    const measure = () => {
      const d = Math.max(0, track.scrollWidth - window.innerWidth * LINE);
      distanceRef.current = d;
      setDistance(d);
    };

    const update = () => {
      raf = 0;
      const lineX = window.innerWidth * LINE;
      const d = distanceRef.current;
      const rect = section.getBoundingClientRect();
      const p = d > 0 ? Math.min(1, Math.max(0, -rect.top / d)) : 0;
      track.style.transform = `translate3d(${-p * d}px,0,0)`;

      let current = 0;
      cardEls.current.forEach((card, i) => {
        const content = contentEls.current[i];
        if (!card || !content) return;
        const r = card.getBoundingClientRect();
        const hidden = Math.min(r.width, Math.max(0, r.right - lineX));
        content.style.clipPath = `inset(0 ${hidden}px 0 0)`;
        if (r.left < lineX - 40) current = i;
      });
      setActive(current);
      visibleRef.current = rect.bottom > 0 && rect.top < window.innerHeight;
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    const onScroll = () => {
      speedRef.current = Math.abs(window.scrollY - lastY);
      lastY = window.scrollY;
      schedule();
    };

    const onResize = () => {
      measure();
      schedule();
    };

    measure();
    update();
    document.fonts?.ready.then(onResize);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [enhanced]);

  /* Sparks along the line. They multiply when you scroll faster. */
  useEffect(() => {
    if (!enhanced) return;
    const canvas = canvasRef.current;
    const track = trackRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !track || !ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;
    let cy = 0;
    let ch = 0;

    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const cr = canvas.getBoundingClientRect();
      const tr = track.getBoundingClientRect();
      cy = tr.top - cr.top + tr.height / 2;
      ch = tr.height;
    };
    resize();
    window.addEventListener("resize", resize);

    type Spark = {
      x: number;
      y: number;
      vx: number;
      vy: number;
      life: number;
      max: number;
      r: number;
    };
    const sparks: Spark[] = [];
    let raf = 0;

    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!visibleRef.current) return;

      ctx.clearRect(0, 0, w, h);
      const speed = Math.min(speedRef.current, 60);
      speedRef.current *= 0.9;

      const spawn = Math.min(8, 1 + Math.floor(speed / 6));
      for (let i = 0; i < spawn && sparks.length < 260; i++) {
        sparks.push({
          x: w * LINE + (Math.random() - 0.5) * 4,
          y: cy - ch / 2 - 20 + Math.random() * (ch + 40),
          vx: -(0.15 + Math.random() * (0.6 + speed * 0.05)),
          vy: (Math.random() - 0.5) * 0.4,
          life: 0,
          max: 50 + Math.random() * 70,
          r: 0.5 + Math.random() * 1.4,
        });
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.life++;
        if (s.life > s.max) {
          sparks.splice(i, 1);
          continue;
        }
        const a = (1 - s.life / s.max) * 0.9;
        ctx.fillStyle = `rgba(140,236,248,${a})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [enhanced]);

  const renderCard = (c: Collection, i: number) => (
    <article
      key={c.number}
      ref={(el) => {
        cardEls.current[i] = el;
      }}
      className={`relative overflow-hidden rounded-3xl border border-white/10 bg-[#0d0d0e] ${
        enhanced ? "h-[min(58svh,390px)] w-[min(62vw,700px)] shrink-0" : "w-full"
      }`}
    >
      <div
        ref={(el) => {
          contentEls.current[i] = el;
        }}
        className="relative flex h-full flex-col gap-8 p-7 md:grid md:grid-cols-[1fr_1.05fr] md:items-center md:gap-8 md:p-8"
      >
        {/* Ember glow, only visible where the card is revealed */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_90%_at_72%_62%,rgba(125,232,245,0.20),transparent_70%)]"
        />

        <div className="relative min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7DE8F5]">
            Collection {c.number} · {c.label}
          </p>
          <h3 className="mt-3 break-words text-[clamp(1.75rem,2.9vw,2.9rem)] font-light leading-[0.98] tracking-tight">
            {c.title}
          </h3>
          <p className="mt-5 text-base font-semibold text-white">
            {c.lead}
            <span className="block font-normal text-white/50">{c.leadMuted}</span>
          </p>
          <Link
            href="/explore"
            className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-white/70 transition hover:text-[#7DE8F5] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7DE8F5]"
          >
            Open collection
            <span aria-hidden="true">→</span>
          </Link>
        </div>

        <ol className="relative border-t border-white/10">
          {c.items.map((item, n) => (
            <li
              key={item.title}
              className="flex gap-4 border-b border-white/10 py-2"
            >
              <span className="pt-0.5 font-mono text-[11px] text-[#7DE8F5]">
                {String(n + 1).padStart(2, "0")}
              </span>
              <div>
                <p className="text-sm font-semibold">{item.title}</p>
                <p className="mt-0.5 text-[13px] leading-[1.15rem] text-white/50">
                  {item.text}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </article>
  );

  /* Mobile, tablet, reduced motion: simple stacked cards, everything visible. */
  if (!enhanced) {
    return (
      <section
        id="collections"
        className={`${manrope.className} scroll-mt-24 bg-[#050505] px-6 py-24 text-white md:px-12`}
      >
        <div className="mx-auto max-w-7xl">
          <h2 className="max-w-2xl text-3xl font-light leading-tight md:text-4xl">
            Humanity never lacked ideas. It remembers{" "}
            <span className="text-[#7DE8F5]">the ones that worked.</span>
          </h2>
          <div className="mt-12 grid gap-6">{collections.map(renderCard)}</div>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      id="collections"
      aria-label="Collections"
      className={`${manrope.className} relative bg-[#050505] text-white`}
      style={{ height: `calc(100svh + ${distance}px)` }}
    >
      <div className="sticky top-0 h-svh overflow-hidden">
        {/* Progress pill */}
        <ol
          aria-label="Collections progress"
          className="absolute left-1/2 top-8 z-10 flex -translate-x-1/2 items-center gap-4 rounded-full border border-white/10 bg-black/60 px-4 py-1.5 text-xs backdrop-blur"
        >
          {collections.map((c, i) => (
            <li
              key={c.number}
              className={`flex items-center gap-1.5 transition-colors ${
                i <= active ? "text-white" : "text-white/40"
              }`}
            >
              <span
                aria-hidden="true"
                className={`h-1 w-1 rounded-full ${
                  i <= active ? "bg-[#7DE8F5]" : "bg-white/30"
                }`}
              />
              {c.short}
            </li>
          ))}
        </ol>

        {/* Sliding cards */}
        <div className="flex h-full items-center pb-20">
          <div
            ref={trackRef}
            className="flex w-max gap-10 pl-[max(3rem,calc((100vw-80rem)/2))] will-change-transform"
          >
            {collections.map(renderCard)}
          </div>
        </div>

        {/* Glowing line */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-[60%] z-[5] flex items-center pb-20"
        >
          <div className="relative h-[calc(min(58svh,390px)+90px)] w-[2px]">
            <div className="absolute inset-y-0 -inset-x-20 bg-[radial-gradient(50%_50%_at_50%_50%,rgba(125,232,245,0.20),transparent_70%)]" />
            <div className="absolute inset-0 rounded-full bg-linear-to-b from-transparent via-[#A5F3FC] to-transparent shadow-[0_0_14px_3px_rgba(125,232,245,0.6)]" />
          </div>
        </div>

        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[6] h-full w-full"
        />

        {/* Closing line */}
        <p className="absolute bottom-[11%] left-[max(3rem,calc((100vw-80rem)/2))] z-10 max-w-2xl text-xl md:text-2xl">
          Humanity never lacked ideas. It remembers{" "}
          <span className="text-[#7DE8F5]">the ones that worked.</span>
        </p>

        <button
          type="button"
          aria-label="Back to top"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="absolute bottom-6 right-6 z-10 grid h-14 w-14 place-items-center rounded-full border border-white/15 bg-black/60 text-white backdrop-blur transition hover:border-[#7DE8F5] hover:text-[#7DE8F5] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7DE8F5]"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 19V5M5 12l7-7 7 7" />
          </svg>
        </button>
      </div>
    </section>
  );
}