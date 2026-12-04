/** Bâtiment à colonnes : l'icône du Curateur et du bouton flottant (fichier à part pour ne pas charger tout le chat). */
export default function MuseumIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M3 9.5 12 4l9 5.5" />
      <path d="M5 9.5h14" />
      <path d="M6.5 10.5v7M10 10.5v7M14 10.5v7M17.5 10.5v7" />
      <path d="M4 20h16" />
    </svg>
  );
}
