
import Link from "next/link";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Explore", href: "/explore" },
  { label: "Timeline", href: "/timeline" },
  { label: "About", href: "/about" },
];

export default function Navbar() {
  return (
    <header className="absolute top-0 left-0 z-50 w-full px-6 py-6 md:px-12">
      <nav className="mx-auto flex max-w-7xl items-center justify-between">
        <Link href="/" className="text-xl font-bold tracking-[0.2em] text-white">
          MUSEUM<span className="text-cyan-400">.</span>2046
        </Link>

        <div className="hidden items-center gap-10 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="text-sm text-slate-300 transition hover:text-cyan-400"
            >
              {link.label}
            </Link>
          ))}
        </div>

        <Link href="/explore">
  Enter Museum →
</Link>
      </nav>
    </header>
  );
}
