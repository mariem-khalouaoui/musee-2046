import Link from "next/link";
import { Manrope } from "next/font/google";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

export default function FinalCTA() {
  return (
    <section
      className={`${manrope.className} relative isolate overflow-hidden bg-[#050505] px-6 py-32 text-center text-white md:px-12 md:py-40`}
    >
      {/* Ember glow and a thin glowing line on the top edge */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgba(125,232,245,0.12),transparent_60%)]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-[#7DE8F5]/60 to-transparent"
      />

      <div className="mx-auto max-w-4xl">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7DE8F5]">
          Your journey starts here
        </p>

        <h2 className="mt-7 text-4xl font-light leading-[1.05] tracking-tight md:text-7xl">
          History is waiting
          <span className="block text-white/40">to be rediscovered.</span>
        </h2>

        <p className="mx-auto mt-7 max-w-2xl text-base leading-8 text-white/55 md:text-lg">
          Step inside MUSEUM 2046. Walk through time, explore extraordinary
          discoveries and experience the story of humanity from a new
          perspective.
        </p>

        <Link
          href="/explore"
          className="group mt-10 inline-flex items-center gap-3 rounded-full bg-moon px-8 py-4 text-sm font-semibold text-night transition duration-300 hover:-translate-y-0.5 hover:brightness-110 hover:shadow-[0_8px_28px_rgba(255,214,90,0.45)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-moon motion-reduce:transition-none motion-reduce:hover:translate-y-0"
        >
          Enter the Museum
          <span
            aria-hidden="true"
            className="transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
          >
            →
          </span>
        </Link>

        <p className="mt-10 text-xs uppercase tracking-[0.22em] text-white/30">
          Museum 2046 · The future is our history
        </p>
      </div>
    </section>
  );
}