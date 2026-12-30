import type { Metadata } from "next";
import { RoadmapPreviewLab } from "@/features/roadmap/RoadmapPreviewLab";

export const metadata: Metadata = {
  title: "Lab 10 Fitur Baru — I See You Marketing Intelligence",
  description: "Pratinjau interaktif 10 rekomendasi update UI, visual, dan fungsionalitas operasional untuk tim Marketing Optik I See You & Lunar Eyewear.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function RoadmapPreviewPage() {
  return <RoadmapPreviewLab />;
}
