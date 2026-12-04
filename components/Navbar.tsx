
import Link from "next/link";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Explore", href: "/explore" },
  { label: "Timeline", href: "/timeline" },
  { label: "About", href: "/about" },
];

export default function Navbar() {
  return (
<header className="absolute top-0 left-0 z-50 w-full border-b border-white/10 bg-night/40 px-6 py-4 backdrop-blur-md md:px-12">      <nav className="mx-auto flex max-w-7xl items-center justify-between">
        <Link href="/" className="text-xl font-bold tracking-[0.2em] text-white">
          MUSEUM<span className="text-cyan-400">.</span>2046
        </Link>

        <div className="hidden items-center gap-10 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="rounded-full border border-paper/20 bg-night/50 px-4 py-2 text-sm text-paper/90 backdrop-blur-sm transition hover:border-moon hover:text-moon focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moon"
            >
              {link.label}
            </Link>
          ))}
        </div>

        <Link
  href="/explore"
  className="group inline-flex items-center gap-2 rounded-full bg-moon px-5 py-2.5 text-sm font-semibold text-night transition duration-300 hover:-translate-y-0.5 hover:brightness-110 hover:shadow-[0_8px_28px_rgba(255,214,90,0.45)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-moon motion-reduce:transition-none motion-reduce:hover:translate-y-0"
>
  Enter Museum
  <span
    aria-hidden="true"
    className="transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
  >
    →
  </span>
</Link>
      </nav>
    </header>
  );
}
