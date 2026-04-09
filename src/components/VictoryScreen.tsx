"use client";

import Confetti from "./Confetti";

interface VictoryScreenProps {
  winnerName: string;
  onNewGame: () => void;
}

export default function VictoryScreen({
  winnerName,
  onNewGame,
}: VictoryScreenProps) {
  return (
    <>
      <Confetti active={true} />
      <div className="animate-fade-in-up text-center py-8">
        <div className="text-6xl mb-4">👑</div>
        <h2
          className="text-3xl md:text-5xl font-black tracking-wider mb-2"
          style={{ fontFamily: "Playfair Display, serif", color: "#d4af37" }}
        >
          VICTOIRE !
        </h2>
        <p className="text-xl text-white font-bold mt-4 mb-2">{winnerName}</p>
        <p className="text-neutral-400 text-sm tracking-wider mb-8">
          est le dernier survivant
        </p>

        <div className="flex justify-center gap-2 mb-8">
          {["♠", "♥", "♣", "♦", "♠"].map((s, i) => (
            <span
              key={i}
              className="text-3xl"
              style={{
                color: i % 2 === 1 ? "#cc0000" : "#d4af37",
                opacity: 0.6,
              }}
            >
              {s}
            </span>
          ))}
        </div>

        <button
          onClick={onNewGame}
          className="px-8 py-3 rounded-xl font-bold tracking-widest text-sm transition-all duration-300 border-2 border-[#d4af37] text-[#d4af37] hover:bg-[#d4af37] hover:text-black active:scale-95"
        >
          🎲 NOUVELLE PARTIE
        </button>
      </div>
    </>
  );
}
