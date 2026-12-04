import Link from "next/link";
import { Sora } from "next/font/google";

const sora = Sora({
  subsets: ["latin"],
  weight: ["500", "600"],
  display: "swap",
});

type Lang = "fr" | "en";

const copy = {
  fr: {
    start: "Commencer la visite",
    guide: "Visite guidée",
    rooms: "Salles du musée",
  },
  en: {
    start: "Start the visit",
    guide: "Guided tour",
    rooms: "Museum rooms",
  },
} as const;

const rooms = [
  { slug: "climat", fr: "Climat et océans", en: "Climate and oceans" },
  { slug: "sante", fr: "Santé", en: "Health" },
  { slug: "espace", fr: "Espace", en: "Space" },
  { slug: "energie", fr: "Énergie", en: "Energy" },
  { slug: "transports", fr: "Transports", en: "Transport" },
  { slug: "humain-ia", fr: "Humain et IA", en: "Humans and AI" },
] as const;

export default function Hero({ lang = "fr" }: { lang?: Lang }) {
  const t = copy[lang];

  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate overflow-hidden bg-night text-paper md:flex md:min-h-[100svh] md:items-end"
    >
      {/*
        Mobile: the video sits on top in its native 16:9 ratio so the title
        written on the building stays fully visible.
        Desktop: it fills the whole section behind the content.
      */}
      <div className="relative aspect-video w-full md:absolute md:inset-0 md:aspect-auto">
        {/* scale + origin-bottom crops the small watermark in the top-left corner */}
        <video
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          disablePictureInPicture
          aria-hidden="true"
          poster="/videos/hero-poster.jpg"
          className="h-full w-full origin-bottom scale-110 object-cover motion-reduce:hidden"
        >
          <source src="/videos/videohero.mp4" type="video/mp4" />
        </video>

        {/* Still image for people who prefer reduced motion */}
        <div
          aria-hidden="true"
          className="absolute inset-0 hidden bg-cover bg-center motion-reduce:block"
          style={{ backgroundImage: "url(/videos/hero-poster.jpg)" }}
        />

        {/* Keeps the navbar readable over the sky */}
        <div className="absolute inset-x-0 top-0 h-28 bg-linear-to-b from-night/70 to-transparent" />

        {/* Fades the plaza into the content, so the text always has contrast */}
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-night via-night/70 to-transparent md:h-3/5" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-6 pb-10 pt-2 md:px-12 md:pb-14 md:pt-40">
        

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/salles"
            className="rounded-full bg-moon px-7 py-3.5 text-sm font-semibold text-night transition hover:bg-paper focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-moon"
          >
            {t.start}
          </Link>
          <Link
            href="/guide"
            className="rounded-full border border-paper/40 px-7 py-3.5 text-sm font-semibold text-paper backdrop-blur-sm transition hover:border-moon hover:text-moon focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-moon"
          >
            {t.guide}
          </Link>
        </div>

        <nav
          aria-label={t.rooms}
          className="mt-10 flex flex-wrap gap-2 border-t border-paper/15 pt-6"
        >
          {rooms.map((room) => (
            <Link
              key={room.slug}
              href={`/salles/${room.slug}`}
              className="rounded-full border border-paper/20 bg-night/50 px-4 py-2 text-sm text-paper/90 backdrop-blur-sm transition hover:border-moon hover:text-moon focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moon"
            >
              {room[lang]}
            </Link>
          ))}
        </nav>
      </div>
    </section>
  );
}