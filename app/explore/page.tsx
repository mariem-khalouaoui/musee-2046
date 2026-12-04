
export default function ExplorePage() {
  return (
    <main className="h-screen w-full overflow-hidden bg-[#071426]">
      <iframe
        src="/museum/index.html"
        title="MUSEUM 2046 - Immersive Experience"
        className="h-full w-full border-0"
        allow="fullscreen"
      />
    </main>
  );
}
