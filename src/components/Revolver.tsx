"use client";

interface RevolverProps {
  isSpinning: boolean;
  currentChamber: number;
  lastResult: "safe" | "bang" | null;
}

export default function Revolver({
  isSpinning,
  currentChamber,
  lastResult,
}: RevolverProps) {
  const chambers = [0, 1, 2, 3, 4, 5];

  return (
    <div className="flex flex-col items-center gap-4">
      <div
        className={`relative w-48 h-48 ${isSpinning ? "animate-barrel-spin" : ""} ${
          lastResult === "bang" ? "animate-shake" : ""
        }`}
      >
        {/* Outer ring */}
        <div className="absolute inset-0 rounded-full border-4 border-neutral-700 bg-neutral-800/50" />

        {/* Center hub */}
        <div className="absolute inset-[35%] rounded-full bg-neutral-700 border-2 border-neutral-600 z-10 flex items-center justify-center">
          <div className="w-4 h-4 rounded-full bg-neutral-500" />
        </div>

        {/* Chambers */}
        {chambers.map((chamber) => {
          const angle = (chamber * 60 - 90) * (Math.PI / 180);
          const radius = 68;
          const x = 96 + Math.cos(angle) * radius - 14;
          const y = 96 + Math.sin(angle) * radius - 14;
          const isCurrent = chamber === currentChamber && !isSpinning;

          return (
            <div
              key={chamber}
              className={`absolute w-7 h-7 rounded-full border-2 transition-all duration-300 ${
                isCurrent
                  ? "border-[#d4af37] bg-neutral-600 shadow-[0_0_10px_rgba(212,175,55,0.5)]"
                  : "border-neutral-600 bg-neutral-700"
              }`}
              style={{ left: `${x}px`, top: `${y}px` }}
            >
              {isCurrent && (
                <div className="absolute inset-1 rounded-full bg-[#d4af37]/30" />
              )}
            </div>
          );
        })}
      </div>

      {/* Result display */}
      {lastResult && !isSpinning && (
        <div
          className={`text-center animate-fade-in-up ${
            lastResult === "bang" ? "text-red-500" : "text-emerald-400"
          }`}
        >
          <div className="text-4xl font-black">
            {lastResult === "bang" ? "BANG 💥" : "CLICK..."}
          </div>
          <div className="text-sm mt-1 opacity-70">
            {lastResult === "bang"
              ? "La balle était dans la chambre !"
              : "Chambre vide. Tu survis..."}
          </div>
        </div>
      )}
    </div>
  );
}
