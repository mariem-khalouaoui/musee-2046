import type { Metadata } from "next";
import CafeDemo from "@/features/cafe/CafeDemo";

export const metadata: Metadata = {
  title: "Litha Espresso Loader | Musée 2046",
  description:
    "Démonstration du loader en fenêtre modale : une machine à café Litha Espresso remplit un verre pendant le chargement.",
};

export default function CafePage() {
  return <CafeDemo />;
}
