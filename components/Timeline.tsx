
const milestones = [
  {
    year: "2006",
    title: "The Digital Revolution",
    category: "CONNECTIVITY",
    description:
      "Social platforms and smartphones begin transforming how humanity communicates and shares knowledge.",
    side: "left",
  },
  {
    year: "2012",
    title: "The Deep Learning Era",
    category: "ARTIFICIAL INTELLIGENCE",
    description:
      "Deep learning breakthroughs accelerate computer vision, speech recognition and intelligent systems.",
    side: "right",
  },
  {
    year: "2020",
    title: "A Connected Humanity",
    category: "GLOBAL INNOVATION",
    description:
      "Digital collaboration, biotechnology and scientific research reshape everyday life.",
    side: "left",
  },
  {
    year: "2026",
    title: "The Age of AI",
    category: "INTELLIGENCE",
    description:
      "AI assistants and generative systems become powerful tools for creativity, research and innovation.",
    side: "right",
  },
  {
    year: "2035",
    title: "Beyond Our Limits",
    category: "FUTURE VISION",
    description:
      "A speculative future of advanced robotics, clean energy and deeper space exploration.",
    side: "left",
  },
  {
    year: "2046",
    title: "The Future Is Our History",
    category: "HUMAN ACHIEVEMENT",
    description:
      "Humanity looks back at forty years of discoveries and preserves its greatest achievements for future generations.",
    side: "right",
  },
];

export default function Timeline() {
  return (
    <section
      id="timeline"
      className="relative overflow-hidden bg-[#0B1220] px-6 py-28 md:px-12"
    >
      <div className="mx-auto max-w-7xl">
        {/* Heading */}
        <div className="mb-20 text-center">
          <p className="mb-4 text-xs font-semibold tracking-[0.35em] text-cyan-400">
            FOUR DECADES OF PROGRESS
          </p>

          <h2 className="text-4xl font-bold text-white md:text-6xl">
            A journey through <span className="text-cyan-400">time.</span>
          </h2>

          <p className="mx-auto mt-6 max-w-2xl text-sm leading-7 text-slate-400 md:text-base">
            From the digital revolution to the world of tomorrow,
            explore the milestones that shaped humanity.
          </p>
        </div>

        {/* Timeline */}
        <div className="relative">
          {/* Center line */}
          <div className="absolute bottom-0 left-4 top-0 w-px bg-gradient-to-b from-cyan-400 via-blue-500/50 to-transparent md:left-1/2 md:-translate-x-1/2" />

          <div className="space-y-12">
            {milestones.map((item, index) => (
              <div
                key={item.year}
                className={`relative flex ${
                  index % 2 === 0
                    ? "md:justify-start"
                    : "md:justify-end"
                }`}
              >
                {/* Timeline node */}
                <div className="absolute left-4 top-8 z-10 h-3 w-3 -translate-x-1/2 rounded-full border-2 border-cyan-300 bg-[#0B1220] shadow-[0_0_15px_#00D9FF] md:left-1/2" />

                {/* Card */}
                <div className="ml-10 w-full rounded-2xl border border-white/10 bg-[#111C2B]/80 p-7 transition duration-300 hover:border-cyan-400/40 md:ml-0 md:w-[44%] md:p-8">
                  <div className="mb-5 flex items-center justify-between">
                    <span className="text-4xl font-bold tracking-tight text-cyan-400">
                      {item.year}
                    </span>

                    <span className="text-xs tracking-widest text-slate-500">
                      {String(index + 1).padStart(2, "0")} / 06
                    </span>
                  </div>

                  <p className="mb-3 text-[10px] font-semibold tracking-[0.25em] text-violet-300">
                    {item.category}
                  </p>

                  <h3 className="text-xl font-semibold text-white md:text-2xl">
                    {item.title}
                  </h3>

                  <p className="mt-4 text-sm leading-7 text-slate-400">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer note */}
        <div className="mt-20 text-center">
          <p className="text-sm tracking-widest text-slate-500">
            THE STORY DOESN'T END HERE.
          </p>
          <p className="mt-3 text-lg font-medium text-cyan-300">
            The next chapter belongs to humanity.
          </p>
        </div>
      </div>
    </section>
  );
}
