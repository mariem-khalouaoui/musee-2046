
import Link from "next/link";

const collections = [
  {
    number: "01",
    category: "INTELLIGENCE",
    title: "Artificial Intelligence",
    description:
      "Discover how intelligent machines transformed the way humanity thinks, learns and creates.",
    period: "2006 — 2046",
    icon: "◈",
    gradient: "from-cyan-500/30 via-blue-900/20 to-transparent",
    accent: "text-cyan-300",
    href: "/collections/ai",
  },
  {
    number: "02",
    category: "BEYOND EARTH",
    title: "Space Exploration",
    description:
      "Explore humanity's journey beyond Earth, from new discoveries to distant worlds.",
    period: "2006 — 2046",
    icon: "✧",
    gradient: "from-violet-500/30 via-indigo-900/20 to-transparent",
    accent: "text-violet-300",
    href: "/collections/space",
  },
  {
    number: "03",
    category: "HUMAN POTENTIAL",
    title: "Human & Biology",
    description:
      "Witness the breakthroughs that changed medicine, biology and our understanding of life.",
    period: "2006 — 2046",
    icon: "⌬",
    gradient: "from-emerald-500/30 via-teal-900/20 to-transparent",
    accent: "text-emerald-300",
    href: "/collections/biology",
  },
  {
    number: "04",
    category: "TOMORROW'S WORLD",
    title: "Future Technologies",
    description:
      "Discover the inventions redefining cities, industries and everyday human experiences.",
    period: "2006 — 2046",
    icon: "⟡",
    gradient: "from-orange-500/30 via-rose-900/20 to-transparent",
    accent: "text-orange-300",
    href: "/collections/technology",
  },
];

export default function Collections() {
  return (
    <section
      id="collections"
      className="relative overflow-hidden bg-[#080D16] px-6 py-28 md:px-12"
    >
      <div className="mx-auto max-w-7xl">
        {/* Section heading */}
        <div className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="mb-4 text-xs font-semibold tracking-[0.35em] text-cyan-400">
              EXPLORE THE ARCHIVES
            </p>

            <h2 className="max-w-2xl text-4xl font-bold leading-tight text-white md:text-6xl">
              Four worlds.
              <br />
              <span className="text-slate-500">One human story.</span>
            </h2>
          </div>

          <p className="max-w-sm text-sm leading-7 text-slate-400">
            Journey through the discoveries, ideas and innovations
            that shaped our past and will define our future.
          </p>
        </div>

        {/* Collection cards */}
        <div className="grid gap-5 md:grid-cols-2">
          {collections.map((item) => (
            <Link
              key={item.number}
              href={item.href}
              className="group relative min-h-[330px] overflow-hidden rounded-2xl border border-white/10 bg-[#111C2B] p-8 transition duration-500 hover:-translate-y-1 hover:border-cyan-400/40 md:p-10"
            >
              {/* Decorative background */}
              <div
                className={`absolute inset-0 bg-gradient-to-br ${item.gradient} opacity-70 transition duration-500 group-hover:opacity-100`}
              />

              <div className="absolute -right-10 -top-10 h-64 w-64 rounded-full border border-white/10 transition duration-700 group-hover:scale-125 group-hover:border-cyan-300/30" />

              <div className="absolute -right-2 top-10 text-[150px] font-light text-white/[0.06] transition duration-500 group-hover:scale-110">
                {item.icon}
              </div>

              {/* Card content */}
              <div className="relative z-10 flex h-full flex-col">
                <div className="flex items-center justify-between">
                  <span className="text-xs tracking-[0.25em] text-slate-400">
                    COLLECTION {item.number}
                  </span>

                  <span className={`text-3xl ${item.accent}`}>
                    {item.icon}
                  </span>
                </div>

                <div className="mt-auto pt-16">
                  <p className={`mb-3 text-xs font-semibold tracking-[0.25em] ${item.accent}`}>
                    {item.category}
                  </p>

                  <h3 className="text-2xl font-bold text-white md:text-3xl">
                    {item.title}
                  </h3>

                  <p className="mt-4 max-w-md text-sm leading-7 text-slate-300">
                    {item.description}
                  </p>

                  <div className="mt-8 flex items-center justify-between border-t border-white/10 pt-5">
                    <span className="text-xs tracking-widest text-slate-400">
                      {item.period}
                    </span>

                    <span className="text-sm text-cyan-300 transition duration-300 group-hover:translate-x-2">
                      Explore collection →
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
