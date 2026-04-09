"use client";

import { Player } from "./Game";

const CHIP_COLORS = [
  "#cc0000",
  "#d4af37",
  "#1a472a",
  "#1a1a8b",
  "#8b008b",
  "#ff6600",
];

interface PlayerListProps {
  players: Player[];
  currentPlayerIndex: number;
  isSpinning: boolean;
}

export default function PlayerList({
  players,
  currentPlayerIndex,
  isSpinning,
}: PlayerListProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 w-full max-w-2xl mx-auto">
      {players.map((player, i) => {
        const isActive = i === currentPlayerIndex && !isSpinning;
        const isEliminated = player.eliminated;

        return (
          <div
            key={player.id}
            className={`
              relative rounded-xl p-3 border transition-all duration-500
              ${
                isEliminated
                  ? "bg-neutral-900/50 border-neutral-800 opacity-50"
                  : isActive
                  ? "bg-neutral-800/80 border-[#d4af37] animate-pulse-glow"
                  : "bg-neutral-900/60 border-neutral-800"
              }
            `}
          >
            {isActive && !isEliminated && (
              <div className="absolute -top-2 -right-2 bg-[#d4af37] text-black text-[10px] font-bold px-2 py-0.5 rounded-full tracking-wider">
                À TOI
              </div>
            )}

            <div className="flex items-center gap-2">
              <div
                className="chip shrink-0"
                style={{
                  borderColor: isEliminated
                    ? "#333"
                    : CHIP_COLORS[i % CHIP_COLORS.length],
                  color: isEliminated
                    ? "#333"
                    : CHIP_COLORS[i % CHIP_COLORS.length],
                }}
              >
                {isEliminated ? "💀" : player.name[0].toUpperCase()}
              </div>

              <div className="min-w-0">
                <div
                  className={`font-bold text-sm truncate ${
                    isEliminated ? "line-through text-neutral-600" : "text-white"
                  }`}
                >
                  {player.name}
                </div>
                <div
                  className={`text-xs ${
                    isEliminated ? "text-red-800" : "text-emerald-500"
                  }`}
                >
                  {isEliminated ? "Éliminé" : "En vie"}
                </div>
              </div>
            </div>

            {player.shots > 0 && (
              <div className="mt-2 text-[10px] text-neutral-500 tracking-wider">
                {player.shots} tir{player.shots > 1 ? "s" : ""} survécu
                {player.shots > 1 ? "s" : ""}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
