
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Collections from "@/components/Collections";
import Timeline from "@/components/Timeline";
export default function Home() {
  return (
    <main className="min-h-screen bg-[#080D16]">
      <Navbar />
      <Hero />
      <Collections />
      <Timeline />
    </main>
  );
}
