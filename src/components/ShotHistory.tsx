"use client";

export interface ShotRecord {
  playerName: string;
  result: "safe" | "bang";
  chamber: number;
  round: number;
}

interface ShotHistoryProps {
  history: ShotRecord[];
}

export default function ShotHistory({ history }: ShotHistoryProps) {
  if (history.length === 0) return null;

  return (
    <div className="w-full max-w-2xl mx-auto">
      <h3
        className="text-xs tracking-widest mb-2 uppercase"
        style={{ color: "#d4af37" }}
      >
        Historique des tirs
      </h3>
      <div className="flex flex-wrap gap-1.5">
        {history.map((shot, i) => (
          <div
            key={i}
            className={`text-xs px-2 py-1 rounded-md border ${
              shot.result === "bang"
                ? "bg-red-900/30 border-red-800 text-red-400"
                : "bg-neutral-800/50 border-neutral-700 text-neutral-400"
            }`}
          >
            <span className="font-bold">{shot.playerName}</span>
            <span className="ml-1">
              {shot.result === "bang" ? "💥" : "✓"}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
