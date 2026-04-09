"use client";

import { useState } from "react";

interface PlayerSetupProps {
  onStart: (names: string[]) => void;
}

export default function PlayerSetup({ onStart }: PlayerSetupProps) {
  const [names, setNames] = useState<string[]>(["", ""]);

  const addPlayer = () => {
    if (names.length < 6) setNames([...names, ""]);
  };

  const removePlayer = (index: number) => {
    if (names.length > 2) setNames(names.filter((_, i) => i !== index));
  };

  const updateName = (index: number, value: string) => {
    const updated = [...names];
    updated[index] = value;
    setNames(updated);
  };

  const canStart = names.every((n) => n.trim().length > 0);

  return (
    <div className="animate-fade-in-up max-w-lg mx-auto w-full px-4">
      <div className="text-center mb-8">
        <div className="text-6xl mb-4">🔫</div>
        <h1
          className="text-4xl md:text-5xl font-black tracking-wider mb-2"
          style={{ fontFamily: "Playfair Display, serif", color: "#d4af37" }}
        >
          ROULETTE RUSSE
        </h1>
        <p className="text-neutral-400 text-sm tracking-widest uppercase">
          Le jeu de la chance
        </p>
      </div>

      <div className="bg-neutral-900/80 border border-neutral-800 rounded-2xl p-6 backdrop-blur-sm">
        <h2
          className="text-lg font-bold mb-4 tracking-wider"
          style={{ color: "#d4af37" }}
        >
          JOUEURS ({names.length}/6)
        </h2>

        <div className="space-y-3">
          {names.map((name, i) => (
            <div key={i} className="flex items-center gap-2">
              <div
                className="chip shrink-0"
                style={{
                  borderColor: [
                    "#cc0000",
                    "#d4af37",
                    "#1a472a",
                    "#1a1a8b",
                    "#8b008b",
                    "#ff6600",
                  ][i],
                  color: [
                    "#cc0000",
                    "#d4af37",
                    "#1a472a",
                    "#1a1a8b",
                    "#8b008b",
                    "#ff6600",
                  ][i],
                }}
              >
                {i + 1}
              </div>
              <input
                type="text"
                value={name}
                onChange={(e) => updateName(i, e.target.value)}
                placeholder={`Joueur ${i + 1}`}
                maxLength={15}
                className="flex-1 bg-neutral-800 border border-neutral-700 rounded-lg px-4 py-2.5 text-white placeholder-neutral-500 focus:outline-none focus:border-[#d4af37] transition-colors text-sm"
              />
              {names.length > 2 && (
                <button
                  onClick={() => removePlayer(i)}
                  className="text-neutral-500 hover:text-red-500 transition-colors text-xl leading-none px-2"
                >
                  ×
                </button>
              )}
            </div>
          ))}
        </div>

        {names.length < 6 && (
          <button
            onClick={addPlayer}
            className="mt-3 w-full py-2 border border-dashed border-neutral-600 rounded-lg text-neutral-400 hover:border-[#d4af37] hover:text-[#d4af37] transition-colors text-sm tracking-wider"
          >
            + AJOUTER UN JOUEUR
          </button>
        )}

        <button
          onClick={() => onStart(names.map((n) => n.trim()))}
          disabled={!canStart}
          className="mt-6 w-full py-3 rounded-xl font-bold tracking-widest text-sm transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed"
          style={{
            background: canStart
              ? "linear-gradient(135deg, #8b0000, #cc0000)"
              : undefined,
            color: canStart ? "#fff" : undefined,
            boxShadow: canStart
              ? "0 0 20px rgba(204, 0, 0, 0.3)"
              : undefined,
          }}
        >
          COMMENCER LA PARTIE
        </button>
      </div>

      <div className="flex justify-center gap-3 mt-6">
        {["♠", "♥", "♣", "♦"].map((suit, i) => (
          <span
            key={i}
            className="text-2xl opacity-20"
            style={{ color: i % 2 === 1 ? "#cc0000" : "#d4af37" }}
          >
            {suit}
          </span>
        ))}
      </div>
    </div>
  );
}
