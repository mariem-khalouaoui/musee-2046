import { Manrope } from "next/font/google";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

const content = {
  fr: {
    label: "Notre mission",
    title: "Et si le futur pouvait raconter notre passé ?",
    description:
      "Nous sommes en 2046. Quarante années de progrès ont transformé notre monde. Museum 2046 est un musée numérique immersif qui rassemble les découvertes, les idées et les innovations qui ont marqué cette époque.",
    second:
      "Plus qu'un musée, c'est une mémoire vivante de l'humanité. Chaque époque raconte une histoire. Chaque innovation représente un pas vers le monde dans lequel nous vivons aujourd'hui.",
    quote: ["Comprendre hier.", "Explorer aujourd'hui.", "Imaginer demain."],
  },
  en: {
    label: "Our mission",
    title: "What if the future could tell the story of our past?",
    description:
      "It is 2046. Forty years of progress have transformed our world. Museum 2046 is an immersive digital museum preserving the discoveries, ideas and innovations that shaped this era.",
    second:
      "More than a museum, it is a living memory of humanity. Every era tells a story. Every innovation represents a step toward the world we live in today.",
    quote: ["Understand yesterday.", "Explore today.", "Imagine tomorrow."],
  },
} as const;

type Lang = "fr" | "en";

export default function Concept({ lang = "fr" }: { lang?: Lang }) {
  const t = content[lang];

  return (
    <section
      id="concept"
      className={`${manrope.className} relative scroll-mt-24 overflow-hidden border-t border-white/5 bg-[#050505] px-6 py-28 text-white md:px-12 md:py-36`}
    >
      <div className="mx-auto grid max-w-7xl gap-14 md:grid-cols-2 md:items-center">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7DE8F5]">
            {t.label}
          </p>

          <h2 className="mt-5 text-4xl font-light leading-[1.08] tracking-tight md:text-5xl">
            {t.title}
          </h2>

          <p className="mt-7 text-base leading-8 text-white/55">
            {t.description}
          </p>

          <p className="mt-5 text-base leading-8 text-white/55">{t.second}</p>
        </div>

        {/* Quote card, same family as the collection cards */}
        <div className="relative flex min-h-80 items-center overflow-hidden rounded-3xl border border-white/10 bg-[#0d0d0e] p-8 md:p-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_90%_at_15%_55%,rgba(125,232,245,0.20),transparent_70%)]"
          />

          {/* Glowing line, like the one in the collections */}
          <div
            aria-hidden="true"
            className="absolute inset-y-8 left-8 w-[2px] rounded-full bg-linear-to-b from-transparent via-[#A5F3FC] to-transparent shadow-[0_0_14px_3px_rgba(125,232,245,0.6)] md:left-10"
          />

          <div className="relative pl-8 md:pl-10">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7DE8F5]">
              Museum 2046
            </p>

            <p className="mt-6 text-3xl font-light leading-[1.2] tracking-tight md:text-4xl">
              <span className="block text-white/40">{t.quote[0]}</span>
              <span className="block text-white/70">{t.quote[1]}</span>
              <span className="block text-white">{t.quote[2]}</span>
            </p>

            <p className="mt-8 text-sm text-white/40">2006 — 2046</p>
          </div>
        </div>
      </div>
    </section>
  );
}