import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Collections from "@/components/Collections";
import Timeline from "@/components/Timeline";
import Concept from "@/components/Concept";
import FinalCTA from "@/components/FinalCTA";
export default function Home() {
  return (
    <main className="min-h-screen bg-[#080D16]">
      <Navbar />
      <Hero />
      <Concept />
      <Timeline />
      <Collections />
      <FinalCTA />
    </main>
  );
}
