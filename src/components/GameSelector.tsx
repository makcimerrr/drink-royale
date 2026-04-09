"use client";

import { useState } from "react";
import Game from "./Game";
import PurpleGame from "./games/PurpleGame";
import KingsCupGame from "./games/KingsCupGame";
import DiceGame from "./games/DiceGame";

type ActiveGame = "menu" | "roulette" | "purple" | "kings" | "dice";

interface GameCard {
  id: ActiveGame;
  emoji: string;
  title: string;
  color: string;
  description: string;
  tags: { label: string; color: string }[];
}

const GAMES: GameCard[] = [
  {
    id: "roulette",
    emoji: "🔫",
    title: "ROULETTE RUSSE",
    color: "#cc0000",
    description: "Tour par tour. 6 chambres, 1 balle. Le dernier survivant gagne.",
    tags: [
      { label: "Multijoueur", color: "red" },
      { label: "2-6 joueurs", color: "neutral" },
    ],
  },
  {
    id: "purple",
    emoji: "🃏",
    title: "PURPLE",
    color: "#9333ea",
    description: "Prédis la prochaine carte. 3 bonnes réponses pour passer, sinon tu bois.",
    tags: [
      { label: "Jeu d'alcool", color: "purple" },
      { label: "Cartes", color: "neutral" },
    ],
  },
  {
    id: "kings",
    emoji: "👑",
    title: "KING'S CUP",
    color: "#d4af37",
    description: "Tire une carte, applique la règle. Au 4ème Roi, bois le King's Cup.",
    tags: [
      { label: "Jeu d'alcool", color: "gold" },
      { label: "2-10 joueurs", color: "neutral" },
    ],
  },
  {
    id: "dice",
    emoji: "🎲",
    title: "DICE DRINK",
    color: "#10b981",
    description: "Lance les dés. Chaque combinaison a sa règle. Bois ou distribue.",
    tags: [
      { label: "Jeu d'alcool", color: "emerald" },
      { label: "Dés", color: "neutral" },
    ],
  },
];

const TAG_STYLES: Record<string, string> = {
  red: "bg-red-900/30 text-red-400 border-red-800/50",
  purple: "bg-purple-900/30 text-purple-400 border-purple-800/50",
  gold: "bg-yellow-900/30 text-yellow-400 border-yellow-800/50",
  emerald: "bg-emerald-900/30 text-emerald-400 border-emerald-800/50",
  neutral: "bg-neutral-800 text-neutral-400 border-neutral-700",
};

export default function GameSelector() {
  const [activeGame, setActiveGame] = useState<ActiveGame>("menu");

  const backToMenu = () => setActiveGame("menu");

  if (activeGame === "roulette") {
    return (
      <div className="flex-1 flex flex-col min-h-screen">
        <button onClick={backToMenu} className="absolute top-4 left-4 text-neutral-500 hover:text-[#d4af37] transition-colors text-sm tracking-wider z-30">← RETOUR</button>
        <Game />
      </div>
    );
  }

  if (activeGame === "purple") return <div className="flex-1 flex flex-col min-h-screen"><PurpleGame onBack={backToMenu} /></div>;
  if (activeGame === "kings") return <div className="flex-1 flex flex-col min-h-screen"><KingsCupGame onBack={backToMenu} /></div>;
  if (activeGame === "dice") return <div className="flex-1 flex flex-col min-h-screen"><DiceGame onBack={backToMenu} /></div>;

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 min-h-screen">
      <div className="animate-fade-in-up text-center mb-10">
        <div className="flex justify-center gap-2 mb-4 text-3xl opacity-30">
          {["♠", "♥", "♣", "♦"].map((s, i) => (
            <span key={i} style={{ color: i % 2 === 1 ? "#cc0000" : "#d4af37" }}>{s}</span>
          ))}
        </div>
        <h1 className="text-4xl md:text-5xl font-black tracking-wider mb-2" style={{ fontFamily: "Playfair Display, serif", color: "#d4af37" }}>
          CASINO
        </h1>
        <p className="text-neutral-500 text-sm tracking-widest uppercase">Choisis ton jeu</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-2xl">
        {GAMES.map((game) => (
          <button
            key={game.id}
            onClick={() => setActiveGame(game.id)}
            className="group relative bg-neutral-900/70 border-2 border-neutral-800 rounded-2xl p-6 text-left transition-all duration-300 hover:bg-neutral-900"
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = game.color;
              e.currentTarget.style.boxShadow = `0 0 30px ${game.color}25`;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "";
              e.currentTarget.style.boxShadow = "";
            }}
          >
            <div className="text-4xl mb-3">{game.emoji}</div>
            <h2 className="text-xl font-black tracking-wider mb-1" style={{ color: game.color }}>{game.title}</h2>
            <p className="text-neutral-500 text-xs leading-relaxed">{game.description}</p>
            <div className="mt-3 flex gap-1 flex-wrap">
              {game.tags.map((tag, i) => (
                <span key={i} className={`text-[10px] px-2 py-0.5 rounded-full border ${TAG_STYLES[tag.color]}`}>
                  {tag.label}
                </span>
              ))}
            </div>
          </button>
        ))}
      </div>

      <div className="mt-10 text-neutral-700 text-xs tracking-widest">♤ ♡ ♧ ♢</div>
    </div>
  );
}
