import Link from "next/link";
import { Manrope } from "next/font/google";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

type Lang = "fr" | "en";

const copy = {
  fr: {
    title: "Humanity 2046 : le musée des réussites de l’Humanité",
    start: "Commencer la visite",
    guide: "Visite guidée",
    themes: "Thèmes du musée",
  },
  en: {
    title: "Humanity 2046: the museum of human achievement",
    start: "Start the visit",
    guide: "Guided tour",
    themes: "Museum themes",
  },
} as const;

const themes = [
  { fr: "Environnement", en: "Environment" },
  { fr: "Santé et médecine", en: "Health and medicine" },
  { fr: "Exploration spatiale", en: "Space exploration" },
  { fr: "Intelligence artificielle", en: "Artificial intelligence" },
  { fr: "Innovations", en: "Innovations" },
] as const;

export default function Hero({ lang = "fr" }: { lang?: Lang }) {
  const t = copy[lang];

  return (
    <section
      id="home"
      aria-labelledby="hero-title"
      className={`${manrope.className} relative isolate scroll-mt-24 overflow-hidden bg-[#050505] text-white md:flex md:min-h-[calc(100svh-4.25rem)] md:items-end`}
    >
      {/* Titre invisible : la vidéo affiche déjà le titre, mais la page a besoin d'un h1 */}
      <h1 id="hero-title" className="sr-only">
        {t.title}
      </h1>

      {/*
        Mobile : la vidéo est en haut, en 16:9, pour que le titre du bâtiment reste visible.
        Desktop : elle remplit toute la section derrière le contenu.
      */}
      <div className="relative aspect-video w-full md:absolute md:inset-0 md:aspect-auto">
        {/* scale + origin-bottom : recadre le petit filigrane en haut à gauche */}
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
          <source src="/videos/notrevideo.mp4" type="video/mp4" />
        </video>

        {/* Image fixe pour les personnes qui réduisent les animations */}
        <div
          aria-hidden="true"
          className="absolute inset-0 hidden bg-cover bg-center motion-reduce:block"
          style={{ backgroundImage: "url(/videos/hero-poster.jpg)" }}
        />

        {/* Fond dégradé derrière le contenu : fond noir identique aux sections suivantes */}
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-[#050505] via-[#050505]/60 to-transparent md:h-3/5" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-6 pb-10 pt-6 md:px-12 md:pb-14 md:pt-40">
        <div className="flex flex-wrap gap-3">
          <Link
            href="/explore"
            className="group inline-flex items-center gap-2 rounded-full bg-moon px-7 py-3.5 text-sm font-semibold text-night transition duration-300 hover:-translate-y-0.5 hover:brightness-110 hover:shadow-[0_8px_28px_rgba(255,214,90,0.45)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-moon motion-reduce:transition-none motion-reduce:hover:translate-y-0"
          >
            {t.start}
            <span
              aria-hidden="true"
              className="transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
            >
              →
            </span>
          </Link>

          <Link
            href="/guide"
            className="rounded-full border border-white/20 bg-black/40 px-7 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:border-[#EF5A43] hover:text-[#EF5A43] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EF5A43]"
          >
            {t.guide}
          </Link>
        </div>

        {/* Thèmes : même famille que la pastille de progression des collections */}
        <ul
          aria-label={t.themes}
          className="mt-10 inline-flex flex-wrap items-center gap-x-6 gap-y-2 rounded-3xl border border-white/10 bg-black/50 px-5 py-3 backdrop-blur"
        >
          {themes.map((theme) => (
            <li
              key={theme.fr}
              className="flex items-center gap-2 text-xs text-white/75 md:text-sm"
            >
              <span
                aria-hidden="true"
                className="h-1 w-1 rounded-full bg-[#EF5A43]"
              />
              {theme[lang]}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}