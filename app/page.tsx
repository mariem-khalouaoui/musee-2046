import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Collections from "@/components/Collections";
import Timeline from "@/components/Timeline";
import Concept from "@/components/Concept";
import FinalCTA from "@/components/FinalCTA";
import GuideWidget from "@/features/guide/components/GuideWidget";
export default function Home() {
  return (
    <main className="min-h-screen bg-[#080D16]">
      <Navbar />
      <Hero />
      <Concept />
      <Timeline />
      <Collections />
      <FinalCTA />
      {/* Chatbot "Le Curateur" : bouton flottant en bas a droite (side="left" pour la gauche) */}
      <GuideWidget side="right" />
    </main>
  );
}
