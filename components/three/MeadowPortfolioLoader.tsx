"use client";

import dynamic from "next/dynamic";

const MeadowPortfolio3D = dynamic(
  () => import("@/components/three/MeadowPortfolio3D"),
  {
    ssr: false,
    loading: () => (
      <div className="min-h-screen bg-gradient-to-b from-[#6EB4E8] via-[#C9E7F2] to-[#FFE4B8] flex items-center justify-center">
        <div className="bg-white/80 backdrop-blur-md px-6 py-4 rounded-2xl shadow-lg text-center">
          <p className="text-xs font-extrabold uppercase tracking-widest text-[#FF8500] mb-1">
            Tabassum Aktar Sadia
          </p>
          <p className="text-sm font-bold text-[#171717]">Loading 3D meadow world...</p>
        </div>
      </div>
    ),
  }
);

export default function MeadowPortfolioLoader() {
  return <MeadowPortfolio3D />;
}
