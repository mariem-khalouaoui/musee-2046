"use client";

import { Manrope } from "next/font/google";
import { useEffect, useRef, useState } from "react";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

type Milestone = {
  year: string;
  title: string;
  category: string;
  description: string;
  status: string;
  future?: boolean;
};

const milestones: Milestone[] = [
  {
    year: "2006",
    title: "The Beginning of a Connected Era",
    category: "Digital revolution",
    description:
      "The internet is transforming communication. Social networks, digital platforms and new technologies are changing how people connect and share information.",
    status: "The beginning",
  },
  {
    year: "2016",
    title: "Technology Becomes Part of Everyday Life",
    category: "A connected world",
    description:
      "Smartphones, cloud computing, connected devices and virtual assistants become increasingly present in everyday life. Technology brings the world closer together.",
    status: "A new chapter",
  },
  {
    year: "2026",
    title: "The Age of Artificial Intelligence",
    category: "Our present",
    description:
      "Artificial intelligence, advanced robotics, space missions and medical innovation are opening new possibilities and transforming industries across the world.",
    status: "The present",
  },
  {
    year: "2036",
    title: "A World Reimagined",
    category: "Future projection",
    description:
      "Imagine a world shaped by intelligent systems, personalized medicine, cleaner energy and new frontiers in space exploration.",
    status: "The near future",
    future: true,
  },
  {
    year: "2046",
    title: "The Future Is Our History",
    category: "Humanity’s legacy",
    description:
      "Looking back from 2046, we rediscover forty years of discoveries, challenges and achievements that transformed humanity and shaped the world we live in.",
    status: "Our destination",
    future: true,
  },
];

export default function Timeline() {
  const listRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const dotEls = useRef<(HTMLSpanElement | null)[]>([]);
  const [reached, setReached] = useState(-1);

  /* The ember line fills as you scroll. Each dot lights up when the line reaches it. */
  useEffect(() => {
    const list = listRef.current;
    const fill = fillRef.current;
    if (!list || !fill) return;

    let raf = 0;

    const update = () => {
      raf = 0;
      const rect = list.getBoundingClientRect();
      const probe = window.innerHeight * 0.6;
      const h = Math.min(rect.height, Math.max(0, probe - rect.top));
      fill.style.height = `${Math.max(0, h - 8)}px`;

      let last = -1;
      dotEls.current.forEach((dot, i) => {
        if (!dot) return;
        const d = dot.getBoundingClientRect();
        if (d.top + d.height / 2 - rect.top <= h) last = i;
      });
      setReached(last);
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section
      id="timeline"
      className={`${manrope.className} scroll-mt-24 border-t border-white/5 bg-[#050505] px-6 py-28 text-white md:px-12 md:py-36`}
    >
      <div className="mx-auto max-w-7xl">
        <div className="max-w-3xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7DE8F5]">
            2006 — 2046 · The human journey
          </p>

          <h2 className="mt-5 text-4xl font-light leading-[1.05] tracking-tight md:text-6xl">
            Forty years.
            <span className="block text-white/40">
              One extraordinary journey.
            </span>
          </h2>

          <p className="mt-6 max-w-2xl leading-8 text-white/55">
            Five moments in time. Discover how technology, science and human
            imagination have transformed our world, and what the future might
            hold.
          </p>
        </div>

        <div ref={listRef} className="relative mt-20">
          {/* Line and its glowing fill */}
          <div
            aria-hidden="true"
            className="absolute bottom-0 left-[7px] top-2 w-px bg-white/10 md:left-1/2"
          >
            <div
              ref={fillRef}
              style={{ height: 0 }}
              className="absolute left-0 top-0 w-px bg-linear-to-b from-[#7DE8F5]/30 to-[#A5F3FC] shadow-[0_0_10px_1px_rgba(125,232,245,0.6)]"
            >
              <span className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[#FF8A6B] shadow-[0_0_14px_4px_rgba(239,90,67,0.7)]" />
            </div>
          </div>

          <div className="space-y-10 md:space-y-14">
            {milestones.map((item, i) => {
              const on = i <= reached;
              const left = i % 2 === 0;

              return (
                <article
                  key={item.year}
                  className={`relative pl-10 md:w-1/2 md:pl-0 ${
                    left ? "md:pr-14" : "md:ml-auto md:pl-14"
                  }`}
                >
                  <span
                    ref={(el) => {
                      dotEls.current[i] = el;
                    }}
                    aria-hidden="true"
                    className={`absolute left-0 top-8 z-10 h-4 w-4 rounded-full border-4 border-[#050505] transition duration-500 motion-reduce:transition-none ${
                      on
                        ? "bg-[#7DE8F5] shadow-[0_0_18px_rgba(239,90,67,0.7)]"
                        : "bg-[#2a2a2c]"
                    } ${
                      left
                        ? "md:left-auto md:right-[-8px]"
                        : "md:left-[-8px] md:right-auto"
                    }`}
                  />

                  <div
                    className={`relative overflow-hidden rounded-3xl border bg-[#0d0d0e] p-7 transition-colors duration-500 motion-reduce:transition-none md:p-9 ${
                      on ? "border-white/20" : "border-white/10"
                    }`}
                  >
                    {/* Ember glow, appears once the line has reached this card */}
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-0 bg-[radial-gradient(70%_90%_at_85%_80%,rgba(125,232,245,0.20),transparent_70%)] transition-opacity duration-700 motion-reduce:transition-none ${
                        on ? "opacity-100" : "opacity-0"
                      }`}
                    />

                    <div className="relative">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7DE8F5]">
                          {item.category}
                        </p>
                        <span className="rounded-full border border-white/10 px-3 py-1 text-[10px] uppercase tracking-wider text-white/50">
                          {item.status}
                        </span>
                      </div>

                      <p className="mt-5 text-[clamp(3rem,6vw,4.5rem)] font-light leading-none tracking-tight">
                        {item.year}
                      </p>

                      <h3 className="mt-5 text-lg font-semibold">
                        {item.title}
                      </h3>

                      <p className="mt-2 text-sm leading-7 text-white/55">
                        {item.description}
                      </p>

                      {item.future && (
                        <p className="mt-5 text-xs text-white/40">
                          * Imagined future projection.
                        </p>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}